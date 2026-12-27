/**
 * dsh-settings-plus — Host half.
 *
 * Jobs:
 *
 * 1. Declare the settings schema the browser half edits through
 *    `ctx.configForms.get("dsh-settings-plus")`.
 * 2. Delete a Session on request (`deleteRequests`). DSH 0.4 exposes native
 *    `workspaceRegistry.deleteSession`, which also removes subagents and
 *    Workspace/archive/pin references; older Hosts fall back to deleting the
 *    Session log directories and projection caches here.
 * 3. Apply a deferred default-Workspace switch at process exit
 *    (`pendingDefaultDirectory`). DSH has no "change a Workspace's path" API.
 *    Under workspace v3 (DSH 0.4+) a Workspace owns an environment whose main
 *    directory is the switch target, so only that environment record changes;
 *    Session logs and their place in a Workspace stay put. Under legacy
 *    workspace v2 a Session belonged to the Workspace whose path equaled its
 *    recorded cwd, so the old path relocates log directories, rewrites the
 *    `cwd` in each log header, patches each projection-cache row, and rewrites
 *    the Workspace registry document. The registry is read at startup, so the
 *    work must land while nothing is running — the exit hook does exactly that,
 *    and the next launch picks it up. `switch.js` owns the storage work.
 * 4. Settle the pending row on the next launch: once the exit hook reports that
 *    it applied the directory, move `pendingDefaultDirectory` into
 *    `defaultWorkspaceDirectory` and clear it. This does not depend on the
 *    browser opening the settings page, so "restart to apply" cannot stick.
 *
 * The namespace equals this plugin's Loader entry id in the profile's
 * cordis.patch.yml, which is also "dsh-settings-plus".
 */
import z from "@deepseek-ai/schemastery";
import {
  applyPendingSessionMoves,
  applyPendingSwitch,
  deleteSessionStorage,
  harnessHome,
  patchProjectionCache,
  rewriteSessionCwd,
  SESSION_ID,
  syncAppliedSwitch,
} from "./switch.js";
import { ensureProfileState, mutateProfileState, resolveProfileDir } from "./profile-state.js";
import { isDesktopWindows, isWindowWatcherStarted, logWindowStateEvent, restoreWindowState, saveWindowState, saveWindowStateAsync, startWindowWatcher } from "./window-state.js";
import { applyInPlaceEdit } from "./edit-inplace.js";

export { applyPendingSessionMoves, applyPendingSwitch, deleteSessionStorage, patchProjectionCache, rewriteSessionCwd, syncAppliedSwitch };

/** Which keyboard gesture sends a draft. */
const DEFAULT_SEND_SHORTCUT = "enter";
/** Settings namespace equals this plugin's Loader entry id. */
const NAMESPACE = "dsh-settings-plus";

const Config = z.object({
  sendShortcut: z.union(["enter", "ctrlEnter"]).default(DEFAULT_SEND_SHORTCUT).volatile(),
  defaultWorkspaceDirectory: z.string().default("").volatile(),
  /** Directory chosen by the browser half; applied on the next Host exit. */
  pendingDefaultDirectory: z.string().default("").volatile(),
  /** Last switch failure reported by the exit hook, shown instead of "restart". */
  switchFailure: z.string().default("").volatile(),
  /** Session ids the browser half asked to delete; an append-only queue. */
  deleteRequests: z.array(z.string()).default([]).volatile(),
  /** Session moves queued by the browser half; applied on the next Host exit. */
  moveRequests: z.array(z.object({
    sessionId: z.string(),
    /** Workspace identity; disambiguates equal main directories in DSH 0.4+. */
    targetWorkspaceId: z.string().default(""),
    targetPath: z.string(),
  })).default([]).volatile(),
  /** Browser-requested in-place edit-and-resend operations. */
  editResendRequests: z.array(z.object({
    id: z.string(),
    sessionId: z.string(),
    messageId: z.string(),
    text: z.string(),
    replaceSeq: z.number().default(0),
  })).default([]).volatile(),
  /** Settled edit-resend results; the browser consumes and clears them. */
  editResendResults: z.array(z.object({
    id: z.string(),
    ok: z.boolean(),
    error: z.string(),
    turn: z.number(),
    newTurn: z.number(),
    replacementSeq: z.number().default(0),
  })).default([]).volatile(),
  /** Remember the desktop window placement across restarts. */
  rememberWindow: z.boolean().default(true).volatile(),
  /** Remember the Settings dialog size across opens and reloads. */
  rememberSettingsSize: z.boolean().default(true).volatile(),
  /** Last Settings dialog size in CSS pixels; 0 x 0 keeps the host default. */
  settingsSize: z.object({
    width: z.number().default(0),
    height: z.number().default(0),
  }).default({ width: 0, height: 0 }).volatile(),
  /** Hide the native DeepSeek API-key provider card in Settings → Models. */
  hideDeepSeekModel: z.boolean().default(false).volatile(),
});

