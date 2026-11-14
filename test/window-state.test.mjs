import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { ensureProfileState, readProfileState } from "../lib/profile-state.js";
import {
  isDesktopWindows,
  isWindowWatcherStarted,
  remembersWindow,
  restoreWindowState,
  saveWindowState,
  saveWindowStateAsync,
  startWindowWatcher,
  windowLogFile,
  windowStateFile,
} from "../lib/window-state.js";

test("window placement is inert outside the packaged Windows desktop Host", async () => {
  assert.equal(isDesktopWindows(), false);
  assert.equal(restoreWindowState("C:/profile"), false);
  assert.equal(saveWindowState("C:/profile"), false);
  assert.equal(saveWindowStateAsync("C:/profile") instanceof Promise, true);
  assert.equal(await saveWindowStateAsync("C:/profile"), false);
});

test("the watcher owns persistence only after it actually started", () => {
  assert.equal(isWindowWatcherStarted(), false);
  assert.equal(startWindowWatcher("C:/profile"), false);
  assert.equal(isWindowWatcherStarted(), false);
});

test("window placement lives in the one profile document", () => {
  assert.equal(windowStateFile("C:/profile"), join("C:/profile", ".dsh-settings-plus", "state.json"));
  assert.equal(windowLogFile("C:/profile"), join("C:/profile", ".dsh-settings-plus", "window.log"));
});

test("rememberWindow defaults to true and can be switched off", () => {
  const home = mkdtempSync(join(tmpdir(), "dsh-window-config-"));
  const profile = join(home, "profile");
  try {
    assert.equal(remembersWindow(profile), true);
    mkdirSync(join(profile, ".dsh-settings-plus"), { recursive: true });
    writeFileSync(join(profile, ".dsh-settings-plus", "state.json"), '{ "rememberWindow": false }\n', "utf8");
    assert.equal(remembersWindow(profile), false);
    writeFileSync(join(profile, ".dsh-settings-plus", "state.json"), '{ "rememberWindow": true }\n', "utf8");
    assert.equal(remembersWindow(profile), true);
    writeFileSync(join(profile, ".dsh-settings-plus", "state.json"), "not json", "utf8");
    assert.equal(remembersWindow(profile), true);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("legacy storages documents migrate into the profile document and disappear", () => {
  const home = mkdtempSync(join(tmpdir(), "dsh-window-migrate-"));
  const profile = join(home, "profile");
  try {
    const storages = join(home, "storages");
    mkdirSync(storages, { recursive: true });
    writeFileSync(join(storages, "dsh-settings-plus-state.json"), JSON.stringify({
      repairVersion: 2,
      updatedAt: "2026-11-10T11:51:04.701Z",
      appliedPending: "E:\\old",
      appliedDirectory: "E:\\old",
      failure: "",
      failedPending: "",
    }), "utf8");
    writeFileSync(join(storages, "dsh-settings-plus-window.json"), JSON.stringify({
      left: 160,
      top: 73,
      width: 1509,
      height: 974,
      maximized: false,
    }), "utf8");
    writeFileSync(join(storages, "dsh-settings-plus-window-config.json"), '{ "rememberWindow": false }\n', "utf8");

    ensureProfileState(profile, home);
    const state = readProfileState(profile);
    assert.equal(state.appliedDirectory, "E:\\old");
    assert.equal(state.repairVersion, 2);
    assert.equal(state.rememberWindow, false);
    assert.deepEqual(state.window, { left: 160, top: 73, width: 1509, height: 974, maximized: false });

    assert.equal(existsSync(join(storages, "dsh-settings-plus-state.json")), false);
    assert.equal(existsSync(join(storages, "dsh-settings-plus-window.json")), false);
    assert.equal(existsSync(join(storages, "dsh-settings-plus-window-config.json")), false);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});
