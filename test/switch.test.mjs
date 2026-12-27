import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { zstdCompressSync, zstdDecompressSync } from "node:zlib";
import {
  applyPendingSessionMoves,
  applyPendingSwitch,
  canonicalDirectory,
  moveSessionToWorkspace,
  projectKey,
  readJson,
  readSwitchState,
  rewriteSessionCwd,
  samePath,
  syncAppliedSwitch,
  usesWorkspaceEnvironments,
  workspaceMainDirectory,
  writeSwitchState,
} from "../lib/switch.js";

/**
 * Independent copy of DSH's projectKey, taken from
 * `@deepseek-ai/dsh-session-persistence-jsonl` (`projectKey`). Kept here so a
 * regression in the plugin's own copy cannot silently define its own oracle.
 */
function referenceProjectKey(cwd) {
  let readable = "";
  let separatorRun = false;
  for (let i = 0; i < cwd.length; i += 1) {
    const code = cwd.charCodeAt(i);
    const ch = String.fromCharCode(code);
    if (ch === "/" || ch === "\\" || ch === ":") {
      if (!separatorRun) readable += "-";
      separatorRun = true;
    } else if (ch !== "~" && /^[A-Za-z0-9._-]$/.test(ch)) {
      readable += ch;
      separatorRun = false;
    } else {
      readable += "~" + code.toString(16).toUpperCase().padStart(4, "0");
      separatorRun = false;
    }
  }
  return `--${(readable.replace(/^-+/, "") || "root").slice(0, 251)}--`;
}

function makeHome() {
  return mkdtempSync(join(tmpdir(), "dsh-settings-plus-"));
}

function workspaceDocument({ defaultWorkspaceId, records, archived = [], pinned = [] }) {
  const tables = {};
  const ids = [];
  for (const [id, record] of Object.entries(records)) {
    tables[id] = record;
    ids.push(id);
  }
  return {
    unit: { name: "workspace", version: 2 },
    global: {
      initialized: true,
      ...(defaultWorkspaceId === undefined ? {} : { defaultWorkspaceId }),
      workspaceIds: ids,
      archivedSessionIds: archived,
      pinnedSessionIds: pinned,
    },
    tables: { workspaces: tables },
  };
}

function workspaceDocumentV3({ defaultWorkspaceId, records, archived = [], pinned = [] }) {
  const workspaces = {};
  const environments = {};
  const ids = [];
  for (const [id, spec] of Object.entries(records)) {
    const environmentId = spec.environmentId ?? `env-${id}`;
    const directories = Array.isArray(spec.directories) ? spec.directories : spec.directory === undefined ? [] : [spec.directory];
    if (spec.writeEnvironment !== false) {
      environments[environmentId] = {
        resources: directories.map((path) => ({ kind: "dir", path })),
        createdAt: "env-created",
        updatedAt: "env-updated",
      };
    }
    workspaces[id] = {
      title: spec.title,
      defaultEnvironmentId: environmentId,
      sessionIds: spec.sessionIds ?? [],
      createdAt: spec.createdAt ?? "a",
      updatedAt: spec.updatedAt ?? "a",
    };
    ids.push(id);
  }
  return {
    unit: { name: "workspace", version: 3 },
    global: {
      initialized: true,
      ...(defaultWorkspaceId === undefined ? {} : { defaultWorkspaceId }),
      workspaceIds: ids,
      archivedSessionIds: archived,
      pinnedSessionIds: pinned,
    },
    tables: { workspaces, environments },
  };
}

function writeRegistry(home, document) {
  const file = join(home, "storages", "workspace.json");
  mkdirSync(join(home, "storages"), { recursive: true });
  writeFileSync(file, JSON.stringify(document, null, 2) + "\n", "utf8");
  return file;
}

function writeSession(home, bucket, sessionId, cwd, { events = true, compressed = true } = {}) {
  const directory = join(home, "sessions", bucket, sessionId);
  mkdirSync(directory, { recursive: true });
  const header = { type: "session", version: 4, id: sessionId, createdAt: 1, cwd };
  const headerLine = JSON.stringify(header) + "\n";
  const body = events ? JSON.stringify({ type: "event", seq: 1 }) + "\n" : "";
  if (!compressed) {
    const file = join(directory, "session.v4.jsonl");
    writeFileSync(file, headerLine + body, "utf8");
    return file;
  }
  const file = join(directory, "session.v4.jsonl.zstd");
  const frames = [zstdCompressSync(Buffer.from(headerLine, "utf8"))];
  if (body !== "") frames.push(zstdCompressSync(Buffer.from(body, "utf8")));
  writeFileSync(file, Buffer.concat(frames));
  return file;
}

