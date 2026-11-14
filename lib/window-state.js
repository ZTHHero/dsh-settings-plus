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
 * - in a long-lived watcher, keep saving moves, resizes and maximized changes;
 * - at Host exit, save the current placement as a fallback.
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
    const restored = spawnSync(POWERSHELL, helperArguments("restore", profileDir), {
      timeout: RESTORE_TIMEOUT_MS,
      windowsHide: true,
      stdio: "ignore",
    });
    if (restored.error !== undefined) {
      logWindowState(profileDir, `restore sync failed: ${restored.error.message}`);
      console.warn("dsh-settings-plus: 窗口位置同步恢复失败", restored.error);
    } else {
      logWindowState(profileDir, `restore sync status=${restored.status ?? "?"}`);
    }
  } catch (error) {
    logWindowState(profileDir, `restore sync threw: ${error instanceof Error ? error.message : String(error)}`);
    console.warn("dsh-settings-plus: 窗口位置同步恢复失败", error);
  }

  return startWindowWatcher(profileDir);
}

/**
 * Save the current main-window placement synchronously.
 * Called from the process exit hook; the shell stops the Host before closing
 * its window, so the window still exists here on a normal quit.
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
      logWindowState(profileDir, `exit save failed: ${result.error.message}`);
      console.warn("dsh-settings-plus: 无法保存窗口位置", result.error);
      return false;
    }
    logWindowState(profileDir, `exit save status=${result.status ?? "?"}`);
    return result.status === 0;
  } catch (error) {
    logWindowState(profileDir, `exit save threw: ${error instanceof Error ? error.message : String(error)}`);
    console.warn("dsh-settings-plus: 无法保存窗口位置", error);
    return false;
  }
}
