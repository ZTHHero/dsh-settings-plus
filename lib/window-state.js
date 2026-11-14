/**
 * Window placement persistence for the DSH desktop shell.
 *
 * A profile plugin cannot reach Electron's BrowserWindow: the Web renderer is
 * not allowed to move the top-level window (`window.moveTo`/`resizeTo` only
 * work for script-opened windows), and the Host has no BrowserWindow API.
 * The desktop shell owns the native window, so this module runs a small
 * PowerShell helper against the parent Electron process's main window:
 *
 * - synchronously at Host startup, restore the saved placement before the
 *   shell shows the window (no small-to-large flash);
 * - in a long-lived watcher, keep saving moves, resizes and maximized changes,
 *   including the last write when the Host goes away.
 *
 * Saving on Host exit is deliberately *not* synchronous. The desktop shell
 * keeps its single-instance lock until the Electron process exits, and it waits
 * for this Host before calling `app.quit()`: a `spawnSync` PowerShell there adds
 * ~2s to every quit, and a launch in that window is discarded without a trace
 * (the second instance loses the lock, and the quitting owner has no window to
 * focus). The watcher already holds the latest placement in memory, so it owns
 * the final write instead.
 *
 * The helper is Windows-only and a no-op everywhere else. All state lives in
 * the profile-owned document, mirroring dshmarket:
 *
 *     <profile>/.dsh-settings-plus/state.json
 *
 * `rememberWindow` is the editable switch; `window` holds the last bounds.
 * The watcher log is `<profile>/.dsh-settings-plus/window.log`.
 * @module dsh-settings-plus/window-state
 */