/** Read a volatile boolean config reference. */
function configBoolean(config, field, fallback) {
  try {
    const reference = config === void 0 || config === null ? void 0 : config[field];
    if (reference !== void 0 && typeof reference.get === "function") {
      const value = reference.get();
      return typeof value === "boolean" ? value : fallback;
    }
    return typeof reference === "boolean" ? reference : fallback;
  } catch {
    return fallback;
  }
}

/** Last `{ get() }` reader for a volatile config field. */
function readList(config, field) {
  const reference = config === void 0 || config === null ? void 0 : config[field];
  if (reference === void 0 || typeof reference.get !== "function") return [];
  const value = reference.get();
  return Array.isArray(value) ? value : [];
}

/** Validate one browser edit-resend request from volatile settings. */
function isEditResendRequest(value) {
  return value !== null && typeof value === "object"
    && typeof value.id === "string" && value.id !== ""
    && typeof value.sessionId === "string" && value.sessionId !== ""
    && typeof value.messageId === "string" && value.messageId !== ""
    && typeof value.text === "string"
    && (value.replaceSeq === void 0 || typeof value.replaceSeq === "number");
}

/** Validate one settled edit-resend result read back from volatile settings. */
function isEditResendResult(value) {
  return value !== null && typeof value === "object"
    && typeof value.id === "string"
    && typeof value.ok === "boolean"
    && typeof value.error === "string"
    && typeof value.turn === "number"
    && typeof value.newTurn === "number"
    && typeof value.replacementSeq === "number";
}

/**
 * Process browser edit-resend requests through volatile config. The working
 * set runs outside any HMR transaction so writing the result is allowed.
 * @param ctx Plugin context.
 * @param config Resolved plugin config with live volatile references.
 */
