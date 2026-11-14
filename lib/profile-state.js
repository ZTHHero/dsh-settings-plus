/**
 * Profile-scoped state for dsh-settings-plus.
 *
 * The plugin keeps one JSON document, mirroring dshmarket's
 * `<profile>/.dsh-market/state.json` layout:
 *
 *     <profile>/.dsh-settings-plus/state.json
 *
 * The document carries the switch bookkeeping at top level, the editable
 * `rememberWindow` switch, and the last window bounds under `window`:
 *
 *     {
 *       "repairVersion": 2,
 *       "appliedDirectory": "E:\\...",
 *       "rememberWindow": true,
 *       "window": { "left": 160, "top": 73, "width": 1509, "height": 974, "maximized": false }
 *     }
 *
 * Older versions wrote three separate documents under `~/.dsh/storages/`;
 * `ensureProfileState` imports them once and removes the legacy files.
 * @module dsh-settings-plus/profile-state
 */
import { existsSync, copyFileSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { isAbsolute, dirname, join } from "node:path";

const SLEEP_ARRAY = new Int32Array(new SharedArrayBuffer(4));
const LOCK_STALE_MS = 10_000;

function sleep(milliseconds) {
  Atomics.wait(SLEEP_ARRAY, 0, 0, milliseconds);
}

/** Directory the plugin owns inside the profile, like dshmarket's `.dsh-market`. */
export function profileStateDirectory(profileDir) {
  return join(profileDir, ".dsh-settings-plus");
}

/** The one JSON document the plugin owns. */
export function profileStateFile(profileDir) {
  return join(profileStateDirectory(profileDir), "state.json");
}

/** Human-readable watcher log next to the state document. */
export function profileStateLogFile(profileDir) {
  return join(profileStateDirectory(profileDir), "window.log");
}

function readJsonFile(file) {
  try {
    if (!existsSync(file)) return null;
    const text = readFileSync(file, "utf8").replace(/^\uFEFF/, "");
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** Read the unified document, returning `{}` when it is absent or unreadable. */
export function readProfileState(profileDir) {
  const value = readJsonFile(profileStateFile(profileDir));
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function writeJsonFile(file, value) {
  mkdirSync(dirname(file), { recursive: true });
  const temporary = `${file}.tmp-${process.pid}-${Date.now()}`;
  writeFileSync(temporary, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  renameSync(temporary, file);
}

function acquireStateLock(profileDir) {
  const file = profileStateFile(profileDir);
  mkdirSync(dirname(file), { recursive: true });
  const lock = `${file}.lock`;
  for (let attempt = 0; attempt < 200; attempt += 1) {
    try {
      mkdirSync(lock);
      return true;
    } catch (error) {
      if (error?.code !== "EEXIST") throw error;
      try {
        if (Date.now() - statSync(lock).mtimeMs > LOCK_STALE_MS) {
          rmSync(lock, { recursive: true, force: true });
          continue;
        }
      } catch {
      }
      sleep(50);
    }
  }
  return false;
}

function releaseStateLock(profileDir) {
  try {
    rmSync(`${profileStateFile(profileDir)}.lock`, { recursive: true, force: true });
  } catch {
  }
}

/**
 * Read-modify-write the one document under a cross-process lock shared with
 * the PowerShell window watcher (`state.json.lock` directory).
 */
export function mutateProfileState(profileDir, mutate) {
  if (!acquireStateLock(profileDir)) throw new Error("dsh-settings-plus: state lock timeout");
  try {
    const current = readProfileState(profileDir);
    const next = mutate(current);
    writeJsonFile(profileStateFile(profileDir), next);
    return next;
  } finally {
    releaseStateLock(profileDir);
  }
}

/** Replace the unified document. Prefer `mutateProfileState` for merges. */
export function writeProfileState(profileDir, value) {
  mutateProfileState(profileDir, () => value);
}

const SWITCH_FIELDS = ["repairVersion", "updatedAt", "appliedPending", "appliedDirectory", "failure", "failedPending"];

function validBounds(value) {
  return value !== null
    && typeof value === "object"
    && Number.isInteger(value.left)
    && Number.isInteger(value.top)
    && Number.isInteger(value.width)
    && Number.isInteger(value.height)
    && value.width >= 520
    && value.height >= 600;
}

function removeIfPresent(file) {
  try {
    rmSync(file, { recursive: false, force: true });
  } catch {
  }
}

/**
 * Create/merge the unified document and import the three legacy documents:
 *
 * - `~/.dsh/storages/dsh-settings-plus-state.json` (switch bookkeeping)
 * - `~/.dsh/storages/dsh-settings-plus-window.json` (bounds)
 * - `~/.dsh/storages/dsh-settings-plus-window-config.json` (`rememberWindow`)
 *
 * The old files are removed only after the unified write succeeded.
 * @returns the merged state.
 */
export function ensureProfileState(profileDir, home) {
  const legacyDirectory = join(home, "storages");
  const legacyState = readJsonFile(join(legacyDirectory, "dsh-settings-plus-state.json"));
  const legacyWindow = readJsonFile(join(legacyDirectory, "dsh-settings-plus-window.json"));
  const legacyConfig = readJsonFile(join(legacyDirectory, "dsh-settings-plus-window-config.json"));
  const legacyLog = join(legacyDirectory, "dsh-settings-plus-window.json.log");

  const state = mutateProfileState(profileDir, (current) => {
    const next = { ...current };
    if (legacyState !== null && typeof legacyState === "object") {
      for (const field of SWITCH_FIELDS) {
        if (next[field] === undefined && legacyState[field] !== undefined) next[field] = legacyState[field];
      }
    }
    if (next.rememberWindow === undefined) {
      next.rememberWindow = legacyConfig !== null && typeof legacyConfig.rememberWindow === "boolean"
        ? legacyConfig.rememberWindow
        : true;
    }
    if (next.window === undefined && validBounds(legacyWindow)) {
      next.window = {
        left: legacyWindow.left,
        top: legacyWindow.top,
        width: legacyWindow.width,
        height: legacyWindow.height,
        maximized: legacyWindow.maximized === true,
      };
    }
    return next;
  });

  // Migrate the old watcher log first; it is diagnostics, not configuration.
  const targetLog = profileStateLogFile(profileDir);
  if (existsSync(legacyLog)) {
    try {
      if (!existsSync(targetLog)) {
        mkdirSync(dirname(targetLog), { recursive: true });
        copyFileSync(legacyLog, targetLog);
      }
    } catch {
    }
  }

  removeIfPresent(join(legacyDirectory, "dsh-settings-plus-state.json"));
  removeIfPresent(join(legacyDirectory, "dsh-settings-plus-window.json"));
  removeIfPresent(join(legacyDirectory, "dsh-settings-plus-window-config.json"));
  removeIfPresent(legacyLog);
  return state;
}

/**
 * Resolve the profile directory the Host booted.
 *
 * dshmarket reads the launcher-owned `profileContext` service for the same
 * purpose. The desktop Host also passes the profile directory as argv[3]; the
 * final fallback keeps the official `desktop` profile usable on older hosts.
 */
export function resolveProfileDir(ctx, home) {
  try {
    const directory = ctx?.get?.("profileContext")?.dir;
    if (typeof directory === "string" && isAbsolute(directory)) return directory;
  } catch {
  }
  const argument = process.argv[3];
  if (typeof argument === "string" && isAbsolute(argument) && existsSync(join(argument, "package.json"))) {
    return argument;
  }
  return join(home, "profiles", "desktop");
}