import { spawn, spawnSync } from "node:child_process";
import { appendFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { profileStateFile, profileStateLogFile, readProfileState } from "./profile-state.js";

/** PowerShell script next to this module, inside the installed package. */
const SCRIPT = fileURLToPath(new URL("./window-state.ps1", import.meta.url));
/** Per-process guard: a Host remount must not start another restore helper. */
const RESTORE_MARK = Symbol.for("dsh-settings-plus.window-restore");
/** Whether this Host process started the long-lived watcher. */
let watcherStarted = false;
/** Windows PowerShell rather than pwsh keeps this available on every Desktop install. */
const POWERSHELL = "powershell.exe";
/** Restoring synchronously must never hold Host boot for long. */
const RESTORE_TIMEOUT_MS = 5000;

/** Absolute path of the one profile-scoped JSON document. */
export function windowStateFile(profileDir) {
  return profileStateFile(profileDir);
}

/** Absolute path of the watcher log owned by the plugin. */
export function windowLogFile(profileDir) {
  return profileStateLogFile(profileDir);
}

/**
 * Whether this process is the packaged Windows desktop Host.
 * The Host is the `dsh-desktop-host/lib/index.js` child of the Electron main;
 * checking the entry avoids treating an inherited `ELECTRON_RUN_AS_NODE` in a
 * shell or test process as the desktop shell.
 */
export function isDesktopWindows() {
  const entry = typeof process.argv[1] === "string" ? process.argv[1] : "";
  return process.platform === "win32" && process.ppid > 0 && /dsh-desktop-host[\\/]lib[\\/]index\.js$/.test(entry);
}

/**
 * Whether recording/restoring is enabled. A missing or unreadable document
 * defaults to true so an accidental edit never silently disables the feature.
 */
export function remembersWindow(profileDir) {
  return readProfileState(profileDir).rememberWindow !== false;
}

function helperArguments(mode, profileDir) {
  return [
    "-NoLogo",
    "-NoProfile",
    "-NonInteractive",
    "-ExecutionPolicy",
    "Bypass",
    "-File",
    SCRIPT,
    "-Mode",
    mode,
    "-MainPid",
    String(process.ppid),
    "-StatePath",
    profileStateFile(profileDir),
  ];
}

function logWindowState(profileDir, message) {
  try {
    const file = profileStateLogFile(profileDir);
    mkdirSync(dirname(file), { recursive: true });
    appendFileSync(file, `${new Date().toISOString()} host ${message}\n`);
  } catch {
  }
}

/** Record one Host-side decision in the shared watcher log. */
export function logWindowStateEvent(profileDir, message) {
  logWindowState(profileDir, message);
}

/**
 * Whether the watcher owns placement persistence for this Host process.
 * The exit hook skips its synchronous fallback when this is true.
 */
export function isWindowWatcherStarted() {
  return watcherStarted;
}

/**
 * Start the long-lived watcher without restoring first.
 * Used when the user turns the settings switch back on during a session: the
 * caller saves the current placement first, so the watcher restores exactly
 * what is on screen and then keeps saving changes.
 */
export function startWindowWatcher(profileDir) {
  if (!isDesktopWindows() || !remembersWindow(profileDir)) return false;
  try {
    // Windows PowerShell with -File does not execute when Node spawns it with
    // `detached: true` (it exits 0 before the script runs). Keep a normal
    // child and unref it: the Host can still exit while the watcher lives on.
    const child = spawn(POWERSHELL, helperArguments("watch", profileDir), {
      stdio: "ignore",
      windowsHide: true,
    });
    child.unref();
    watcherStarted = true;
    logWindowState(profileDir, `watch spawned pid=${child.pid ?? "?"}`);
    return true;
  } catch (error) {
    logWindowState(profileDir, `watch spawn failed: ${error instanceof Error ? error.message : String(error)}`);
    console.warn("dsh-settings-plus: 无法启动窗口位置恢复", error);
    return false;
  }
}

/**
 * Restore synchronously, then start the watcher once per Host process.
 *
 * The synchronous restore is deliberate: `apply` blocks Host boot until the
 * placement is written, and the shell's own `show()` runs after Host boot, so
 * the first visible frame is already the remembered size. The watcher then
 * saves every later move/resize.
 * @returns whether a watcher was started.
 */
export function restoreWindowState(profileDir) {
  if (!isDesktopWindows()) return false;
  if (globalThis[RESTORE_MARK] === true) return false;
  globalThis[RESTORE_MARK] = true;

  if (!remembersWindow(profileDir)) {
    logWindowState(profileDir, "window memory disabled by rememberWindow=false");
    return false;
  }

  try {
    const startedAt = Date.now();
    const restored = spawnSync(POWERSHELL, helperArguments("restore", profileDir), {
      timeout: RESTORE_TIMEOUT_MS,
      windowsHide: true,
      stdio: "ignore",
    });
    const elapsed = Date.now() - startedAt;
    if (restored.error !== undefined) {
      logWindowState(profileDir, `restore sync failed after ${elapsed}ms: ${restored.error.message}`);
      console.warn("dsh-settings-plus: 窗口位置同步恢复失败", restored.error);
    } else {
      logWindowState(profileDir, `restore sync status=${restored.status ?? "?"} elapsed=${elapsed}ms`);
    }
  } catch (error) {
    logWindowState(profileDir, `restore sync threw: ${error instanceof Error ? error.message : String(error)}`);
    console.warn("dsh-settings-plus: 窗口位置同步恢复失败", error);
  }

  return startWindowWatcher(profileDir);
}

/**
 * Save the current main-window placement synchronously.
 *
 * This is a *fallback* for a Host that never got a watcher (spawn refused, or
 * the switch was turned on with no watcher yet). It blocks for the cold
 * PowerShell + C# startup, so the process exit hook must not call it while the
 * watcher runs: that delay keeps the shell's single-instance lock alive and
 * silently discards the next launch.
 * @returns whether the helper completed successfully.
 */
export function saveWindowState(profileDir) {
  if (!isDesktopWindows() || !remembersWindow(profileDir)) return false;
  try {
    const result = spawnSync(POWERSHELL, helperArguments("save", profileDir), {
      timeout: 5000,
      windowsHide: true,
      stdio: "ignore",
    });
    if (result.error !== undefined) {
      logWindowState(profileDir, `sync save failed: ${result.error.message}`);
      console.warn("dsh-settings-plus: 无法保存窗口位置", result.error);
      return false;
    }
    logWindowState(profileDir, `sync save status=${result.status ?? "?"}`);
    return result.status === 0;
  } catch (error) {
    logWindowState(profileDir, `sync save threw: ${error instanceof Error ? error.message : String(error)}`);
    console.warn("dsh-settings-plus: 无法保存窗口位置", error);
    return false;
  }
}

/**
 * Save the current main-window placement without blocking the Host.
 * Used when the switch is turned back on: the watcher restores whatever is in
 * the document, so the current placement must be written before it starts.
 * @returns whether the helper completed successfully.
 */
export function saveWindowStateAsync(profileDir) {
  if (!isDesktopWindows() || !remembersWindow(profileDir)) return Promise.resolve(false);
  return new Promise((resolve) => {
    let settled = false;
    const finish = (saved) => {
      if (settled) return;
      settled = true;
      resolve(saved);
    };
    let child;
    try {
      child = spawn(POWERSHELL, helperArguments("save", profileDir), {
        stdio: "ignore",
        windowsHide: true,
      });
    } catch (error) {
      logWindowState(profileDir, `async save spawn failed: ${error instanceof Error ? error.message : String(error)}`);
      finish(false);
      return;
    }
    child.once("error", (error) => {
      logWindowState(profileDir, `async save failed: ${error instanceof Error ? error.message : String(error)}`);
      finish(false);
    });
    child.once("exit", (code) => {
      logWindowState(profileDir, `async save status=${code ?? "?"}`);
      finish(code === 0);
    });
  });
}