function installEditResendBridge(ctx, config) {
  ctx.inject(["agents"], (host) => {
    const processed = new Set();
    let draining = false;
    let active = true;
    let scheduled = false;
    host.effect(() => () => { active = false; }, "dsh-settings-plus: edit resend lifetime");

    const outsideHmr = (operation) => {
      try {
        const hmr = ctx.get("hmr");
        if (hmr !== undefined && hmr !== null && hmr.executing !== undefined && typeof hmr.executing.exit === "function") {
          return hmr.executing.exit(operation);
        }
      } catch {
        /* fall back to the ambient context */
      }
      return operation();
    };

    const tick = async () => {
      if (!active || draining || activeSettings === undefined || typeof activeSettings.update !== "function") return;
      const pending = readList(config, "editResendRequests")
        .filter(isEditResendRequest)
        .filter(request => !processed.has(request.id));
      if (pending.length === 0) return;
      draining = true;
      try {
        for (const request of pending) {
          if (processed.has(request.id)) continue;
          processed.add(request.id);
          let result;
          try {
            const applied = await applyInPlaceEdit(host, request);
            result = {
              id: request.id,
              ok: true,
              error: "",
              turn: applied.turn,
              newTurn: applied.newTurn,
              replacementSeq: applied.replacementSeq,
            };
          } catch (error) {
            console.warn("dsh-settings-plus: 无法在原有消息上编辑并重发", error);
            result = {
              id: request.id,
              ok: false,
              error: error instanceof Error ? error.message : String(error),
              turn: 0,
              newTurn: 0,
              replacementSeq: 0,
            };
          }
          const remainingRequests = readList(config, "editResendRequests")
            .filter(isEditResendRequest)
            .filter(item => item.id !== request.id && !processed.has(item.id));
          const results = readList(config, "editResendResults")
            .filter(isEditResendResult)
            .filter(item => item.id !== result.id);
          results.push(result);
          try {
            await activeSettings.update(NAMESPACE, {
              editResendRequests: remainingRequests,
              editResendResults: results.slice(-10),
            });
          } catch (error) {
            console.warn("dsh-settings-plus: 无法写回编辑重发结果", error);
          }
        }
      } finally {
        draining = false;
      }
    };

    const run = () => {
      if (scheduled) return;
      scheduled = true;
      setImmediate(() => {
        scheduled = false;
        outsideHmr(() => {
          void tick().catch((error) => console.warn("dsh-settings-plus: 编辑重发请求处理失败", error));
        });
      });
    };

    host.on("settings/document-updated", (namespace) => {
      if (namespace === NAMESPACE) run();
    });
    setImmediate(() => {
      outsideHmr(() => {
        void tick().catch((error) => console.warn("dsh-settings-plus: 编辑重发请求处理失败", error));
      });
    });
  });
}

/** Register the exit hook exactly once per Host process. */
let exitHookInstalled = false;
/** Config of the most recently applied plugin instance; the exit hook reads this. */
let activeConfig;
/** Settings service captured for clearing queued moves after the exit hook processes them. */
let activeSettings;
/** Profile directory that owns `.dsh-settings-plus/state.json`. */
let activeProfileDir = "";

/**
 * Disable the auto-generated settings form; the browser half renders the rows.
 * @param ctx Plugin context.
 * @param config Resolved plugin config (volatile fields are live references).
 */
