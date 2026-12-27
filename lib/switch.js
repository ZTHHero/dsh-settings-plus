/**
 * dsh-settings-plus — default-Workspace switch and session-storage repair.
 *
 * DSH has no "change a Workspace's path" API. A Workspace is a record whose
 * `path` is the `fs.realpath` canon of a directory, and a Session belongs to it
 * only when the `cwd` stored in its log header canonicalizes to that same path.
 * Switching the default therefore means, while the Host is not running:
 *
 * 1. canonicalize the chosen directory (`realpath`), so the record path is the
 *    exact spelling DSH compares against a Session header;
 * 2. move each Session's log directory under the project bucket DSH derives
 *    from that canonical `cwd` (`projectKey` below, copied verbatim from
 *    `@deepseek-ai/dsh-session-persistence-jsonl`);
 * 3. rewrite only the header frame's `cwd` and the projection cache;
 * 4. rewrite the Workspace registry document, keeping its invariants
 *    (`workspaceIds` order == table keys, no duplicate paths/Sessions) and its
 *    `defaultWorkspaceId` coherent.
 *
 * The exit hook also repairs damage left by older plugin versions, whose
 * bucket key replaced only path separators: DSH derives the key with a
 * `~XXXX` escape, so a moved Session under a non-ASCII directory (for example
 * `D:\新建文件夹`) read as a corrupt log and the whole Session list failed to
 * load. `repairWorkspacePaths` relocates any such Session and canonicalizes
 * legacy record paths at every Host exit.
 *
 * The module deliberately imports only Node builtins, so it can be exercised
 * by the test suite without the DSH runtime.
 * @module dsh-settings-plus/switch
 */