function writeProjectionCache(home, sessionId, cwd) {
  const file = join(home, "storages", "session_projcache", "sessions", `${sessionId}.json`);
  mkdirSync(join(home, "storages", "session_projcache", "sessions"), { recursive: true });
  writeFileSync(
    file,
    JSON.stringify(
      {
        version: 7,
        record: {
          identity: { formatVersion: 4, createdAt: 1, cwd, isSeeded: false, inheritedEventCount: 0 },
          rows: {
            workingDirectory: { ver: 1, seq: 2, val: cwd },
            title: { ver: 1, seq: 2, val: null },
          },
        },
      },
      null,
      2,
    ) + "\n",
    "utf8",
  );
  return file;
}

function headerCwd(logFile) {
  const text = logFile.endsWith(".zstd")
    ? zstdDecompressSync(readFileSync(logFile)).toString("utf8")
    : readFileSync(logFile, "utf8");
  return JSON.parse(text.slice(0, text.indexOf("\n"))).cwd;
}

function sessionDir(home, bucket, sessionId) {
  return join(home, "sessions", bucket, sessionId);
}

function targetNamed(home, name) {
  const directory = join(home, name);
  mkdirSync(directory, { recursive: true });
  return canonicalDirectory(directory);
}

test("projectKey reproduces DSH escaping for unsafe characters", () => {
  assert.equal(projectKey("E:\\0A.DefaultWorkspace\\deepseek-harness"), "--E-0A.DefaultWorkspace-deepseek-harness--");
  assert.equal(projectKey("D:\\新建文件夹"), "--D-~65B0~5EFA~6587~4EF6~5939--");
  assert.equal(projectKey("D:\\My Folder"), "--D-My~0020Folder--");
  assert.equal(projectKey("D:\\a~b"), "--D-a~007Eb--");
  assert.equal(projectKey("E:\\a\\\\b"), "--E-a-b--");
  assert.equal(projectKey("/tmp/x"), "--tmp-x--");
  assert.equal(projectKey("x".repeat(300)).length, 255);
  assert.throws(() => projectKey(""));
});