function apply(ctx, config) {
  activeConfig = config;
  const home = harnessHome();
  const profileDir = resolveProfileDir(ctx, home);
  activeProfileDir = profileDir;
  try {
    ensureProfileState(profileDir, home);
  } catch (error) {
    console.warn("dsh-settings-plus: 无法初始化 profile 状态文件", error);
  }
  const rememberWindow = configBoolean(config, "rememberWindow", true);
  const hideDeepSeekModel = configBoolean(config, "hideDeepSeekModel", true);
  try {
    mutateProfileState(profileDir, (state) => ({ ...state, rememberWindow, hideDeepSeekModel }));
  } catch (error) {
    console.warn("dsh-settings-plus: 无法同步窗口设置", error);
  }

  /* Windows desktop only: restore the main window's last placement before the shell shows it. */
  if (rememberWindow) restoreWindowState(profileDir);

  /*
  * The settings switches live in the plugin config; state.json is the profile
  * mirror the PowerShell watcher reads. Keep both in step while the Host runs.
  */
  let lastRememberWindow = rememberWindow;
  let lastHideDeepSeekModel = hideDeepSeekModel;
  const settingsTimer = setInterval(() => {
    const nextRemember = configBoolean(config, "rememberWindow", true);
    const nextHide = configBoolean(config, "hideDeepSeekModel", true);
    if (nextRemember === lastRememberWindow && nextHide === lastHideDeepSeekModel) return;
    const wasRemembering = lastRememberWindow;
    lastRememberWindow = nextRemember;
    lastHideDeepSeekModel = nextHide;
    try {
      mutateProfileState(profileDir, (state) => ({ ...state, rememberWindow: nextRemember, hideDeepSeekModel: nextHide }));
    } catch (error) {
      console.warn("dsh-settings-plus: 无法同步窗口设置", error);
    }
    if (nextRemember && !wasRemembering && isDesktopWindows()) {
      /*
      * The watcher restores whatever the document holds on its first tick, so
      * the current placement must be written first. Do it out of band: a
      * blocking save would freeze the Host for the cold PowerShell startup.
      */
      saveWindowStateAsync(profileDir).then((saved) => {
        if (!saved) logWindowStateEvent(profileDir, "toggle: current placement was not confirmed before the watcher started");
        try {
          startWindowWatcher(profileDir);
        } catch (error) {
          console.warn("dsh-settings-plus: 开启窗口记忆时启动 watcher 失败", error);
        }
      }, (error) => {
        console.warn("dsh-settings-plus: 开启窗口记忆时保存当前位置失败", error);
        try {
          startWindowWatcher(profileDir);
        } catch (nested) {
          console.warn("dsh-settings-plus: 开启窗口记忆时启动 watcher 失败", nested);
        }
      });
    }
  }, 1000);
  ctx.effect(() => () => clearInterval(settingsTimer), "dsh-settings-plus: window settings switch");

  ctx.inject(["settings"], (child) => {
    activeSettings = child.settings;
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber));
    child.effect(() => {
      /* Let the loader finish mounting before a settings write triggers reconciliation. */
      const timer = setTimeout(() => syncAppliedSwitch(child.settings, config, profileDir), 1000);
      return () => clearTimeout(timer);
    }, "dsh-settings-plus: applied switch state");
  });

  installEditResendBridge(ctx, config);

  ctx.effect(() => {
    const attempts = new Map();
    const completed = new Set();
    let busy = false;
    let disposed = false;
    const clearRequest = (sessionId) => {
      completed.add(sessionId);
      const remaining = readList(config, "deleteRequests")
        .filter((id) => id !== sessionId && !completed.has(id));
      let settings = activeSettings;
      if (settings === undefined || settings === null || typeof settings.update !== "function") {
        try {
          settings = ctx.get("settings");
        } catch {
          settings = undefined;
        }
      }
      if (settings === undefined || settings === null || typeof settings.update !== "function") return;
      try {
        const pending = settings.update(NAMESPACE, { deleteRequests: remaining });
        if (pending !== undefined && pending !== null && typeof pending.catch === "function") {
          pending.catch((error) => console.warn("dsh-settings-plus: 清理删除队列失败", error));
        }
      } catch (error) {
        console.warn("dsh-settings-plus: 清理删除队列失败", error);
      }
    };
    const tick = () => {
      if (busy || disposed) return;
      let registry;
      try {
        registry = ctx.get("workspaceRegistry");
      } catch {
        registry = undefined;
      }
      const nativeDelete = registry !== undefined && registry !== null && typeof registry.deleteSession === "function";
      for (const sessionId of readList(config, "deleteRequests")) {
        if (completed.has(sessionId)) {
          clearRequest(sessionId);
          continue;
        }
        if (typeof sessionId !== "string" || !SESSION_ID.test(sessionId)) continue;
        const already = attempts.get(sessionId) ?? 0;
        if (already >= 3) continue;
        attempts.set(sessionId, already + 1);
        if (nativeDelete) {
          busy = true;
          Promise.resolve(registry.deleteSession(sessionId)).then(() => {
            if (!disposed) clearRequest(sessionId);
          }, (error) => {
            if (error !== null && typeof error === "object"
              && (error.name === "WorkspaceUnknownSessionError" || error.code === "workspace/unknown-session")) {
              /* Already gone: settle the stale queue entry just like a fresh deletion. */
              if (!disposed) clearRequest(sessionId);
              return;
            }
            if (error !== null && typeof error === "object" && error.name === "WorkspaceSessionDeleteUnsupportedError") {
              try {
                deleteSessionStorage(sessionId);
                if (!disposed) clearRequest(sessionId);
                return;
              } catch (fallbackError) {
                console.warn("dsh-settings-plus: 无法删除会话存储", sessionId, fallbackError);
                return;
              }
            }
            console.warn("dsh-settings-plus: 无法删除会话存储", sessionId, error);
          }).finally(() => {
            busy = false;
          });
          break;
        }
        try {
          deleteSessionStorage(sessionId);
          clearRequest(sessionId);
        } catch (error) {
          console.warn("dsh-settings-plus: 无法删除会话存储", sessionId, error);
        }
      }
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => {
      disposed = true;
      clearInterval(timer);
    };
  }, "dsh-settings-plus: session deletion");

  if (!exitHookInstalled) {
    exitHookInstalled = true;
    process.on("exit", () => {
      /*
      * Every millisecond here keeps the desktop shell alive *and* locked: the
      * shell stops this Host before `app.quit()`, and a launch that arrives in
      * between loses the single-instance lock and disappears without a trace.
      * The per-step log lines make that budget measurable from window.log.
      */
      const exitStartedAt = Date.now();
      const profileDir = activeProfileDir !== "" ? activeProfileDir : resolveProfileDir(undefined, harnessHome());
      const step = (name, startedAt) => logWindowStateEvent(profileDir, `exit hook ${name} ${Date.now() - startedAt}ms`);
      const rememberWindow = configBoolean(activeConfig, "rememberWindow", true);
      const hideDeepSeekModel = configBoolean(activeConfig, "hideDeepSeekModel", true);
      let stepStartedAt = Date.now();
      try {
        mutateProfileState(profileDir, (state) => ({ ...state, rememberWindow, hideDeepSeekModel }));
      } catch (error) {
        console.warn("dsh-settings-plus: 退出时同步窗口设置失败", error);
      }
      step("state", stepStartedAt);
      stepStartedAt = Date.now();
      try {
        /*
        * Never block here: the desktop shell keeps its single-instance lock
        * until this Host exits, and a launch during that window is discarded in
        * silence. The watcher already saved every observed placement, so it
        * owns the last write; the synchronous helper is only a fallback for a
        * Host that never got a watcher.
        */
        if (isDesktopWindows()) {
          if (isWindowWatcherStarted()) {
            logWindowStateEvent(profileDir, "exit: placement persisted by watcher");
          } else {
            logWindowStateEvent(profileDir, "exit: no watcher, saving placement synchronously");
            saveWindowState(profileDir);
          }
        }
      } catch (error) {
        console.warn("dsh-settings-plus: 退出时保存窗口位置失败", error);
      }
      step("window", stepStartedAt);
      stepStartedAt = Date.now();
      try {
        const result = applyPendingSwitch(activeConfig, profileDir, harnessHome());
        if (result !== void 0 && (result.switched || result.moved > 0 || result.failed > 0 || result.removed > 0 || result.repaired > 0 || result.failure !== "")) {
          console.log("dsh-settings-plus: 退出时应用默认工作区切换", JSON.stringify(result));
        }
      } catch (error) {
        console.warn("dsh-settings-plus: 退出时切换默认工作区失败", error);
      }
      step("switch", stepStartedAt);
      stepStartedAt = Date.now();
      try {
        const results = applyPendingSessionMoves(activeConfig, harnessHome());
        if (results.length > 0) {
          console.log("dsh-settings-plus: 退出时移动会话", JSON.stringify(results));
          const failed = results.filter((result) => !result.ok).map((result) => result.request);
          if (activeSettings !== undefined && typeof activeSettings.update === "function") {
            const pending = activeSettings.update(NAMESPACE, { moveRequests: failed });
            if (pending !== undefined && pending !== null && typeof pending.catch === "function") {
              pending.catch((error) => console.warn("dsh-settings-plus: 清理移动队列失败", error));
            }
          }
        }
      } catch (error) {
        console.warn("dsh-settings-plus: 退出时移动会话失败", error);
      }
      step("moves", stepStartedAt);
      logWindowStateEvent(profileDir, `exit hook total ${Date.now() - exitStartedAt}ms`);
    });
  }
}

export { Config, apply };