import { randomUUID } from "node:crypto";
import {
  closeSync,
  cpSync,
  existsSync,
  mkdirSync,
  openSync,
  readFileSync,
  readSync,
  readdirSync,
  realpathSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { dirname, join, posix, win32 } from "node:path";
import { zstdCompressSync, zstdDecompressSync } from "node:zlib";
import { mutateProfileState, profileStateFile, readProfileState } from "./profile-state.js";

/** Title DSH gives the first-use Workspace, and the title this plugin gives its default. */
const DEFAULT_TITLE = "default-workspace";
/** Title the retired Workspace keeps while some of its Sessions could not move. */
export const RETIRED_TITLE = "默认工作区（旧位置）";
/** Storage-repair generation; a mismatch triggers one full Session scan at exit. */
const REPAIR_VERSION = 2;

/** Session ids are UUIDs minted by DSH; anything else is refused before it reaches a path. */
export const SESSION_ID = /^session-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Harness home holding `sessions/` and `storages/`. */
export function harnessHome() {
  return process.env.DSH_HOME || join(homedir(), ".dsh");
}

/** Read a JSON file. */
export function readJson(file) {
  return JSON.parse(readFileSync(file, "utf8"));
}

/** Replace a JSON file atomically: temp file in the same directory, then rename. */
export function writeJson(file, value) {
  mkdirSync(dirname(file), { recursive: true });
  const temporary = `${file}.tmp-${process.pid}-${Date.now()}`;
  writeFileSync(temporary, JSON.stringify(value, null, 2) + "\n", "utf8");
  renameSync(temporary, file);
}

/** Compare two directory spellings the way the Host's volume does. */
export function samePath(left, right) {
  if (typeof left !== "string" || typeof right !== "string") return false;
  const fold = process.platform === "win32" || process.platform === "darwin" ? (value) => value.toLowerCase() : (value) => value;
  const trim = (value) => fold(value.replace(/[\\/]+$/, ""));
  return trim(left) === trim(right);
}

/** Whether a string is a fully qualified directory path without a drive-relative root. */
export function fullyQualifiedPath(value) {
  if (typeof value !== "string" || value.trim() === "") return false;
  if (process.platform !== "win32") return posix.isAbsolute(value);
  const root = win32.parse(value).root;
  return win32.isAbsolute(value) && root !== "\\" && root !== "/";
}

/**
 * Canonicalize a directory the way the Workspace registry does.
 * @param value - chosen directory spelling.
 * @returns the canonical absolute path.
 * @throws when the path is not fully qualified, does not exist, or is not a directory.
 */
export function canonicalDirectory(value) {
  const text = typeof value === "string" ? value.trim() : "";
  if (!fullyQualifiedPath(text)) throw new Error(`需要绝对路径：${text || "（空）"}`);
  let canonical;
  try {
    canonical = typeof realpathSync.native === "function" ? realpathSync.native(text) : realpathSync(text);
  } catch (error) {
    if (error !== null && typeof error === "object" && error.code === "ENOENT") throw new Error(`目录不存在：${text}`);
    throw new Error(`无法访问目录：${text}（${error instanceof Error ? error.message : String(error)}）`);
  }
  if (!statSync(canonical).isDirectory()) throw new Error(`不是一个文件夹：${canonical}`);
  return canonical;
}

/**
 * The on-disk project bucket DSH derives from a Session's `cwd`.
 *
 * Copied from `@deepseek-ai/dsh-session-persistence-jsonl` `projectKey`; the
 * escaping is part of the storage contract, not a cosmetic choice. DSH builds
 * the expected log path from the header `cwd` and refuses the log when the file
 * lives elsewhere, so a bucket built by a different escaping rule makes every
 * affected Session unreadable.
 * @param cwd - Session working directory as stored in its header.
 * @returns a single filesystem-safe bucket name.
 */
export function projectKey(cwd) {
  if (typeof cwd !== "string" || cwd.length === 0) throw new Error("cannot encode an empty project path");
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

/** Every directory under `<home>/sessions`. */
export function sessionBuckets(home) {
  const root = join(home, "sessions");
  try {
    return readdirSync(root, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => join(root, entry.name));
  } catch {
    return [];
  }
}

/** Index every Session directory under `<home>/sessions` once. */
function buildSessionIndex(home) {
  const index = new Map();
  for (const bucket of sessionBuckets(home)) {
    let entries = [];
    try {
      entries = readdirSync(bucket, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const list = index.get(entry.name);
      if (list === void 0) index.set(entry.name, [bucket]);
      else list.push(bucket);
    }
  }
  return index;
}

/** The bucket directory DSH expects for a Session whose header carries `cwd`. */
function bucketForCwd(home, cwd) {
  return join(home, "sessions", projectKey(cwd));
}

/** Split a Session log into its header frame and the untouched remainder. */
function splitHeaderFrame(buffer, knownText) {
  let text = knownText;
  if (text === void 0) {
    try {
      text = zstdDecompressSync(buffer).toString("utf8");
    } catch {
      return void 0;
    }
  }
  if (!text.endsWith("\n")) return void 0;
  let lo = 1;
  let hi = buffer.length;
  let best = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    try {
      const candidate = zstdDecompressSync(buffer.subarray(0, mid)).toString("utf8");
      if (candidate === text) {
        best = mid;
        hi = mid - 1;
      } else {
        lo = mid + 1;
      }
    } catch {
      lo = mid + 1;
    }
  }
  return best < 0 ? void 0 : { text, length: best };
}

/**
 * Read the head of a file without loading the event log.
 * A header frame is tiny; the scan only needs its first line.
 * @param file - file to read.
 * @param length - maximum bytes to read.
 * @returns the available leading bytes.
 */
function readHead(file, length = 65536) {
  const handle = openSync(file, "r");
  try {
    const buffer = Buffer.alloc(length);
    const read = readSync(handle, buffer, 0, length, 0);
    return buffer.subarray(0, read);
  } finally {
    closeSync(handle);
  }
}

/**
 * Read one Session log's header object without decoding its event frames.
 * @param file - session log path.
 * @returns the parsed header, or undefined when the file is unreadable.
 */
export function readSessionHeader(file) {
  try {
    let buffer = readHead(file);
    let text;
    try {
      text = file.endsWith(".zstd") ? zstdDecompressSync(buffer).toString("utf8") : buffer.toString("utf8");
    } catch {
      /* A header frame larger than the probe: fall back to the whole file. */
      buffer = readFileSync(file);
      text = file.endsWith(".zstd") ? zstdDecompressSync(buffer).toString("utf8") : buffer.toString("utf8");
    }
    const end = text.indexOf("\n");
    if (end < 0) return void 0;
    const header = JSON.parse(text.slice(0, end));
    return header !== null && typeof header === "object" ? header : void 0;
  } catch {
    return void 0;
  }
}

/**
 * Rewrite one Session log's recorded working directory.
 * Only the header frame is recompressed; every event frame stays byte-identical.
 * @param file - session log path.
 * @param cwd - new absolute working directory.
 * @returns true when the header now names `cwd`.
 */
export function rewriteSessionCwd(file, cwd) {
  const original = readFileSync(file);
  if (file.endsWith(".zstd")) {
    let text;
    try {
      text = zstdDecompressSync(original).toString("utf8");
    } catch {
      return false;
    }
    const end = text.indexOf("\n");
    if (end < 0) return false;
    let header;
    try {
      header = JSON.parse(text.slice(0, end));
    } catch {
      return false;
    }
    if (header === null || typeof header !== "object" || header.type !== "session") return false;
    if (header.cwd === cwd) return true;
    const split = splitHeaderFrame(original, text);
    if (split === void 0) return false;
    header.cwd = cwd;
    const headerText = JSON.stringify(header) + "\n";
    const rebuilt = Buffer.concat([zstdCompressSync(Buffer.from(headerText, "utf8")), original.subarray(split.length)]);
    const check = zstdDecompressSync(rebuilt).toString("utf8");
    if (check !== headerText) return false;
    writeFileSync(file, rebuilt);
    return true;
  }
  const text = original.toString("utf8");
  const end = text.indexOf("\n");
  if (end < 0) return false;
  const header = JSON.parse(text.slice(0, end));
  if (header === null || typeof header !== "object" || header.type !== "session") return false;
  if (header.cwd === cwd) return true;
  header.cwd = cwd;
  writeFileSync(file, JSON.stringify(header) + text.slice(end));
  return true;
}

/** Pick the numeric generation filename DSH would select (highest version wins). */
function sessionLogOf(directory) {
  let entries = [];
  try {
    entries = readdirSync(directory, { withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => entry.name);
  } catch {
    return void 0;
  }
  const versionOf = (name) => {
    const match = /^session\.v(\d+)\.jsonl(\.zstd)?$/.exec(name);
    if (match !== null) return Number(match[1]);
    return /^session\..+\.jsonl(\.zstd)?$/.test(name) ? 0 : void 0;
  };
  const candidates = entries.filter((name) => versionOf(name) !== void 0);
  if (candidates.length === 0) return void 0;
  candidates.sort((left, right) => versionOf(right) - versionOf(left));
  return join(directory, candidates[0]);
}

/**
 * Point a Session's projection cache at the new directory.
 *
 * The list reads a cold Session from its header plus this cache row, and the
 * row carries a `cwd` in its identity *and* a `workingDirectory` projection.
 * Leaving either stale makes the row read as a different directory: the
 * sidebar groups it under Ungrouped and new-Session reuse stops matching.
 * @returns true when the cache row was already correct or got patched.
 */
export function patchProjectionCache(home, sessionId, cwd, backupRoot) {
  const file = join(home, "storages", "session_projcache", "sessions", `${sessionId}.json`);
  if (!existsSync(file)) return false;
  try {
    const document = readJson(file);
    const record = document?.record;
    let changed = false;
    if (record !== null && typeof record === "object") {
      const identity = record.identity;
      if (identity !== null && typeof identity === "object" && identity.cwd !== cwd) {
        identity.cwd = cwd;
        changed = true;
      }
      const workingDirectory = record.rows?.workingDirectory;
      if (workingDirectory !== null && typeof workingDirectory === "object" && workingDirectory.val !== cwd) {
        workingDirectory.val = cwd;
        changed = true;
      }
    }
    if (!changed) return true;
    if (backupRoot !== void 0) {
      mkdirSync(join(backupRoot, sessionId), { recursive: true });
      cpSync(file, join(backupRoot, sessionId, "projection-cache.json"), { force: true });
    }
    writeJson(file, document);
    return true;
  } catch (error) {
    console.warn("dsh-settings-plus: 投影缓存改写失败", sessionId, error);
    return false;
  }
}

/** A Session whose log holds only the header frame: DSH's "new Session" placeholder. */
function isBlankSessionLog(home, sessionId, index) {
  const dirs = index.get(sessionId) ?? [];
  if (dirs.length === 0) return false;
  const log = sessionLogOf(join(dirs[0], sessionId));
  if (log === void 0) return false;
  let buffer;
  try {
    buffer = readFileSync(log);
  } catch {
    return false;
  }
  if (!log.endsWith(".zstd")) {
    const text = buffer.toString("utf8");
    const first = text.indexOf("\n");
    return first >= 0 && text.indexOf("\n", first + 1) === -1;
  }
  const split = splitHeaderFrame(buffer);
  return split !== void 0 && split.length === buffer.length;
}

/**
 * Move one Session's storage into `targetBucket` and point it at `cwd`.
 * The header is rewritten only after the directory reaches the bucket DSH
 * derives from `cwd`; a rename failure leaves the original intact.
 * @returns true on success.
 */
function migrateSession(home, sessionId, targetBucket, cwd, backupRoot, index) {
  const buckets = index.get(sessionId) ?? [];
  if (buckets.length === 0) {
    patchProjectionCache(home, sessionId, cwd, backupRoot);
    return true;
  }
  if (buckets.length > 1) {
    console.warn("dsh-settings-plus: 会话目录出现在多个项目桶中", sessionId, buckets);
    return false;
  }
  const sourceBucket = buckets[0];
  const sourceDir = join(sourceBucket, sessionId);
  const targetDir = join(targetBucket, sessionId);
  let moved = false;
  if (sourceBucket !== targetBucket) {
    if (existsSync(targetDir)) {
      console.warn("dsh-settings-plus: 目标位置已有同名会话", sessionId);
      return false;
    }
    const log = sessionLogOf(sourceDir);
    if (log === void 0) return false;
    if (backupRoot !== void 0) {
      mkdirSync(join(backupRoot, sessionId), { recursive: true });
      cpSync(log, join(backupRoot, sessionId, "session.log"), { force: true });
    }
    mkdirSync(targetBucket, { recursive: true });
    try {
      renameSync(sourceDir, targetDir);
    } catch (error) {
      console.warn("dsh-settings-plus: 会话目录无法移动（可能仍在使用）", sessionId, error);
      return false;
    }
    moved = true;
  }
  const directory = sourceBucket === targetBucket ? sourceDir : targetDir;
  const log = sessionLogOf(directory);
  if (log === void 0 || !rewriteSessionCwd(log, cwd)) {
    if (moved) {
      try {
        renameSync(targetDir, sourceDir);
      } catch (error) {
        console.warn("dsh-settings-plus: 会话回滚失败", sessionId, error);
      }
    }
    return false;
  }
  patchProjectionCache(home, sessionId, cwd, backupRoot);
  if (moved) {
    const list = index.get(sessionId) ?? [];
    index.set(
      sessionId,
      list.map((bucket) => (bucket === sourceBucket ? targetBucket : bucket)),
    );
  }
  return true;
}

/**
 * Move every Session of one Workspace record into the bucket for `targetPath`.
 * Blank placeholder Sessions are deleted rather than moved.
 * @returns counts.
 */
function moveSessions(home, record, targetPath, backupRoot, index) {
  const ids = Array.isArray(record.sessionIds)
    ? record.sessionIds.filter((id) => typeof id === "string" && SESSION_ID.test(id))
    : [];
  const moved = [];
  const failed = [];
  const removed = [];
  if (ids.length === 0) return { moved, failed, removed, bucket: bucketForCwd(home, targetPath) };
  const targetBucket = bucketForCwd(home, targetPath);
  mkdirSync(targetBucket, { recursive: true });
  for (const sessionId of ids) {
    if (isBlankSessionLog(home, sessionId, index)) {
      try {
        deleteSessionStorage(sessionId, home);
        index.delete(sessionId);
        removed.push(sessionId);
      } catch (error) {
        console.warn("dsh-settings-plus: 无法清理空白会话", sessionId, error);
        failed.push(sessionId);
      }
      continue;
    }
    if (migrateSession(home, sessionId, targetBucket, targetPath, backupRoot, index)) moved.push(sessionId);
    else failed.push(sessionId);
  }
  return { moved, failed, removed, bucket: targetBucket };
}

/** Whether the persisted workspace document uses DSH 0.4's environment schema. */
export function usesWorkspaceEnvironments(document) {
  if (Number(document?.unit?.version) >= 3) return true;
  const tables = document?.tables?.workspaces;
  return tables !== null && typeof tables === "object" && Object.values(tables).some(
    (record) => record !== null && typeof record === "object" && typeof record.defaultEnvironmentId === "string",
  );
}

/** Main directory of a workspace record in either storage version. */
export function workspaceMainDirectory(document, record) {
  if (record === null || typeof record !== "object") return void 0;
  if (typeof record.defaultEnvironmentId === "string") {
    const environment = document?.tables?.environments?.[record.defaultEnvironmentId];
    const resource = Array.isArray(environment?.resources) ? environment.resources[0] : void 0;
    if (resource !== null && resource !== void 0 && typeof resource.path === "string") return resource.path;
  }
  return typeof record.path === "string" ? record.path : void 0;
}

/** Find the Workspace record that currently is the default one. */
export function defaultRecord(document, preferredPath) {
  const tables = document?.tables?.workspaces;
  if (tables === void 0) return void 0;
  const explicit = document?.global?.defaultWorkspaceId;
  if (typeof explicit === "string" && tables[explicit] !== null && tables[explicit] !== void 0 && typeof tables[explicit] === "object") {
    return [explicit, tables[explicit]];
  }
  const candidates = Object.entries(tables).filter(
    ([, record]) => String(record?.title ?? "").toLowerCase() === DEFAULT_TITLE,
  );
  if (typeof preferredPath === "string" && preferredPath !== "") {
    const match = candidates.find(([, record]) => samePath(workspaceMainDirectory(document, record), preferredPath));
    if (match !== void 0) return match;
  }
  return candidates[0];
}

/**
 * Find or create the Workspace record for a directory.
 * @returns tuple of id, record, and whether the record was created.
 */
function ensureRecord(document, path) {
  const tables = document.tables.workspaces;
  for (const [id, record] of Object.entries(tables)) {
    if (samePath(workspaceMainDirectory(document, record), path)) return [id, record, false];
  }
  const id = randomUUID();
  const now = new Date().toISOString();
  if (usesWorkspaceEnvironments(document)) {
    if (document.tables.environments === null || typeof document.tables.environments !== "object") {
      document.tables.environments = {};
    }
    const environmentId = randomUUID();
    document.tables.environments[environmentId] = {
      resources: [{ kind: "dir", path }],
      createdAt: now,
      updatedAt: now,
    };
    const record = {
      title: DEFAULT_TITLE,
      defaultEnvironmentId: environmentId,
      sessionIds: [],
      createdAt: now,
      updatedAt: now,
    };
    tables[id] = record;
    document.global.workspaceIds = Array.isArray(document.global.workspaceIds) ? document.global.workspaceIds : [];
    return [id, record, true];
  }
  const record = { path, title: DEFAULT_TITLE, sessionIds: [], createdAt: now, updatedAt: now };
  tables[id] = record;
  document.global.workspaceIds = Array.isArray(document.global.workspaceIds) ? document.global.workspaceIds : [];
  return [id, record, true];
}

/**
 * Make `directory` the main directory of a v3 workspace. Only the main
 * resource is replaced; additional directories keep their order, and an
 * existing resource naming the chosen directory is moved to the front.
 * @returns whether the stored environment/record was changed.
 */
function applyEnvironmentMainDirectory(document, record, directory, now) {
  let environmentId = record.defaultEnvironmentId;
  if (typeof environmentId !== "string" || environmentId === "") {
    environmentId = randomUUID();
    record.defaultEnvironmentId = environmentId;
  }
  if (document.tables.environments === null || typeof document.tables.environments !== "object") {
    document.tables.environments = {};
  }
  let environment = document.tables.environments[environmentId];
  if (environment === null || typeof environment !== "object") {
    environment = { resources: [], createdAt: now, updatedAt: now };
    document.tables.environments[environmentId] = environment;
  }
  const resources = Array.isArray(environment.resources)
    ? environment.resources.filter((resource) => resource !== null && typeof resource === "object" && typeof resource.path === "string")
    : [];
  const main = resources[0]?.path;
  if (typeof main === "string" && samePath(main, directory)) return false;
  const rest = resources.slice(1).filter((resource) => !samePath(resource.path, directory));
  environment.resources = [{ kind: "dir", path: directory }, ...rest];
  environment.updatedAt = now;
  record.updatedAt = now;
  return true;
}

/** Drop a Workspace record and its place in the display order. */
function dropRecord(document, workspaceId) {
  const tables = document.tables.workspaces;
  delete tables[workspaceId];
  if (Array.isArray(document.global.workspaceIds)) {
    document.global.workspaceIds = document.global.workspaceIds.filter((id) => id !== workspaceId);
  }
  if (document.global.defaultWorkspaceId === workspaceId) document.global.defaultWorkspaceId = void 0;
}

/**
 * Relocate Sessions that sit in the wrong project bucket, and canonicalize
 * legacy record paths that differ only by separators or `..` segments.
 *
 * Older plugin versions built the bucket by replacing only `:`, `\` and `/`.
 * DSH's `projectKey` also escapes every character outside `[A-Za-z0-9._-]`,
 * so Sessions moved under a path such as `D:\新建文件夹` were unreadable and
 * `sessionPersistence.list()` rejected, taking the whole Workspace list down.
 * @returns counts plus whether the registry document changed.
 */
export function repairWorkspacePaths(home, document, backupRoot, index = buildSessionIndex(home)) {
  const summary = { repaired: 0, failed: 0, changed: false };
  const tables = document?.tables?.workspaces;
  if (tables === void 0) return summary;
  for (const [, record] of Object.entries(tables)) {
    if (record === null || typeof record !== "object" || !Array.isArray(record.sessionIds)) continue;
    let canonical;
    let sameBucket;
    try {
      canonical = canonicalDirectory(record.path);
      sameBucket = projectKey(canonical) === projectKey(record.path);
    } catch {
      continue;
    }
    const targetPath = sameBucket ? record.path : canonical;
    const targetBucket = bucketForCwd(home, targetPath);
    let recordFailed = false;
    for (const sessionId of record.sessionIds) {
      if (typeof sessionId !== "string" || !SESSION_ID.test(sessionId)) continue;
      const buckets = index.get(sessionId) ?? [];
      if (buckets.length === 0) continue;
      const misplaced = buckets.some((bucket) => bucket !== targetBucket);
      if (!misplaced && sameBucket) continue;
      if (misplaced) {
        const log = sessionLogOf(join(buckets[0], sessionId));
        const header = log === void 0 ? void 0 : readSessionHeader(log);
        const headerMatches = header !== null && header !== void 0 && (samePath(header.cwd, record.path) || samePath(header.cwd, targetPath));
        if (!headerMatches) continue;
      }
      if (migrateSession(home, sessionId, targetBucket, targetPath, backupRoot, index)) summary.repaired += 1;
      else {
        summary.failed += 1;
        recordFailed = true;
      }
    }
    /* Never point the record at a spelling its Sessions do not agree with. */
    if (recordFailed) continue;
    if (record.path !== canonical) {
      record.path = canonical;
      record.updatedAt = new Date().toISOString();
      summary.changed = true;
    }
  }
  return summary;
}

/**
 * Relocate every Session directory that does not live in the bucket derived
 * from its own header `cwd`.
 *
 * This is the recovery pass for damage left by versions up to 1.6.0: those
 * moved a Session into a bucket keyed by replacing separators only, while DSH
 * derives the expected path with the `~XXXX` escape. An affected log is
 * unreadable, and `sessionPersistence.list()` rejects with a plain Error, so a
 * single orphaned Session can keep the whole Workspace list from loading. It
 * runs once per repair generation at Host exit, because it has to read every
 * Session header.
 * @returns counts.
 */
export function repairAllSessionBuckets(home, backupRoot) {
  const summary = { repaired: 0, failed: 0 };
  const root = join(home, "sessions");
  for (const bucket of sessionBuckets(home)) {
    let entries = [];
    try {
      entries = readdirSync(bucket, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (!entry.isDirectory() || !SESSION_ID.test(entry.name)) continue;
      const sessionId = entry.name;
      const sourceDir = join(bucket, sessionId);
      const log = sessionLogOf(sourceDir);
      if (log === void 0) continue;
      const header = readSessionHeader(log);
      if (header === void 0 || typeof header.cwd !== "string" || header.cwd === "") continue;
      let key;
      try {
        key = projectKey(header.cwd);
      } catch {
        continue;
      }
      const targetBucket = join(root, key);
      if (samePath(bucket, targetBucket)) continue;
      const targetDir = join(targetBucket, sessionId);
      if (existsSync(targetDir)) {
        summary.failed += 1;
        continue;
      }
      if (backupRoot !== void 0) {
        mkdirSync(join(backupRoot, sessionId), { recursive: true });
        cpSync(log, join(backupRoot, sessionId, "session.log"), { force: true });
      }
      mkdirSync(targetBucket, { recursive: true });
      try {
        renameSync(sourceDir, targetDir);
        summary.repaired += 1;
        patchProjectionCache(home, sessionId, header.cwd, backupRoot);
      } catch (error) {
        console.warn("dsh-settings-plus: 无法修正会话目录", sessionId, error);
        summary.failed += 1;
      }
    }
  }
  /* Drop bucket directories the repair emptied; DSH ignores them, but they obscure the store. */
  removeEmptyBuckets(home);
  return summary;
}

/** Remove project directories that no longer hold a Session directory. */
function removeEmptyBuckets(home) {
  for (const bucket of sessionBuckets(home)) {
    try {
      if (readdirSync(bucket).length === 0) rmSync(bucket, { recursive: true, force: true });
    } catch {
      /* a concurrent writer may have refilled it */
    }
  }
}

/**
 * Remove one Session's log directory and its projection cache.
 * @param sessionId - Session identity.
 * @param home - Harness home (tests pass a temporary directory).
 * @returns the removed paths, for logging.
 */
export function deleteSessionStorage(sessionId, home = harnessHome()) {
  if (typeof sessionId !== "string" || !SESSION_ID.test(sessionId)) {
    throw new Error(`dsh-settings-plus: refusing to delete ${String(sessionId)}`);
  }
  const removed = [];
  for (const bucket of sessionBuckets(home)) {
    const directory = join(bucket, sessionId);
    if (!existsSync(directory)) continue;
    rmSync(directory, { recursive: true, force: true });
    removed.push(directory);
  }
  const cache = join(home, "storages", "session_projcache", "sessions", `${sessionId}.json`);
  if (existsSync(cache)) {
    rmSync(cache, { force: true });
    removed.push(cache);
  }
  return removed;
}

/** Read one config field from either a volatile `{ get() }` reference or a plain string. */
export function configString(config, field) {
  if (config === void 0 || config === null) return "";
  const reference = config[field];
  if (reference !== void 0 && typeof reference.get === "function") {
    const value = reference.get();
    return typeof value === "string" ? value : "";
  }
  return typeof reference === "string" ? reference : "";
}

/**
 * Absolute path of the switch state: the one profile-scoped JSON document.
 * @param profileDir - profile directory that owns `.dsh-settings-plus/state.json`.
 */
export function switchStateFile(profileDir) {
  return profileStateFile(profileDir);
}

/**
 * Read what the last Host exit did with a pending directory.
 * @returns a detached state document, or an empty object when absent/unreadable.
 */
export function readSwitchState(profileDir) {
  return readProfileState(profileDir);
}

/**
 * Persist the switch state merged onto the previous document.
 * The read happens under the same lock as the window watcher's writes, so the
 * `window` section is never replaced by a stale snapshot.
 * @param profileDir - profile directory that owns the state document.
 * @param patch - fields to overwrite.
 */
export function writeSwitchState(profileDir, patch) {
  return mutateProfileState(profileDir, (previous) => ({
    ...previous,
    ...patch,
    updatedAt: new Date().toISOString(),
  }));
}

/**
 * Fold a state file written by the last exit into the settings document.
 *
 * The Host is the only side that knows whether the switch really landed; the
 * browser only sees the Workspace list, which may be mid-reload or may have
 * been repaired. Writing the outcome here makes the next settings page show the
 * applied directory immediately and removes the stale "restart" row, whether
 * or not the settings page was opened before the Host exited.
 * @param settings - Host settings service exposing `update(namespace, patch)`.
 * @param config - resolved plugin config with volatile references or plain strings.
 * @param profileDir - profile directory owning `.dsh-settings-plus/state.json`.
 * @param namespace - plugin Loader entry id.
 * @returns whether a settings write was started.
 */
export function syncAppliedSwitch(settings, config, profileDir, namespace = "dsh-settings-plus") {
  const pending = configString(config, "pendingDefaultDirectory").trim();
  if (pending === "") return false;
  const state = readSwitchState(profileDir);
  const appliedPending = typeof state.appliedPending === "string" ? state.appliedPending : "";
  const appliedDirectory = typeof state.appliedDirectory === "string" ? state.appliedDirectory : "";
  const update = (patch) => {
    const result = settings.update(namespace, patch);
    if (result !== void 0 && result !== null && typeof result.catch === "function") {
      result.catch((error) => console.warn("dsh-settings-plus: 无法写入切换结果", error));
    }
  };
  if (appliedDirectory !== "" && (samePath(pending, appliedPending) || samePath(pending, appliedDirectory))) {
    update({
      defaultWorkspaceDirectory: appliedDirectory,
      pendingDefaultDirectory: "",
      switchFailure: "",
    });
    return true;
  }
  const failure = typeof state.failure === "string" ? state.failure : "";
  const failedPending = typeof state.failedPending === "string" ? state.failedPending : "";
  if (failure !== "" && failedPending !== "" && samePath(pending, failedPending)) {
    if (configString(config, "switchFailure") !== failure) update({ switchFailure: failure });
  }
  return false;
}

/**
 * Run the deferred default-Workspace switch, repair legacy damage, and retry
 * leftover moves. Called from the process exit hook: DSH reads the registry at
 * startup, so the document must change while nothing reads it.
 * @param config - plugin config (volatile references or plain strings).
 * @param profileDir - profile directory owning the unified state document.
 * @param home - Harness home (DSH workspace registry and Session storage).

 *   Omitted in tests, where the profile directory doubles as the harness home.
 * @returns a summary, or undefined when there is no registry document.
 */
export function applyPendingSwitch(config, profileDir, explicitHome) {
  const home = explicitHome === undefined ? profileDir : explicitHome;
  const file = join(home, "storages", "workspace.json");
  if (!existsSync(file)) return void 0;
  const pending = configString(config, "pendingDefaultDirectory").trim();
  const preference = configString(config, "defaultWorkspaceDirectory").trim();
  const document = readJson(file);
  if (document === null || typeof document !== "object" || document.tables?.workspaces === void 0) return void 0;
  if (usesWorkspaceEnvironments(document)) return applyPendingSwitchV3(config, profileDir, home, file, document);

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupRoot = join(home, "storages", "dsh-settings-plus-migrations", stamp);
  const summary = {
    switched: false,
    appliedDirectory: "",
    moved: 0,
    failed: 0,
    retried: 0,
    removed: 0,
    repaired: 0,
    failure: "",
    backup: backupRoot,
  };
  let changed = false;
  const backup = () => {
    if (existsSync(join(backupRoot, "workspace.json"))) return;
    mkdirSync(backupRoot, { recursive: true });
    cpSync(file, join(backupRoot, "workspace.json"), { force: true });
  };
  const index = buildSessionIndex(home);
  const previousState = readSwitchState(profileDir);
  const needsFullRepair = previousState.repairVersion !== REPAIR_VERSION;
  document.global = document.global !== null && typeof document.global === "object" ? document.global : {};
  const order = Array.isArray(document.global.workspaceIds) ? document.global.workspaceIds : (document.global.workspaceIds = []);

  /* 1. Heal the damage older versions left: wrong buckets and non-canonical paths. */
  const repair = repairWorkspacePaths(home, document, backupRoot, index);
  summary.repaired = repair.repaired;
  summary.failed += repair.failed;
  changed = changed || repair.changed;
  if (needsFullRepair) {
    const deep = repairAllSessionBuckets(home, backupRoot);
    summary.repaired += deep.repaired;
    summary.failed += deep.failed;
  }

  /* 2. A directory was chosen and awaits the next launch. */
  if (pending !== "") {
    let canonical;
    try {
      canonical = canonicalDirectory(pending);
    } catch (error) {
      summary.failure = error instanceof Error ? error.message : String(error);
    }
    if (canonical !== undefined) {
      summary.appliedDirectory = canonical;
      const current = defaultRecord(document, preference);
      const [targetId, targetRecord, created] = ensureRecord(document, canonical);
      if (created) {
        const at = current === void 0 ? -1 : order.indexOf(current[0]);
        if (at >= 0) order.splice(at, 0, targetId);
        else order.unshift(targetId);
        changed = true;
      } else if (!order.includes(targetId)) {
        order.unshift(targetId);
        changed = true;
      }
      if (current === void 0 || !samePath(current[1].path, canonical)) summary.switched = true;
      if (current !== void 0 && current[0] !== targetId) {
        backup();
        const outcome = moveSessions(home, current[1], canonical, backupRoot, index);
        summary.moved = outcome.moved.length;
        summary.removed = outcome.removed.length;
        summary.failed += outcome.failed.length;
        if (outcome.moved.length > 0) {
          targetRecord.sessionIds = [
            ...outcome.moved,
            ...(Array.isArray(targetRecord.sessionIds) ? targetRecord.sessionIds.filter((id) => !outcome.moved.includes(id)) : []),
          ];
        }
        if (outcome.failed.length === 0) dropRecord(document, current[0]);
        else current[1].title = RETIRED_TITLE;
        changed = true;
      }
      if (targetRecord.path !== canonical || targetRecord.title !== DEFAULT_TITLE) {
        targetRecord.path = canonical;
        targetRecord.title = DEFAULT_TITLE;
        targetRecord.updatedAt = new Date().toISOString();
        changed = true;
      }
      if (document.global.defaultWorkspaceId !== targetId) {
        document.global.defaultWorkspaceId = targetId;
        changed = true;
      }
    }
  }

  /* 3. A previous attempt left sessions behind: retry them at every exit. */
  const tables = document.tables.workspaces;
  const target = defaultRecord(document, preference);
  if (target !== void 0 && target[1] !== undefined) {
    for (const [id, record] of Object.entries(tables)) {
      if (id === target[0] || record === undefined || record.title !== RETIRED_TITLE) continue;
      if (!Array.isArray(record.sessionIds) || record.sessionIds.length === 0) {
        dropRecord(document, id);
        changed = true;
        continue;
      }
      backup();
      const outcome = moveSessions(home, record, target[1].path, backupRoot, index);
      summary.retried += outcome.moved.length;
      summary.moved += outcome.moved.length;
      summary.removed += outcome.removed.length;
      summary.failed += outcome.failed.length;
      if (outcome.moved.length > 0) {
        target[1].sessionIds = [
          ...outcome.moved,
          ...(Array.isArray(target[1].sessionIds) ? target[1].sessionIds.filter((existing) => !outcome.moved.includes(existing)) : []),
        ];
        target[1].updatedAt = new Date().toISOString();
      }
      record.sessionIds = outcome.failed;
      if (outcome.failed.length === 0) dropRecord(document, id);
      changed = true;
    }
  }

  /* 4. A default Workspace exists but the first-use identity points nowhere. */
  const defaultWorkspaceId = document.global.defaultWorkspaceId;
  if (typeof defaultWorkspaceId !== "string" || tables[defaultWorkspaceId] === undefined) {
    const fallback = defaultRecord(document, preference);
    if (fallback !== void 0) {
      document.global.defaultWorkspaceId = fallback[0];
      changed = true;
    }
  }

  /* 5. Persist the registry only when it really changed. */
  if (changed) {
    backup();
    writeJson(file, document);
  }

  /* 6. Tell the next Host start what happened, so the pending row can settle. */
  const statePatch = {};
  if (pending !== "") {
    if (canonicalForResult(summary)) {
      statePatch.appliedPending = pending;
      statePatch.appliedDirectory = summary.appliedDirectory;
      statePatch.failure = "";
      statePatch.failedPending = "";
    } else if (summary.failure !== "") {
      statePatch.failure = summary.failure;
      statePatch.failedPending = pending;
    }
  }
  if (needsFullRepair) statePatch.repairVersion = REPAIR_VERSION;
  if (Object.keys(statePatch).length > 0) writeSwitchState(profileDir, statePatch);
  removeEmptyBuckets(home);

  return summary;
}

/**
 * Run the deferred default-Workspace switch for DSH 0.4's workspace v3
 * document. Workspace membership no longer depends on a Session's directory:
 * the default Workspace keeps its identity and environment, and the chosen
 * directory replaces the environment's main directory. Existing Sessions
 * follow that environment from their next Turn, so their log buckets, header
 * cwd and projection caches are deliberately left untouched.
 */
function applyPendingSwitchV3(config, profileDir, home, file, document) {
  const pending = configString(config, "pendingDefaultDirectory").trim();
  const preference = configString(config, "defaultWorkspaceDirectory").trim();
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupRoot = join(home, "storages", "dsh-settings-plus-migrations", stamp);
  const summary = {
    switched: false,
    appliedDirectory: "",
    moved: 0,
    failed: 0,
    retried: 0,
    removed: 0,
    repaired: 0,
    failure: "",
    backup: backupRoot,
  };
  let changed = false;
  const backup = () => {
    if (existsSync(join(backupRoot, "workspace.json"))) return;
    mkdirSync(backupRoot, { recursive: true });
    cpSync(file, join(backupRoot, "workspace.json"), { force: true });
  };

  const previousState = readSwitchState(profileDir);
  const needsFullRepair = previousState.repairVersion !== REPAIR_VERSION;
  document.global = document.global !== null && typeof document.global === "object" ? document.global : {};
  if (!Array.isArray(document.global.workspaceIds)) document.global.workspaceIds = [];
  const order = document.global.workspaceIds;

  if (needsFullRepair) {
    /* Session logs are still keyed by header cwd under workspace v3. */
    const deep = repairAllSessionBuckets(home, backupRoot);
    summary.repaired += deep.repaired;
    summary.failed += deep.failed;
  }

  if (pending !== "") {
    let canonical;
    try {
      canonical = canonicalDirectory(pending);
    } catch (error) {
      summary.failure = error instanceof Error ? error.message : String(error);
    }
    if (canonical !== undefined) {
      summary.appliedDirectory = canonical;
      let defaultEntry = defaultRecord(document, preference);
      let created = false;
      if (defaultEntry === undefined) {
        defaultEntry = ensureRecord(document, canonical);
        created = true;
      }
      const [defaultId, defaultWorkspace] = defaultEntry;
      const now = new Date().toISOString();
      const mainChanged = applyEnvironmentMainDirectory(document, defaultWorkspace, canonical, now);
      if (created || mainChanged) {
        changed = true;
        summary.switched = true;
      }
      if (!order.includes(defaultId)) {
        order.unshift(defaultId);
        changed = true;
        summary.switched = true;
      }
      if (document.global.defaultWorkspaceId !== defaultId) {
        document.global.defaultWorkspaceId = defaultId;
        changed = true;
      }
    }
  }

  /* Keep the first-use identity pointing at a real Workspace when possible. */
  const defaultWorkspaceId = document.global.defaultWorkspaceId;
  if (typeof defaultWorkspaceId !== "string" || document.tables.workspaces[defaultWorkspaceId] === undefined) {
    const fallback = defaultRecord(document, preference);
    if (fallback !== undefined) {
      document.global.defaultWorkspaceId = fallback[0];
      changed = true;
    }
  }

  if (changed) {
    backup();
    writeJson(file, document);
  }

  const statePatch = {};
  if (pending !== "") {
    if (canonicalForResult(summary)) {
      statePatch.appliedPending = pending;
      statePatch.appliedDirectory = summary.appliedDirectory;
      statePatch.failure = "";
      statePatch.failedPending = "";
    } else if (summary.failure !== "") {
      statePatch.failure = summary.failure;
      statePatch.failedPending = pending;
    }
  }
  if (needsFullRepair) statePatch.repairVersion = REPAIR_VERSION;
  if (Object.keys(statePatch).length > 0) writeSwitchState(profileDir, statePatch);
  if (needsFullRepair) removeEmptyBuckets(home);
  return summary;
}

/** Whether the pending directory was applied (even when some Sessions stayed behind). */
function canonicalForResult(summary) {
  return summary.appliedDirectory !== "";
}

/** Read a list field that may be a volatile reference or a plain array. */
function configList(config, field) {
  try {
    const reference = config === void 0 || config === null ? void 0 : config[field];
    const value = reference !== void 0 && typeof reference.get === "function" ? reference.get() : reference;
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

/**
 * Move one Session to the Workspace whose canonical path is `targetPath`.
 *
 * The move is deliberately the same storage operation the default-Workspace
 * switch uses: relocate the Session directory, rewrite the header cwd, patch
 * the projection cache and update the two Workspace records. It must run while
 * the Host is not using the Session; the Host exit hook calls it.
 *
 * @param home - Harness home containing `storages/workspace.json` and `sessions`.
 * @param sessionId - Session to move.
 * @param targetPath - Target Workspace directory.
 * @returns a structured result; `ok` is true only when the registry was written.
 */
export function moveSessionToWorkspace(home, sessionId, targetPath, targetWorkspaceId) {
  if (typeof sessionId !== "string" || !SESSION_ID.test(sessionId)) {
    return { ok: false, moved: false, sessionId, failure: "invalid session id" };
  }
  const workspaceFile = join(home, "storages", "workspace.json");
  if (!existsSync(workspaceFile)) {
    return { ok: false, moved: false, sessionId, failure: "workspace registry not found" };
  }
  let document;
  try {
    document = readJson(workspaceFile);
  } catch (error) {
    return { ok: false, moved: false, sessionId, failure: error instanceof Error ? error.message : String(error) };
  }
  if (document === null || typeof document !== "object" || document.tables?.workspaces === void 0) {
    return { ok: false, moved: false, sessionId, failure: "workspace registry is malformed" };
  }
  if (usesWorkspaceEnvironments(document)) {
    return moveSessionToWorkspaceV3(home, document, workspaceFile, sessionId, targetPath, targetWorkspaceId);
  }

  let canonicalTarget;
  try {
    canonicalTarget = canonicalDirectory(targetPath);
  } catch (error) {
    return { ok: false, moved: false, sessionId, failure: error instanceof Error ? error.message : String(error) };
  }

  const records = Object.entries(document.tables.workspaces);
  const targetEntry = records.find(([, record]) => {
    try {
      return canonicalDirectory(record.path) === canonicalTarget;
    } catch {
      return false;
    }
  });
  if (targetEntry === undefined) {
    return { ok: false, moved: false, sessionId, failure: `target workspace not found: ${canonicalTarget}` };
  }
  const oldEntry = records.find(([, record]) => Array.isArray(record.sessionIds) && record.sessionIds.includes(sessionId));
  const [oldId, oldRecord] = oldEntry ?? [];
  const [targetId, targetRecord] = targetEntry;
  if (oldId === targetId) {
    return { ok: true, moved: false, sessionId, from: oldRecord.path, to: canonicalTarget };
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupRoot = join(home, "backups", `move-session-${sessionId}-${stamp}`);
  try {
    mkdirSync(backupRoot, { recursive: true });
    cpSync(workspaceFile, join(backupRoot, "workspace.json"), { force: true });
  } catch (error) {
    return { ok: false, moved: false, sessionId, failure: `backup failed: ${error.message}` };
  }

  const index = buildSessionIndex(home);
  const targetBucket = join(home, "sessions", projectKey(canonicalTarget));
  const moved = migrateSession(home, sessionId, targetBucket, canonicalTarget, backupRoot, index);
  if (!moved) {
    return { ok: false, moved: false, sessionId, from: oldRecord?.path ?? "", to: canonicalTarget, backup: backupRoot, failure: "session storage could not be moved" };
  }

  try {
    if (oldRecord !== undefined) {
      oldRecord.sessionIds = Array.isArray(oldRecord.sessionIds)
        ? oldRecord.sessionIds.filter((id) => id !== sessionId)
        : [];
    }
    targetRecord.sessionIds = [
      ...new Set([...(Array.isArray(targetRecord.sessionIds) ? targetRecord.sessionIds : []), sessionId]),
    ];
    const now = new Date().toISOString();
    if (oldRecord !== undefined) oldRecord.updatedAt = now;
    targetRecord.updatedAt = now;
    writeJson(workspaceFile, document);
  } catch (error) {
    /* The Session already moved; put it back before reporting the failure. */
    try {
      if (oldRecord !== undefined) {
        const oldBucket = join(home, "sessions", projectKey(oldRecord.path));
        const movedBack = migrateSession(home, sessionId, oldBucket, oldRecord.path, backupRoot, index);
        if (!movedBack) console.warn("dsh-settings-plus: 移动会话回滚失败", sessionId);
      }
    } catch (rollbackError) {
      console.warn("dsh-settings-plus: 移动会话回滚异常", sessionId, rollbackError);
    }
    return { ok: false, moved: true, sessionId, from: oldRecord?.path ?? "", to: canonicalTarget, backup: backupRoot, failure: error.message };
  }

  return { ok: true, moved: true, sessionId, from: oldRecord?.path ?? "", to: canonicalTarget, backup: backupRoot };
}

/**
 * Move one Session between DSH 0.4 Workspace accounts. Membership is solely
 * the `sessionIds` account, so a move edits exactly those two arrays (plus the
 * backup): the Session log, header cwd, projection cache and the environment
 * it follows stay with the Session. A target id is authoritative; path lookup
 * remains for requests queued by older plugin versions and rejects ambiguity
 * only by choosing the first matching workspace, as the registry does.
 */
function moveSessionToWorkspaceV3(home, document, workspaceFile, sessionId, targetPath, targetWorkspaceId) {
  const records = Object.entries(document.tables.workspaces);
  let targetEntry;
  let canonicalTarget;
  if (typeof targetWorkspaceId === "string" && targetWorkspaceId !== "") {
    targetEntry = records.find(([id]) => id === targetWorkspaceId);
    if (targetEntry === undefined) {
      return { ok: false, moved: false, sessionId, failure: `target workspace not found: ${targetWorkspaceId}` };
    }
    const directory = workspaceMainDirectory(document, targetEntry[1]);
    if (typeof directory !== "string" || directory === "") {
      return { ok: false, moved: false, sessionId, failure: `target workspace has no directory: ${targetWorkspaceId}` };
    }
    try {
      canonicalTarget = canonicalDirectory(directory);
    } catch {
      canonicalTarget = directory;
    }
  } else {
    try {
      canonicalTarget = canonicalDirectory(targetPath);
    } catch (error) {
      return { ok: false, moved: false, sessionId, failure: error instanceof Error ? error.message : String(error) };
    }
    targetEntry = records.find(([, record]) => samePath(workspaceMainDirectory(document, record), canonicalTarget));
    if (targetEntry === undefined) {
      return { ok: false, moved: false, sessionId, failure: `target workspace not found: ${canonicalTarget}` };
    }
  }

  const [targetId, targetRecord] = targetEntry;
  const oldEntry = records.find(([, record]) => Array.isArray(record.sessionIds) && record.sessionIds.includes(sessionId));
  const [oldId, oldRecord] = oldEntry ?? [];
  const from = oldRecord === undefined ? "" : workspaceMainDirectory(document, oldRecord) ?? "";
  if (oldId === targetId) {
    return { ok: true, moved: false, sessionId, from, to: canonicalTarget };
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupRoot = join(home, "backups", `move-session-${sessionId}-${stamp}`);
  try {
    mkdirSync(backupRoot, { recursive: true });
    cpSync(workspaceFile, join(backupRoot, "workspace.json"), { force: true });
  } catch (error) {
    return { ok: false, moved: false, sessionId, failure: `backup failed: ${error.message}` };
  }

  const now = new Date().toISOString();
  if (oldRecord !== undefined) {
    oldRecord.sessionIds = Array.isArray(oldRecord.sessionIds)
      ? oldRecord.sessionIds.filter((id) => id !== sessionId)
      : [];
    oldRecord.updatedAt = now;
  }
  targetRecord.sessionIds = [
    ...new Set([...(Array.isArray(targetRecord.sessionIds) ? targetRecord.sessionIds : []), sessionId]),
  ];
  targetRecord.updatedAt = now;
  try {
    writeJson(workspaceFile, document);
  } catch (error) {
    return { ok: false, moved: false, sessionId, from, to: canonicalTarget, backup: backupRoot, failure: error.message };
  }
  return { ok: true, moved: true, sessionId, from, to: canonicalTarget, backup: backupRoot };
}

/**
 * Move every queued Session request once, at Host exit.
 * Invalid requests are dropped; failed requests are returned so the caller can
 * keep only those for a later retry.
 *
 * @param config - plugin config with a `moveRequests` volatile reference.
 * @param home - Harness home.
 * @returns results, each carrying the original `request`.
 */
export function applyPendingSessionMoves(config, home = harnessHome()) {
  const bySession = new Map();
  for (const raw of configList(config, "moveRequests")) {
    if (raw === null || typeof raw !== "object") continue;
    const sessionId = raw.sessionId;
    const targetPath = raw.targetPath;
    const targetWorkspaceId = raw.targetWorkspaceId;
    if (typeof sessionId !== "string" || !SESSION_ID.test(sessionId)) continue;
    if (typeof targetPath !== "string" || targetPath.trim() === "") continue;
    bySession.set(sessionId, {
      sessionId,
      targetPath,
      ...(typeof targetWorkspaceId === "string" && targetWorkspaceId !== "" ? { targetWorkspaceId } : {}),
    });
  }
  const results = [];
  for (const request of bySession.values()) {
    const result = moveSessionToWorkspace(home, request.sessionId, request.targetPath, request.targetWorkspaceId);
    results.push({ ...result, request });
  }
  return results;
}