test("canonicalDirectory rejects empty, relative, missing and file paths", () => {
  const home = makeHome();
  try {
    mkdirSync(join(home, "dir"));
    writeFileSync(join(home, "file.txt"), "x");
    assert.equal(canonicalDirectory(join(home, "dir")), canonicalDirectory(join(home, "dir")));
    assert.throws(() => canonicalDirectory(""));
    assert.throws(() => canonicalDirectory("relative\\dir"));
    assert.throws(() => canonicalDirectory(join(home, "missing")));
    assert.throws(() => canonicalDirectory(join(home, "file.txt")));
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("switch moves sessions to the correct bucket, rewrites caches and settles the registry", () => {
  const home = makeHome();
  try {
    const source = targetNamed(home, "old workspace");
    const target = targetNamed(home, "新建 target");
    const live = "session-11111111-1111-4111-8111-111111111111";
    const blank = "session-22222222-2222-4222-8222-222222222222";
    const sourceKey = referenceProjectKey(source);
    const targetKey = referenceProjectKey(target);
    assert.equal(projectKey(source), sourceKey);
    assert.equal(projectKey(target), targetKey);
    writeSession(home, sourceKey, live, source);
    writeSession(home, sourceKey, blank, source, { events: false });
    writeProjectionCache(home, live, source);
    writeProjectionCache(home, blank, source);
    const file = writeRegistry(
      home,
      workspaceDocument({
        defaultWorkspaceId: "missing-default",
        records: {
          "workspace-old": { path: source, title: "default-workspace", sessionIds: [live, blank], createdAt: "a", updatedAt: "a" },
        },
      }),
    );

    const summary = applyPendingSwitch({ pendingDefaultDirectory: target, defaultWorkspaceDirectory: source }, home);
    assert.equal(summary.switched, true);
    assert.equal(summary.moved, 1);
    assert.equal(summary.removed, 1);
    assert.equal(summary.failed, 0);
    assert.equal(summary.repaired, 0);

    const document = readJson(file);
    const records = Object.entries(document.tables.workspaces);
    assert.equal(records.length, 1);
    const [targetId, record] = records[0];
    assert.notEqual(targetId, "workspace-old");
    assert.equal(record.path, target);
    assert.equal(record.title, "default-workspace");
    assert.deepEqual(record.sessionIds, [live]);
    assert.equal(document.global.defaultWorkspaceId, targetId);
    assert.deepEqual(document.global.workspaceIds, [targetId]);

    assert.equal(headerCwd(join(sessionDir(home, targetKey, live), "session.v4.jsonl.zstd")), target);
    assert.equal(statSync(sessionDir(home, sourceKey, live), { throwIfNoEntry: false }), undefined);
    assert.equal(statSync(join(home, "sessions", sourceKey, blank), { throwIfNoEntry: false }), undefined);
    const cache = readJson(join(home, "storages", "session_projcache", "sessions", `${live}.json`));
    assert.equal(cache.record.identity.cwd, target);
    assert.equal(cache.record.rows.workingDirectory.val, target);

    const state = readSwitchState(home);
    assert.equal(state.appliedPending, target);
    assert.equal(state.appliedDirectory, target);
    assert.equal(state.failure, "");
    assert.equal(statSync(join(summary.backup, "workspace.json"), { throwIfNoEntry: false }).isFile(), true);

    /* A second exit before the next launch must be a no-op. */
    const before = readFileSync(file, "utf8");
    const again = applyPendingSwitch({ pendingDefaultDirectory: target, defaultWorkspaceDirectory: target }, home);
    assert.equal(again.switched, false);
    assert.equal(again.moved, 0);
    assert.equal(readFileSync(file, "utf8"), before);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("v3 switch replaces the default environment's main directory without moving session logs", () => {
  const home = makeHome();
  try {
    const oldDirectory = targetNamed(home, "old v3");
    const newDirectory = targetNamed(home, "new v3");
    const extraDirectory = targetNamed(home, "extra v3");
    const otherDirectory = targetNamed(home, "other v3");
    const live = "session-11111111-1111-4111-8111-111111111111";
    const oldKey = referenceProjectKey(oldDirectory);
    const logFile = writeSession(home, oldKey, live, oldDirectory);
    const cacheFile = writeProjectionCache(home, live, oldDirectory);
    const logBefore = readFileSync(logFile);
    const cacheBefore = readFileSync(cacheFile);
    const beforeDocument = workspaceDocumentV3({
      defaultWorkspaceId: "workspace-default",
      records: {
        "workspace-other": { title: "Other", directory: otherDirectory, sessionIds: [] },
        "workspace-default": { title: "My default", directories: [oldDirectory, extraDirectory], sessionIds: [live], updatedAt: "before" },
      },
    });
    assert.equal(usesWorkspaceEnvironments(beforeDocument), true);
    const file = writeRegistry(home, beforeDocument);

    const summary = applyPendingSwitch({ pendingDefaultDirectory: newDirectory, defaultWorkspaceDirectory: oldDirectory }, home);
    assert.equal(summary.switched, true);
    assert.equal(summary.appliedDirectory, newDirectory);
    assert.equal(summary.moved, 0);
    assert.equal(summary.failed, 0);

    const document = readJson(file);
    assert.equal(document.unit.version, 3);
    assert.equal(document.global.defaultWorkspaceId, "workspace-default");
    assert.deepEqual(document.global.workspaceIds, ["workspace-other", "workspace-default"]);
    const record = document.tables.workspaces["workspace-default"];
    assert.equal("path" in record, false);
    assert.equal(record.defaultEnvironmentId, "env-workspace-default");
    assert.deepEqual(record.sessionIds, [live]);
    assert.equal(workspaceMainDirectory(document, record), newDirectory);
    assert.deepEqual(document.tables.environments["env-workspace-default"].resources, [
      { kind: "dir", path: newDirectory },
      { kind: "dir", path: extraDirectory },
    ]);
    assert.deepEqual(document.tables.workspaces["workspace-other"], beforeDocument.tables.workspaces["workspace-other"]);
    assert.deepEqual(document.tables.environments["env-workspace-other"], beforeDocument.tables.environments["env-workspace-other"]);

    assert.deepEqual(readFileSync(logFile), logBefore, "the Session log stayed at its original path and bytes");
    assert.deepEqual(readFileSync(cacheFile), cacheBefore, "the projection cache stayed unchanged");
    assert.equal(statSync(join(home, "sessions", referenceProjectKey(newDirectory), live), { throwIfNoEntry: false }), undefined);

    const backup = readJson(join(summary.backup, "workspace.json"));
    assert.equal(backup.tables.environments["env-workspace-default"].resources[0].path, oldDirectory);
    const state = readSwitchState(home);
    assert.equal(state.appliedPending, newDirectory);
    assert.equal(state.appliedDirectory, newDirectory);
    assert.equal(state.failure, "");

    const afterText = readFileSync(file, "utf8");
    const again = applyPendingSwitch({ pendingDefaultDirectory: newDirectory, defaultWorkspaceDirectory: oldDirectory }, home);
    assert.equal(again.switched, false);
    assert.equal(again.moved, 0);
    assert.equal(readFileSync(file, "utf8"), afterText, "re-applying the same directory is a no-op");
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("v3 switch creates a default Workspace when the first-use identity points nowhere", () => {
  const home = makeHome();
  try {
    const target = targetNamed(home, "v3 created default");
    const other = targetNamed(home, "v3 other");
    const file = writeRegistry(
      home,
      workspaceDocumentV3({
        defaultWorkspaceId: "deleted-default",
        records: {
          other: { title: "Other", directory: other, sessionIds: [] },
        },
      }),
    );
    const summary = applyPendingSwitch({ pendingDefaultDirectory: target, defaultWorkspaceDirectory: "" }, home);
    assert.equal(summary.switched, true);
    assert.equal(summary.appliedDirectory, target);
    const document = readJson(file);
    const defaultId = document.global.defaultWorkspaceId;
    assert.notEqual(defaultId, "deleted-default");
    assert.ok(document.tables.workspaces[defaultId]);
    assert.equal(document.tables.workspaces[defaultId].title, "default-workspace");
    assert.equal(workspaceMainDirectory(document, document.tables.workspaces[defaultId]), target);
    assert.deepEqual(document.global.workspaceIds, [defaultId, "other"]);
    const environment = document.tables.environments[document.tables.workspaces[defaultId].defaultEnvironmentId];
    assert.deepEqual(environment.resources, [{ kind: "dir", path: target }]);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("v3 moveSessionToWorkspace moves only membership and chooses the target by workspace id", () => {
  const home = makeHome();
  try {
    const sharedDirectory = targetNamed(home, "shared v3");
    const moved = "session-33333333-3333-4333-8333-333333333333";
    const kept = "session-44444444-4444-4444-8444-444444444444";
    const bucket = referenceProjectKey(sharedDirectory);
    const logFile = writeSession(home, bucket, moved, sharedDirectory);
    writeSession(home, bucket, kept, sharedDirectory);
    const cacheFile = writeProjectionCache(home, moved, sharedDirectory);
    const logBefore = readFileSync(logFile);
    const cacheBefore = readFileSync(cacheFile);
    const beforeDocument = workspaceDocumentV3({
      records: {
        "workspace-old": { title: "Old", directory: sharedDirectory, sessionIds: [moved, kept] },
        "workspace-target-a": { title: "First same directory", directory: sharedDirectory, sessionIds: [] },
        "workspace-target-b": { title: "Second same directory", directory: sharedDirectory, sessionIds: [] },
      },
    });
    const file = writeRegistry(home, beforeDocument);

    const result = moveSessionToWorkspace(home, moved, sharedDirectory, "workspace-target-b");
    assert.equal(result.ok, true);
    assert.equal(result.moved, true);
    assert.equal(result.from, sharedDirectory);
    assert.equal(result.to, sharedDirectory);
    const document = readJson(file);
    assert.deepEqual(document.tables.workspaces["workspace-old"].sessionIds, [kept]);
    assert.deepEqual(document.tables.workspaces["workspace-target-a"].sessionIds, []);
    assert.deepEqual(document.tables.workspaces["workspace-target-b"].sessionIds, [moved]);
    assert.deepEqual(document.tables.environments, beforeDocument.tables.environments);
    assert.deepEqual(readFileSync(logFile), logBefore, "the Session log is untouched");
    assert.deepEqual(readFileSync(cacheFile), cacheBefore, "the projection cache is untouched");
    assert.equal(statSync(join(result.backup, "workspace.json"), { throwIfNoEntry: false }).isFile(), true);

    const afterText = readFileSync(file, "utf8");
    const again = moveSessionToWorkspace(home, moved, sharedDirectory, "workspace-target-b");
    assert.equal(again.ok, true);
    assert.equal(again.moved, false);
    assert.equal(readFileSync(file, "utf8"), afterText);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("v3 applyPendingSessionMoves targets the workspace id from a queued request", () => {
  const home = makeHome();
  try {
    const source = targetNamed(home, "v3 queue source");
    const target = targetNamed(home, "v3 queue target");
    const sessionId = "session-55555555-5555-4555-8555-555555555555";
    const logFile = writeSession(home, referenceProjectKey(source), sessionId, source);
    writeProjectionCache(home, sessionId, source);
    writeRegistry(
      home,
      workspaceDocumentV3({
        records: {
          "workspace-old": { title: "Old", directory: source, sessionIds: [sessionId] },
          "workspace-new": { title: "New", directory: target, sessionIds: [] },
        },
      }),
    );
    const request = { sessionId, targetWorkspaceId: "workspace-new", targetPath: target };
    const results = applyPendingSessionMoves({ moveRequests: { get: () => [request] } }, home);
    assert.equal(results.length, 1);
    assert.equal(results[0].ok, true);
    assert.equal(results[0].moved, true);
    assert.equal(results[0].from, source);
    assert.equal(results[0].to, target);
    assert.deepEqual(results[0].request, request);
    const document = readJson(join(home, "storages", "workspace.json"));
    assert.deepEqual(document.tables.workspaces["workspace-old"].sessionIds, []);
    assert.deepEqual(document.tables.workspaces["workspace-new"].sessionIds, [sessionId]);
    assert.equal(headerCwd(logFile), source);
    assert.equal(statSync(join(home, "sessions", referenceProjectKey(target), sessionId), { throwIfNoEntry: false }), undefined);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("moveSessionToWorkspace moves one Session and leaves the other Sessions alone", () => {
  const home = makeHome();
  try {
    const source = targetNamed(home, "old workspace");
    const target = targetNamed(home, "new workspace");
    const moved = "session-33333333-3333-4333-8333-333333333333";
    const kept = "session-44444444-4444-4444-8444-444444444444";
    const sourceKey = referenceProjectKey(source);
    const targetKey = referenceProjectKey(target);
    writeSession(home, sourceKey, moved, source);
    writeSession(home, sourceKey, kept, source);
    writeProjectionCache(home, moved, source);
    writeProjectionCache(home, kept, source);
    const file = writeRegistry(
      home,
      workspaceDocument({
        records: {
          "workspace-old": { path: source, title: "Old", sessionIds: [moved, kept], createdAt: "a", updatedAt: "a" },
          "workspace-new": { path: target, title: "New", sessionIds: [], createdAt: "a", updatedAt: "a" },
        },
      }),
    );

    const result = moveSessionToWorkspace(home, moved, target);
    assert.equal(result.ok, true);
    assert.equal(result.moved, true);
    assert.equal(result.from, source);
    assert.equal(result.to, target);

    const document = readJson(file);
    assert.deepEqual(document.tables.workspaces["workspace-old"].sessionIds, [kept]);
    assert.deepEqual(document.tables.workspaces["workspace-new"].sessionIds, [moved]);
    assert.equal(headerCwd(join(sessionDir(home, targetKey, moved), "session.v4.jsonl.zstd")), target);
    assert.equal(statSync(sessionDir(home, sourceKey, moved), { throwIfNoEntry: false }), undefined);
    assert.equal(statSync(sessionDir(home, sourceKey, kept), { throwIfNoEntry: false }).isDirectory(), true);
    const cache = readJson(join(home, "storages", "session_projcache", "sessions", `${moved}.json`));
    assert.equal(cache.record.identity.cwd, target);
    assert.equal(cache.record.rows.workingDirectory.val, target);
    assert.equal(statSync(join(result.backup, "workspace.json"), { throwIfNoEntry: false }).isFile(), true);

    /* Repeating the same move must be a no-op. */
    const again = moveSessionToWorkspace(home, moved, target);
    assert.equal(again.ok, true);
    assert.equal(again.moved, false);
    assert.equal(readFileSync(file, "utf8"), JSON.stringify(document, null, 2) + "\n");
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("applyPendingSessionMoves consumes the queued session and target path", () => {
  const home = makeHome();
  try {
    const source = targetNamed(home, "queue source");
    const target = targetNamed(home, "queue target");
    const sessionId = "session-55555555-5555-4555-8555-555555555555";
    const sourceKey = referenceProjectKey(source);
    writeSession(home, sourceKey, sessionId, source);
    writeProjectionCache(home, sessionId, source);
    writeRegistry(
      home,
      workspaceDocument({
        records: {
          "workspace-old": { path: source, title: "Old", sessionIds: [sessionId], createdAt: "a", updatedAt: "a" },
          "workspace-new": { path: target, title: "New", sessionIds: [], createdAt: "a", updatedAt: "a" },
        },
      }),
    );

    const config = { moveRequests: { get: () => [{ sessionId, targetPath: target }] } };
    const results = applyPendingSessionMoves(config, home);
    assert.equal(results.length, 1);
    assert.equal(results[0].ok, true);
    assert.equal(results[0].moved, true);
    assert.deepEqual(results[0].request, { sessionId, targetPath: target });
    assert.equal(statSync(sessionDir(home, referenceProjectKey(target), sessionId), { throwIfNoEntry: false }).isDirectory(), true);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("an invalid pending directory changes nothing and records a failure", () => {
  const home = makeHome();
  try {
    const source = targetNamed(home, "source");
    const sourceKey = referenceProjectKey(source);
    const live = "session-33333333-3333-4333-8333-333333333333";
    writeSession(home, sourceKey, live, source);
    const file = writeRegistry(
      home,
      workspaceDocument({
        defaultWorkspaceId: "workspace-old",
        records: {
          "workspace-old": { path: source, title: "default-workspace", sessionIds: [live], createdAt: "a", updatedAt: "a" },
        },
      }),
    );
    const before = readFileSync(file, "utf8");
    const missing = join(home, "does not exist");
    const summary = applyPendingSwitch({ pendingDefaultDirectory: missing, defaultWorkspaceDirectory: source }, home);
    assert.equal(summary.switched, false);
    assert.notEqual(summary.failure, "");
    assert.equal(readFileSync(file, "utf8"), before);
    const state = readSwitchState(home);
    assert.equal(state.failedPending, missing);
    assert.notEqual(state.failure, "");
    assert.equal(state.appliedPending, undefined);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("legacy wrong-bucket sessions are relocated and canonicalized", () => {
  const home = makeHome();
  try {
    const source = targetNamed(home, "新建 source");
    const legacyKey = `--${source.replace(/[:\\/]+/g, "-")}--`;
    const correctKey = referenceProjectKey(source);
    assert.notEqual(legacyKey, correctKey);
    const live = "session-44444444-4444-4444-8444-444444444444";
    writeSession(home, legacyKey, live, source);
    writeProjectionCache(home, live, source);
    writeRegistry(
      home,
      workspaceDocument({
        defaultWorkspaceId: "workspace-old",
        records: {
          "workspace-old": { path: source, title: "default-workspace", sessionIds: [live], createdAt: "a", updatedAt: "a" },
        },
      }),
    );
    const summary = applyPendingSwitch({ pendingDefaultDirectory: "", defaultWorkspaceDirectory: source }, home);
    assert.equal(summary.repaired, 1);
    assert.equal(summary.failed, 0);
    assert.equal(headerCwd(join(sessionDir(home, correctKey, live), "session.v4.jsonl.zstd")), source);
    assert.equal(statSync(sessionDir(home, legacyKey, live), { throwIfNoEntry: false }), undefined);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("retired workspaces are retried at the next exit", () => {
  const home = makeHome();
  try {
    const target = targetNamed(home, "target");
    const old = targetNamed(home, "old");
    const targetKey = referenceProjectKey(target);
    const oldKey = referenceProjectKey(old);
    const a = "session-55555555-5555-4555-8555-555555555555";
    const b = "session-66666666-6666-4666-8666-666666666666";
    writeSession(home, targetKey, a, target);
    writeSession(home, oldKey, b, old);
    const file = writeRegistry(
      home,
      workspaceDocument({
        defaultWorkspaceId: "workspace-target",
        records: {
          "workspace-target": { path: target, title: "default-workspace", sessionIds: [a], createdAt: "a", updatedAt: "a" },
          "workspace-old": { path: old, title: "默认工作区（旧位置）", sessionIds: [b], createdAt: "b", updatedAt: "b" },
        },
      }),
    );
    const summary = applyPendingSwitch({ pendingDefaultDirectory: "", defaultWorkspaceDirectory: target }, home);
    assert.equal(summary.retried, 1);
    const document = readJson(file);
    assert.deepEqual(Object.keys(document.tables.workspaces), ["workspace-target"]);
    assert.deepEqual(document.tables.workspaces["workspace-target"].sessionIds, [b, a]);
    assert.equal(document.global.defaultWorkspaceId, "workspace-target");
    assert.equal(headerCwd(join(sessionDir(home, targetKey, b), "session.v4.jsonl.zstd")), target);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("a dangling defaultWorkspaceId is pointed back at the default record", () => {
  const home = makeHome();
  try {
    const target = targetNamed(home, "target");
    const file = writeRegistry(
      home,
      workspaceDocument({
        defaultWorkspaceId: "deleted-default",
        records: {
          "workspace-target": { path: target, title: "default-workspace", sessionIds: [], createdAt: "a", updatedAt: "a" },
        },
      }),
    );
    applyPendingSwitch({ pendingDefaultDirectory: "", defaultWorkspaceDirectory: "" }, home);
    const document = readJson(file);
    assert.equal(document.global.defaultWorkspaceId, "workspace-target");
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("plain JSONL logs keep their event bytes and get the new cwd", () => {
  const home = makeHome();
  try {
    const source = targetNamed(home, "old");
    const target = targetNamed(home, "new");
    const sourceKey = referenceProjectKey(source);
    const targetKey = referenceProjectKey(target);
    const live = "session-77777777-7777-4777-8777-777777777777";
    const log = writeSession(home, sourceKey, live, source, { compressed: false });
    const tail = readFileSync(log, "utf8").slice(readFileSync(log, "utf8").indexOf("\n"));
    writeRegistry(
      home,
      workspaceDocument({
        defaultWorkspaceId: "workspace-old",
        records: {
          "workspace-old": { path: source, title: "default-workspace", sessionIds: [live], createdAt: "a", updatedAt: "a" },
        },
      }),
    );
    const summary = applyPendingSwitch({ pendingDefaultDirectory: target, defaultWorkspaceDirectory: source }, home);
    assert.equal(summary.moved, 1);
    const moved = join(sessionDir(home, targetKey, live), "session.v4.jsonl");
    const text = readFileSync(moved, "utf8");
    assert.equal(JSON.parse(text.slice(0, text.indexOf("\n"))).cwd, target);
    assert.equal(text.slice(text.indexOf("\n")), tail);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("a trailing separator is canonicalized away", () => {
  const home = makeHome();
  try {
    const source = targetNamed(home, "old");
    const target = targetNamed(home, "new");
    const sourceKey = referenceProjectKey(source);
    const live = "session-88888888-8888-4888-8888-888888888888";
    writeSession(home, sourceKey, live, source);
    const file = writeRegistry(
      home,
      workspaceDocument({
        defaultWorkspaceId: "workspace-old",
        records: {
          "workspace-old": { path: source, title: "default-workspace", sessionIds: [live], createdAt: "a", updatedAt: "a" },
        },
      }),
    );
    const pending = process.platform === "win32" ? `${target}\\` : `${target}/`;
    const summary = applyPendingSwitch({ pendingDefaultDirectory: pending, defaultWorkspaceDirectory: source }, home);
    assert.equal(summary.appliedDirectory, target);
    assert.equal(readJson(file).tables.workspaces[readJson(file).global.workspaceIds[0]].path, target);
    const targetKey = referenceProjectKey(target);
    assert.equal(headerCwd(join(sessionDir(home, targetKey, live), "session.v4.jsonl.zstd")), target);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("rewriteSessionCwd leaves an already-correct header untouched", () => {
  const home = makeHome();
  try {
    const directory = targetNamed(home, "dir");
    const key = referenceProjectKey(directory);
    const live = "session-99999999-9999-4999-8999-999999999999";
    const log = writeSession(home, key, live, directory);
    const before = readFileSync(log);
    assert.equal(rewriteSessionCwd(log, directory), true);
    assert.deepEqual(readFileSync(log), before);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("samePath folds separators and platform case", () => {
  const left = process.platform === "win32" ? "E:\\A\\B\\" : "/a/b/";
  const right = process.platform === "win32" ? "e:\\a\\b" : "/a/b";
  assert.equal(samePath(left, right), true);
  assert.equal(samePath("E:\\a", "E:\\b"), false);
});

test("a full repair relocates orphaned legacy buckets once", () => {
  const home = makeHome();
  try {
    const source = targetNamed(home, "新建 orphan");
    const legacyKey = `--${source.replace(/[:\\/]+/g, "-")}--`;
    const correctKey = referenceProjectKey(source);
    const orphan = "session-aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
    writeSession(home, legacyKey, orphan, source);
    writeProjectionCache(home, orphan, source);
    writeRegistry(home, workspaceDocument({ records: {} }));
    const first = applyPendingSwitch({ pendingDefaultDirectory: "", defaultWorkspaceDirectory: "" }, home);
    assert.equal(first.repaired, 1);
    assert.equal(statSync(sessionDir(home, legacyKey, orphan), { throwIfNoEntry: false }), undefined);
    assert.equal(headerCwd(join(sessionDir(home, correctKey, orphan), "session.v4.jsonl.zstd")), source);
    assert.equal(readSwitchState(home).repairVersion, 2);

    /* Put it back: a later exit must skip the expensive scan for this generation. */
    mkdirSync(sessionDir(home, legacyKey, orphan), { recursive: true });
    const moved = join(sessionDir(home, correctKey, orphan), "session.v4.jsonl.zstd");
    const back = join(sessionDir(home, legacyKey, orphan), "session.v4.jsonl.zstd");
    writeFileSync(back, readFileSync(moved));
    rmSync(sessionDir(home, correctKey, orphan), { recursive: true, force: true });
    const second = applyPendingSwitch({ pendingDefaultDirectory: "", defaultWorkspaceDirectory: "" }, home);
    assert.equal(second.repaired, 0);
    assert.equal(statSync(sessionDir(home, legacyKey, orphan), { throwIfNoEntry: false }).isDirectory(), true);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("syncAppliedSwitch settles an applied pending directory", () => {
  const home = makeHome();
  try {
    const target = targetNamed(home, "target 新建");
    writeSwitchState(home, { appliedPending: target, appliedDirectory: target });
    const calls = [];
    const settings = {
      update(namespace, patch) {
        calls.push([namespace, patch]);
        return Promise.resolve();
      },
    };
    const settled = syncAppliedSwitch(
      settings,
      { pendingDefaultDirectory: target, defaultWorkspaceDirectory: "E:\\old", switchFailure: "" },
      home,
    );
    assert.equal(settled, true);
    assert.deepEqual(calls, [
      ["dsh-settings-plus", { defaultWorkspaceDirectory: target, pendingDefaultDirectory: "", switchFailure: "" }],
    ]);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("syncAppliedSwitch publishes a failed switch instead of a restart hint", () => {
  const home = makeHome();
  try {
    const target = join(home, "missing");
    writeSwitchState(home, { failure: "未找到目录", failedPending: target });
    const calls = [];
    const settings = {
      update(namespace, patch) {
        calls.push([namespace, patch]);
        return Promise.resolve();
      },
    };
    assert.equal(
      syncAppliedSwitch(settings, { pendingDefaultDirectory: target, defaultWorkspaceDirectory: "", switchFailure: "" }, home),
      false,
    );
    assert.deepEqual(calls, [["dsh-settings-plus", { switchFailure: "未找到目录" }]]);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("syncAppliedSwitch does nothing without a pending directory", () => {
  const home = makeHome();
  try {
    writeSwitchState(home, { appliedPending: "D:\\x", appliedDirectory: "D:\\x" });
    const settings = {
      update() {
        throw new Error("must not write");
      },
    };
    assert.equal(syncAppliedSwitch(settings, { pendingDefaultDirectory: "" }, home), false);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});
