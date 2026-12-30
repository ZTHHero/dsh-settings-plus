window.__ModuleLoader__.load({
	id: "dsh-settings-plus",
	factory: (require) => {
		var module = { exports: {} };

		var __create = Object.create;
		var __defProp = Object.defineProperty;
		var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
		var __getOwnPropNames = Object.getOwnPropertyNames;
		var __getProtoOf = Object.getPrototypeOf;
		var __hasOwnProp = Object.prototype.hasOwnProperty;
		var __export = (target, all) => {
		  for (var name in all)
		    __defProp(target, name, { get: all[name], enumerable: true });
		};
		var __copyProps = (to, from, except, desc) => {
		  if (from && typeof from === "object" || typeof from === "function") {
		    for (let key of __getOwnPropNames(from))
		      if (!__hasOwnProp.call(to, key) && key !== except)
		        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
		  }
		  return to;
		};
		var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
		  // If the importer is in node compatibility mode or this is not an ESM
		  // file that has been converted to a CommonJS file using a Babel-
		  // compatible transform (i.e. "__esModule" has not been set), then set
		  // "default" to the CommonJS "module.exports" for node compatibility.
		  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
		  mod
		));
		var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

		// src/client/index.js
		var index_exports = {};
		__export(index_exports, {
		  apply: () => apply,
		  inject: () => inject
		});
		module.exports = __toCommonJS(index_exports);

		// src/client/core.js
		var import_react = __toESM(require("react"), 1);
		var ReactDOM = null;
		try {
		  ReactDOM = require("react-dom");
		} catch (_error) {
		  ReactDOM = null;
		}
		var h = import_react.default.createElement;
		var NAMESPACE = "dsh-settings-plus";
		var PLUGIN_VERSION = "1.4.2";
		var inject = ["slots", "configForms", "uiWorkspace", "sessions", "contextMenus", "conversation"];
		var isMac = /mac/i.test(String(navigator.platform || navigator.userAgent || ""));
		var isChinese = () => String(navigator.language || "").toLowerCase().indexOf("zh") === 0;
		var TEXT = {
		  zh: {
		    sendTitle: "\u53D1\u9001\u5FEB\u6377\u952E",
		    sendDesc: "\u9009\u62E9\u53D1\u9001\u6D88\u606F\u7684\u6309\u952E\uFF1B\u53E6\u4E00\u4E2A\u6309\u952E\u7528\u4E8E\u6362\u884C",
		    sendEnter: "Enter \u53D1\u9001",
		    sendEnterDesc: "Shift+Enter \u6362\u884C",
		    sendCtrl: "Ctrl/Cmd+Enter \u53D1\u9001",
		    sendCtrlDesc: "Enter \u6362\u884C",
		    wsTitle: "\u9ED8\u8BA4\u5DE5\u4F5C\u533A\u76EE\u5F55",
		    wsUnset: "\u672A\u8BBE\u7F6E\uFF08\u5F53\u524D\u4F7F\u7528\u9996\u6B21\u81EA\u52A8\u521B\u5EFA\u7684\u5DE5\u4F5C\u533A\uFF09",
		    wsChoose: "\u9009\u62E9\u6587\u4EF6\u5939\u2026",
		    wsOpen: "\u6253\u5F00",
		    wsFailed: "\u65E0\u6CD5\u4F7F\u7528\u8BE5\u76EE\u5F55\uFF1A",
		    wsPrevious: "\u9ED8\u8BA4\u5DE5\u4F5C\u533A\uFF08\u65E7\u4F4D\u7F6E\uFF09",
		    wsUnavailable: "\u5DE5\u4F5C\u533A\u670D\u52A1\u6682\u4E0D\u53EF\u7528",
		    wsRenameFailed: "\u65E0\u6CD5\u91CD\u547D\u540D\u5DE5\u4F5C\u533A",
		    wsMigrating: "\u65E7\u9ED8\u8BA4\u5DE5\u4F5C\u533A\u8FD8\u6709 {count} \u4E2A\u4F1A\u8BDD\uFF1B\u4E0B\u6B21\u9000\u51FA\u5E94\u7528\u65F6\u4F1A\u518D\u5C1D\u8BD5\u8FC1\u79FB\u3002",
		    wsSwitchFailed: "\u4E0A\u6B21\u5207\u6362\u6CA1\u6709\u5B8C\u6210\uFF1A{reason}",
		    wsOpenMissing: "\u627E\u4E0D\u5230\u8BE5\u5DE5\u4F5C\u533A\uFF0C\u4E5F\u65E0\u6CD5\u91CD\u65B0\u767B\u8BB0\uFF1A{path}",
		    wsDialogTitle: "\u66F4\u6539\u9ED8\u8BA4\u5DE5\u4F5C\u533A",
		    wsDialogBody: "\u65B0\u7684\u9ED8\u8BA4\u5DE5\u4F5C\u533A\u76EE\u5F55\uFF1A\n{path}\n\n\u786E\u5B9A\u540E\u9700\u91CD\u542F\u5E94\u7528\u624D\u4F1A\u751F\u6548\uFF1A\u9000\u51FA\u65F6\u4F1A\u66F4\u65B0\u9ED8\u8BA4\u5DE5\u4F5C\u533A\u76EE\u5F55\u3002\u53D6\u6D88\u5219\u4FDD\u6301\u539F\u6765\u7684\u76EE\u5F55\u3002",
		    wsDialogConfirm: "\u786E\u5B9A",
		    wsDialogCancel: "\u53D6\u6D88",
		    wsAlreadyDefault: "\u8FD9\u5DF2\u7ECF\u662F\u5F53\u524D\u7684\u9ED8\u8BA4\u5DE5\u4F5C\u533A\u76EE\u5F55\uFF1A{path}",
		    wsPending: "\u5DF2\u8BB0\u5F55\uFF1A{path} \xB7 \u91CD\u542F\u5E94\u7528\u540E\u751F\u6548",
		    cleanupTitle: "\u672A\u5206\u7EC4\u4F1A\u8BDD",
		    cleanupDesc: "\u6709 {count} \u4E2A\u4F1A\u8BDD\u4E0D\u5C5E\u4E8E\u4EFB\u4F55\u5DE5\u4F5C\u533A\uFF08\u5220\u9664\u5DE5\u4F5C\u533A\u540E\u5B83\u4EEC\u4F1A\u7559\u5728\u8FD9\u91CC\uFF09\u3002\u5F52\u6863\u540E\u4FA7\u8FB9\u680F\u4E0D\u518D\u51FA\u73B0\u300C\u672A\u5206\u7EC4\u300D\uFF0C\u4F1A\u8BDD\u4ECD\u53EF\u5728\u300C\u5DF2\u5F52\u6863\u300D\u4E2D\u627E\u56DE\u3002",
		    cleanupAction: "\u5168\u90E8\u5F52\u6863",
		    cleanupBusy: "\u6B63\u5728\u5F52\u6863\u2026",
		    cleanupFailed: "\u5F52\u6863\u5931\u8D25\uFF1A",
		    deleteItem: "\u5220\u9664\u4F1A\u8BDD",
		    deleteConfirm: "\u6C38\u4E45\u5220\u9664\u4F1A\u8BDD\u300C{name}\u300D\uFF1F\n\n\u4F1A\u8BDD\u8BB0\u5F55\u4E0E\u65E5\u5FD7\u4F1A\u4ECE\u78C1\u76D8\u5220\u9664\uFF0C\u5E94\u7528\u5185\u65E0\u6CD5\u6062\u590D\uFF08\u300C\u5F52\u6863\u300D\u53EA\u662F\u9690\u85CF\uFF0C\u53EF\u4ECE\u300C\u5DF2\u5F52\u6863\u300D\u627E\u56DE\uFF09\u3002",
		    deleteFailed: "\u5220\u9664\u5931\u8D25\uFF1A",
		    deleteUnavailable: "\u65E0\u6CD5\u5220\u9664\u6B63\u5728\u6253\u5F00\u6216\u8FD0\u884C\u4E2D\u7684\u4F1A\u8BDD",
		    deleteDone: "\u5DF2\u52A0\u5165\u5220\u9664\u961F\u5217",
		    moveItem: "\u79FB\u52A8\u5230\u5DE5\u4F5C\u533A",
		    moveQueued: "\u5DF2\u5B89\u6392\u79FB\u52A8\u5230\u300C{name}\u300D\uFF1A\u9000\u51FA DSH \u65F6\u6267\u884C\uFF0C\u91CD\u542F\u540E\u751F\u6548",
		    pluginGroupTitle: "\u8BBE\u7F6E\u589E\u5F3A",
		    groupInteraction: "\u4EA4\u4E92\u4E0E\u5DE5\u4F5C\u533A",
		    groupWindow: "\u7A97\u53E3\u4E0E\u663E\u793A",
		    defaultWorkspaceName: "\u9ED8\u8BA4\u5DE5\u4F5C\u533A",
		    rememberWindowTitle: "\u8BB0\u4F4F\u7A97\u53E3\u4F4D\u7F6E\u548C\u5927\u5C0F",
		    rememberWindowDesc: "\u9000\u51FA\u65F6\u8BB0\u5F55\u5F53\u524D\u7A97\u53E3\u7684\u4F4D\u7F6E\u548C\u5927\u5C0F\uFF0C\u4E0B\u6B21\u542F\u52A8\u76F4\u63A5\u6309\u4E0A\u6B21\u7684\u4F4D\u7F6E\u548C\u5927\u5C0F\u6253\u5F00\u3002\u5173\u95ED\u540E\u4E0D\u518D\u8BB0\u5F55\u6216\u6062\u590D\u3002",
		    rememberSettingsSizeTitle: "\u8BB0\u5F55\u8BBE\u7F6E\u9875\u5927\u5C0F",
		    rememberSettingsSizeDesc: "\u62D6\u52A8\u8BBE\u7F6E\u9875\u53F3\u4E0B\u89D2\u53EF\u8C03\u6574\u5927\u5C0F\u3002\u5F00\u542F\u540E\u4E0B\u6B21\u6253\u5F00\u8BBE\u7F6E\u4F1A\u6062\u590D\u4E0A\u6B21\u7684\u5927\u5C0F\uFF1B\u5173\u95ED\u540E\u4E0D\u518D\u8BB0\u5F55\u6216\u6062\u590D\uFF0C\u5F53\u524D\u8BBE\u7F6E\u9875\u4ECD\u53EF\u62D6\u52A8\u8C03\u6574\u3002",
		    settingsResizeHandle: "\u8C03\u6574\u8BBE\u7F6E\u9875\u5927\u5C0F",
		    settingsResizeHint: "\u62D6\u52A8\u4EE5\u8C03\u6574\u8BBE\u7F6E\u9875\u5927\u5C0F\uFF1B\u65B9\u5411\u952E\u5FAE\u8C03\uFF0C\u6309\u4F4F Shift \u52A0\u901F",
		    hideDeepSeekTitle: "\u9690\u85CF\u8BBE\u7F6E\u4E2D\u7684 DeepSeek \u9009\u9879",
		    hideDeepSeekDesc: "\u5728 \u8BBE\u7F6E \u2192 \u6A21\u578B \u4E2D\u9690\u85CF\u540D\u4E3A\u300CDeepSeek\u300D\u7684\u63D0\u4F9B\u65B9\u5361\u7247\uFF0C\u53EA\u4FDD\u7559\u300CDeepSeek\u8D26\u53F7\u300D\u3002",
		    editResend: "\u7F16\u8F91",
		    editResendSave: "\u91CD\u53D1",
		    editResendClose: "\u5173\u95ED",
		    editResendBusy: "\u6B63\u5728\u91CD\u53D1\u2026",
		    editResendEditLabel: "\u7F16\u8F91\u6D88\u606F",
		    editResendAddReference: "\u6DFB\u52A0\u5F15\u7528",
		    editResendReferences: "\u5F15\u7528\u6587\u4EF6\u3001\u5BF9\u8BDD\u6216\u63D2\u4EF6",
		    editResendRefFiles: "\u6587\u4EF6\u4E0E\u6587\u4EF6\u5939",
		    editResendRefSessions: "\u5BF9\u8BDD",
		    editResendRefSubagents: "\u5B50\u667A\u80FD\u4F53",
		    editResendRefPlugins: "\u63D2\u4EF6",
		    editResendRefSearching: "\u6B63\u5728\u641C\u7D22\u5F15\u7528\u2026",
		    editResendRefEmpty: "\u6CA1\u6709\u5339\u914D\u7684\u5F15\u7528",
		    editResendFailed: "\u5728\u539F\u6709\u6D88\u606F\u4E0A\u7F16\u8F91\u5E76\u91CD\u53D1\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5"
		  },
		  en: {
		    sendTitle: "Send shortcut",
		    sendDesc: "Choose the key that sends a message; the other one inserts a line break",
		    sendEnter: "Enter sends",
		    sendEnterDesc: "Shift+Enter breaks the line",
		    sendCtrl: "Ctrl/Cmd+Enter sends",
		    sendCtrlDesc: "Enter breaks the line",
		    wsTitle: "Default workspace directory",
		    wsUnset: "Not set (using the Workspace created on first use)",
		    wsChoose: "Choose folder\u2026",
		    wsOpen: "Open",
		    wsFailed: "Cannot use that directory: ",
		    wsPrevious: "Default workspace (previous location)",
		    wsUnavailable: "Workspace service is unavailable",
		    wsRenameFailed: "Could not rename the workspace",
		    wsMigrating: "{count} sessions still sit in the previous default workspace; the next exit retries the move.",
		    wsSwitchFailed: "The last switch did not complete: {reason}",
		    wsOpenMissing: "The workspace is missing and could not be registered again: {path}",
		    wsDialogTitle: "Change default workspace",
		    wsDialogBody: "New default workspace directory:\n{path}\n\nTakes effect after a restart: the default workspace directory is updated when DSH exits. Cancel keeps the current directory.",
		    wsDialogConfirm: "Confirm",
		    wsDialogCancel: "Cancel",
		    wsAlreadyDefault: "This already is the current default workspace directory: {path}",
		    wsPending: "Recorded: {path} \xB7 applies after a restart",
		    cleanupTitle: "Ungrouped sessions",
		    cleanupDesc: "{count} sessions belong to no workspace (a removed workspace leaves them here). Archiving hides the Ungrouped group; the sessions stay recoverable under Archived.",
		    cleanupAction: "Archive all",
		    cleanupBusy: "Archiving\u2026",
		    cleanupFailed: "Archive failed: ",
		    deleteItem: "Delete session",
		    deleteConfirm: 'Permanently delete "{name}"?\n\nThe session log is removed from disk and cannot be restored in the app (Archive only hides it, and Archived can be reopened).',
		    deleteFailed: "Delete failed: ",
		    deleteUnavailable: "Cannot delete a session that is open or running",
		    deleteDone: "Queued for deletion",
		    moveItem: "Move to workspace",
		    moveQueued: 'Queued: move to "{name}" when DSH exits; restart to apply',
		    pluginGroupTitle: "Settings Enhanced",
		    groupInteraction: "Interaction and workspaces",
		    groupWindow: "Window and display",
		    defaultWorkspaceName: "Default workspace",
		    rememberWindowTitle: "Remember window position and size",
		    rememberWindowDesc: "Record the window position and size on exit, then restore them on the next start. Turning this off stops both recording and restoring.",
		    rememberSettingsSizeTitle: "Remember settings page size",
		    rememberSettingsSizeDesc: "Drag the bottom-right corner of Settings to resize it. When enabled, the last size is restored the next time Settings opens; when disabled, resizing still works for the current page but its size is not saved or restored.",
		    settingsResizeHandle: "Resize settings page",
		    settingsResizeHint: "Drag to resize Settings; use the arrow keys to fine-tune, hold Shift for larger steps",
		    hideDeepSeekTitle: "Hide the DeepSeek option in Settings",
		    hideDeepSeekDesc: 'Hide the provider card named "DeepSeek" under Settings \u2192 Models, keeping the DeepSeek account card.',
		    editResend: "Edit",
		    editResendSave: "Resend",
		    editResendClose: "Close",
		    editResendBusy: "Resending\u2026",
		    editResendEditLabel: "Edit message",
		    editResendAddReference: "Add reference",
		    editResendReferences: "Reference files, conversations, or plugins",
		    editResendRefFiles: "Files & folders",
		    editResendRefSessions: "Conversations",
		    editResendRefSubagents: "Subagents",
		    editResendRefPlugins: "Plugins",
		    editResendRefSearching: "Searching references\u2026",
		    editResendRefEmpty: "No matching references",
		    editResendFailed: "Couldn't edit and resend this message. Please try again."
		  }
		};
		var t = (key) => (isChinese() ? TEXT.zh : TEXT.en)[key];
		var ctxRef = null;
		var scope = null;
		var state = { sendShortcut: "enter", defaultWorkspaceDirectory: "", pendingDefaultDirectory: "", switchFailure: "", deleteRequests: [], moveRequests: [], editResendRequests: [], editResendResults: [], rememberWindow: true, rememberSettingsSize: true, settingsSize: null, hideDeepSeekModel: false };
		var getContext = () => ctxRef;
		var setContext = (context) => {
		  ctxRef = context === void 0 ? null : context;
		};
		var getSettingsScope = () => scope;
		var setSettingsScope = (nextScope) => {
		  scope = nextScope === void 0 ? null : nextScope;
		};
		var settleEditResults = () => {
		};
		var setEditResendResultSettler = (settler) => {
		  settleEditResults = typeof settler === "function" ? settler : () => {
		  };
		};
		var listeners = /* @__PURE__ */ new Set();
		var subscribe = (fn) => {
		  listeners.add(fn);
		  return () => listeners.delete(fn);
		};
		var emit = () => {
		  for (const fn of listeners) {
		    try {
		      fn();
		    } catch (_error) {
		    }
		  }
		};
		var refresh = () => {
		  try {
		    const value = scope && scope.getSnapshot ? scope.getSnapshot().value : void 0;
		    if (value === void 0 || value === null || typeof value !== "object") return;
		    const next = value.sendShortcut === "ctrlEnter" ? "ctrlEnter" : "enter";
		    const directory = typeof value.defaultWorkspaceDirectory === "string" ? value.defaultWorkspaceDirectory : "";
		    const pending = typeof value.pendingDefaultDirectory === "string" ? value.pendingDefaultDirectory : "";
		    const failure = typeof value.switchFailure === "string" ? value.switchFailure : "";
		    const queued = Array.isArray(value.deleteRequests) ? value.deleteRequests.filter((id) => typeof id === "string") : [];
		    const moves = Array.isArray(value.moveRequests) ? value.moveRequests.filter((move) => move !== null && typeof move === "object" && typeof move.sessionId === "string" && typeof move.targetPath === "string") : [];
		    const remember = value.rememberWindow !== false;
		    const rememberSettingsSize = value.rememberSettingsSize !== false;
		    const settingsSize = normalizeSettingsSize(value.settingsSize);
		    const hideDeepSeek = value.hideDeepSeekModel === true;
		    const editRequests = Array.isArray(value.editResendRequests) ? value.editResendRequests.filter((request) => request !== null && typeof request === "object" && typeof request.id === "string" && typeof request.sessionId === "string" && typeof request.messageId === "string" && typeof request.text === "string") : [];
		    const editResults = Array.isArray(value.editResendResults) ? value.editResendResults.filter((result) => result !== null && typeof result === "object" && typeof result.id === "string" && typeof result.ok === "boolean" && typeof result.error === "string" && typeof result.turn === "number" && typeof result.newTurn === "number" && typeof result.replacementSeq === "number") : [];
		    const movesKey = JSON.stringify(moves);
		    const settingsSizeKey = settingsSize === null ? "" : `${settingsSize.width}x${settingsSize.height}`;
		    const currentSettingsSizeKey = state.settingsSize === null ? "" : `${state.settingsSize.width}x${state.settingsSize.height}`;
		    const editKey = JSON.stringify([editRequests, editResults]);
		    const currentEditKey = JSON.stringify([state.editResendRequests, state.editResendResults]);
		    if (next !== state.sendShortcut || directory !== state.defaultWorkspaceDirectory || pending !== state.pendingDefaultDirectory || failure !== state.switchFailure || queued.join("\0") !== state.deleteRequests.join("\0") || movesKey !== JSON.stringify(state.moveRequests) || editKey !== currentEditKey || remember !== state.rememberWindow || rememberSettingsSize !== state.rememberSettingsSize || settingsSizeKey !== currentSettingsSizeKey || hideDeepSeek !== state.hideDeepSeekModel) {
		      state.sendShortcut = next;
		      state.defaultWorkspaceDirectory = directory;
		      state.pendingDefaultDirectory = pending;
		      state.switchFailure = failure;
		      state.deleteRequests = queued;
		      state.moveRequests = moves;
		      state.editResendRequests = editRequests;
		      state.editResendResults = editResults;
		      state.rememberWindow = remember;
		      state.rememberSettingsSize = rememberSettingsSize;
		      state.settingsSize = settingsSize;
		      state.hideDeepSeekModel = hideDeepSeek;
		      emit();
		    }
		    settleEditResults(editResults);
		  } catch (_error) {
		  }
		};
		var setField = (field, value) => {
		  try {
		    if (scope && typeof scope.set === "function") {
		      scope.set(field, value);
		      refresh();
		      return true;
		    }
		  } catch (error) {
		    console.warn("dsh-settings-plus: settings write failed", error);
		  }
		  refresh();
		  return false;
		};
		function normalizeSettingsSize(value) {
		  if (value === null || typeof value !== "object") return null;
		  const width = Number(value.width);
		  const height = Number(value.height);
		  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return null;
		  return { width: Math.round(width), height: Math.round(height) };
		}
		var useExternal = () => {
		  const [, force] = import_react.default.useReducer((value) => value + 1, 0);
		  import_react.default.useEffect(() => subscribe(force), []);
		  return state;
		};
		var primitives = () => {
		  try {
		    return typeof require === "function" ? require("@deepseek-ai/dsh-client-ui-primitives") : void 0;
		  } catch (_error) {
		    return void 0;
		  }
		};

		// src/client/services.js
		var resolveRemoteNamespace = (namespace) => {
		  if (getContext() === null || getContext() === void 0) return void 0;
		  try {
		    const service = typeof getContext().get === "function" ? getContext().get("remote:" + namespace) : void 0;
		    if (service !== void 0 && service !== null) return service;
		  } catch (_error) {
		  }
		  try {
		    const remote = getContext().remote;
		    const service = remote !== void 0 && remote !== null ? remote[namespace] : void 0;
		    return service !== void 0 && service !== null ? service : void 0;
		  } catch (_error) {
		    return void 0;
		  }
		};
		var workspaceService = () => {
		  try {
		    return getContext() ? getContext().get("uiWorkspace") : void 0;
		  } catch (_error) {
		    return void 0;
		  }
		};
		var workspaceCollectionService = () => {
		  try {
		    const service = getContext() ? getContext().get("workspaces") : void 0;
		    if (service !== void 0 && service !== null && service.list !== void 0) return service;
		  } catch (_error) {
		  }
		  const ui = workspaceService();
		  return ui === void 0 || ui === null ? void 0 : ui.workspaces;
		};
		var sessionService = () => {
		  try {
		    return getContext() ? getContext().get("sessions") : void 0;
		  } catch (_error) {
		    return void 0;
		  }
		};

		// src/client/edit-resend.js
		var pendingEditResends = /* @__PURE__ */ new Map();
		var EDIT_MAPPING_STORAGE_KEY = "dsh-settings-plus.edit-resends.v1";
		var EDIT_HIDDEN_ATTRIBUTE = "data-dsh-settings-plus-edit-hidden";
		var EDIT_ROW_ATTRIBUTE = "data-dsh-settings-plus-row-editing";
		var EDIT_HOST_ATTRIBUTE = "data-dsh-settings-plus-edit-host";
		var editMappings = [];
		try {
		  const stored = typeof window !== "undefined" && window.localStorage ? window.localStorage.getItem(EDIT_MAPPING_STORAGE_KEY) : null;
		  if (stored) {
		    const parsed = JSON.parse(stored);
		    if (Array.isArray(parsed)) editMappings = parsed.filter((mapping) => mapping !== null && typeof mapping === "object" && typeof mapping.sessionId === "string" && typeof mapping.messageId === "string" && typeof mapping.text === "string" && Number.isFinite(mapping.turn) && Number.isFinite(mapping.newTurn));
		  }
		} catch (_error) {
		  editMappings = [];
		}
		var findEditMapping = (sessionId, messageId) => editMappings.find((mapping) => mapping.sessionId === sessionId && mapping.messageId === messageId);
		var rememberEditMapping = (mapping) => {
		  editMappings = editMappings.filter((item) => !(item.sessionId === mapping.sessionId && item.messageId === mapping.messageId));
		  editMappings.push(mapping);
		  if (editMappings.length > 100) editMappings = editMappings.slice(-100);
		  try {
		    if (typeof window !== "undefined" && window.localStorage && typeof window.localStorage.setItem === "function") {
		      window.localStorage.setItem(EDIT_MAPPING_STORAGE_KEY, JSON.stringify(editMappings));
		    }
		  } catch (_error) {
		  }
		};
		var editableTextOf = (content) => {
		  if (!Array.isArray(content) || content.length === 0) return null;
		  let text = "";
		  for (const block of content) {
		    if (block === null || typeof block !== "object" || block.type !== "text" || typeof block.text !== "string") return null;
		    text += block.text;
		  }
		  return text.trim() === "" ? null : text;
		};
		var stoppedEditableText = (chat, messageId) => {
		  if (chat === null || typeof chat !== "object" || chat.nodes === null || chat.nodes === void 0 || typeof chat.nodes.values !== "function") return "";
		  const nodes = chat.nodes.values();
		  let node;
		  for (const item of nodes) {
		    if (item !== null && typeof item === "object" && item.kind === "user" && item.data !== void 0 && item.data.messageId === messageId) {
		      node = item;
		      break;
		    }
		  }
		  if (node === void 0) return "";
		  const seq = typeof node.data.seq === "number" ? node.data.seq : node.anchorSeq;
		  const timeline = chat.timeline;
		  if (typeof seq !== "number" || timeline === null || typeof timeline !== "object" || typeof timeline.turns?.values !== "function") return "";
		  let turn;
		  for (const candidate of timeline.turns.values()) {
		    if (candidate !== null && typeof candidate === "object" && candidate.start !== void 0 && candidate.start !== null && seq >= candidate.start.seq && (candidate.end === void 0 || candidate.end === null || seq <= candidate.end.seq)) {
		      turn = candidate;
		      break;
		    }
		  }
		  if (turn === void 0 || turn.start === void 0 || turn.start === null || turn.end === void 0 || turn.end === null || turn.status !== "closed") return "";
		  const reason = turn.end.data?.reason;
		  if (reason === void 0 || reason === null || reason.kind !== "aborted" || reason.reason?.kind !== "user") return "";
		  const order = timeline.turnOrder;
		  if (!Array.isArray(order) || order.length === 0 || order[order.length - 1] !== turn.turn) return "";
		  let firstUserSeq = Infinity;
		  for (const item of nodes) {
		    if (item === null || typeof item !== "object" || item.kind !== "user" || item.data === void 0) continue;
		    const itemSeq = typeof item.data.seq === "number" ? item.data.seq : item.anchorSeq;
		    if (typeof itemSeq === "number" && itemSeq >= turn.start.seq && itemSeq <= turn.end.seq) firstUserSeq = Math.min(firstUserSeq, itemSeq);
		  }
		  if (seq !== firstUserSeq) return "";
		  const text = editableTextOf(node.data.content);
		  return text === null ? "" : text;
		};
		var latestStoppedTurnNumber = (chat) => {
		  const timeline = chat !== null && typeof chat === "object" ? chat.timeline : null;
		  const order = timeline !== null && typeof timeline === "object" ? timeline.turnOrder : null;
		  if (!Array.isArray(order) || order.length === 0 || typeof timeline.turns?.get !== "function") return 0;
		  const turn = timeline.turns.get(order[order.length - 1]);
		  if (turn === null || turn === void 0 || turn.status !== "closed" || turn.end === null || turn.end === void 0) return 0;
		  const reason = turn.end.data?.reason;
		  if (reason === void 0 || reason === null || reason.kind !== "aborted" || reason.reason?.kind !== "user") return 0;
		  return typeof turn.turn === "number" ? turn.turn : 0;
		};
		var applyEditTextToRow = (anchor, mapping) => {
		  try {
		    if (anchor === null || anchor === void 0 || typeof anchor.closest !== "function") return;
		    const row = anchor.closest('[data-chat-flow-kind="user"]');
		    if (row === null) return;
		    const bubble = row.querySelector("[data-message-bubble]");
		    if (bubble === null) return;
		    let holder = null;
		    for (const child of bubble.children) {
		      if (child.hasAttribute("data-dsh-settings-plus-edited-text")) {
		        holder = child;
		        break;
		      }
		    }
		    if (holder === null) {
		      bubble.textContent = "";
		      holder = document.createElement("span");
		      holder.setAttribute("data-dsh-settings-plus-edited-text", "");
		      bubble.appendChild(holder);
		    }
		    if (holder.textContent !== mapping.text) holder.textContent = mapping.text;
		  } catch (_error) {
		  }
		};
		var applyEditResendDom = () => {
		  try {
		    if (typeof document === "undefined" || document.querySelectorAll === void 0 || editMappings.length === 0) return;
		    for (const root of document.querySelectorAll("[data-conversation-session]")) {
		      const sessionId = root.getAttribute("data-conversation-session");
		      if (!sessionId) continue;
		      const mappings = editMappings.filter((mapping) => mapping.sessionId === sessionId);
		      if (mappings.length === 0) continue;
		      for (const element of root.querySelectorAll("[data-chat-turn]")) {
		        const turn = Number(element.getAttribute("data-chat-turn"));
		        const kind = element.getAttribute("data-chat-flow-kind") || "";
		        let hide = false;
		        for (const mapping of mappings) {
		          if (turn === mapping.turn && kind !== "user") hide = true;
		          if (turn > mapping.turn && turn < mapping.newTurn) hide = true;
		          if (turn === mapping.newTurn && kind === "turn-trigger") hide = true;
		        }
		        if (hide) element.setAttribute(EDIT_HIDDEN_ATTRIBUTE, "");
		        else if (element.hasAttribute(EDIT_HIDDEN_ATTRIBUTE)) element.removeAttribute(EDIT_HIDDEN_ATTRIBUTE);
		      }
		    }
		  } catch (_error) {
		  }
		};
		var installEditResendObserver = () => {
		  try {
		    if (typeof document === "undefined" || document.body === null || typeof MutationObserver !== "function") return () => {
		    };
		    let queued = false;
		    const schedule = () => {
		      if (queued) return;
		      queued = true;
		      const run = () => {
		        queued = false;
		        applyEditResendDom();
		      };
		      if (typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") window.requestAnimationFrame(run);
		      else setTimeout(run, 60);
		    };
		    const relevant = (node) => {
		      if (node === null || node === void 0 || node.nodeType !== 1) return false;
		      if (typeof node.matches === "function" && (node.matches("[data-chat-turn]") || node.matches("[data-conversation-session]"))) return true;
		      return typeof node.querySelector === "function" && node.querySelector("[data-chat-turn]") !== null;
		    };
		    const observer = new MutationObserver((records) => {
		      if (editMappings.length === 0) return;
		      for (const record of records) {
		        if (record.type !== "childList") continue;
		        for (const node of record.addedNodes) {
		          if (relevant(node)) {
		            schedule();
		            return;
		          }
		        }
		      }
		    });
		    observer.observe(document.body, { childList: true, subtree: true });
		    applyEditResendDom();
		    return () => {
		      try {
		        observer.disconnect();
		      } catch (_error) {
		      }
		    };
		  } catch (_error) {
		    return () => {
		    };
		  }
		};
		var newEditRequestId = () => {
		  try {
		    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
		  } catch (_error) {
		  }
		  return `edit-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
		};
		var notifyEditResend = (text) => {
		  try {
		    const menus = getContext() === null ? void 0 : getContext().get("contextMenus");
		    if (menus !== void 0 && typeof menus.notify === "function") {
		      menus.notify(text, false);
		      return;
		    }
		  } catch (_error) {
		  }
		  try {
		    if (typeof window !== "undefined" && typeof window.alert === "function") window.alert(text);
		  } catch (_error) {
		  }
		};
		function settleEditResendResults(results) {
		  const consumed = /* @__PURE__ */ new Set();
		  for (const result of results) {
		    const pending = pendingEditResends.get(result.id);
		    if (pending === void 0) continue;
		    pendingEditResends.delete(result.id);
		    clearTimeout(pending.timer);
		    consumed.add(result.id);
		    pending.resolve(result);
		  }
		  if (consumed.size > 0) {
		    setField("editResendResults", state.editResendResults.filter((result) => !consumed.has(result.id)));
		  }
		}
		var requestEditResend = (sessionId, messageId, text, replaceSeq) => {
		  const settingsScope = getSettingsScope();
		  if (settingsScope === null || settingsScope === void 0 || typeof settingsScope.set !== "function") return Promise.reject(new Error("settings scope unavailable"));
		  const id = newEditRequestId();
		  return new Promise((resolve, reject) => {
		    const timer = setTimeout(() => {
		      pendingEditResends.delete(id);
		      reject(new Error("edit-resend result timed out"));
		    }, 3e4);
		    pendingEditResends.set(id, { resolve, reject, timer });
		    const requests = state.editResendRequests.filter((request) => request.id !== id);
		    requests.push({
		      id,
		      sessionId,
		      messageId,
		      text,
		      ...typeof replaceSeq === "number" && replaceSeq >= 0 ? { replaceSeq } : {}
		    });
		    if (!setField("editResendRequests", requests.slice(-10))) {
		      clearTimeout(timer);
		      pendingEditResends.delete(id);
		      reject(new Error("settings scope unavailable"));
		    }
		  });
		};
		var activeFileReferenceToken = (value, caret) => {
		  if (typeof value !== "string" || !Number.isFinite(caret)) return null;
		  const position = Math.max(0, Math.min(value.length, Math.floor(caret)));
		  const lineStart = value.lastIndexOf("\n", position - 1) + 1;
		  const beforeCursor = value.slice(lineStart, position);
		  const quoted = /(?:^|\s)(@"([^"]*))$/u.exec(beforeCursor);
		  if (quoted !== null && quoted[1] !== void 0 && quoted[2] !== void 0) {
		    return { start: position - quoted[1].length, end: position, prefix: quoted[1], query: quoted[2], quoted: true };
		  }
		  const plain = /(?:^|\s)(@([^\s]*))$/u.exec(beforeCursor);
		  if (plain === null || plain[1] === void 0 || plain[2] === void 0) return null;
		  return { start: position - plain[1].length, end: position, prefix: plain[1], query: plain[2], quoted: false };
		};
		var formatFileReferenceMention = (path, kind, preserveQuote) => {
		  if (typeof path !== "string" || path === "") return null;
		  const directory = kind === "directory";
		  const target = directory && !path.endsWith("/") ? `${path}/` : path;
		  if (/[\u0000-\u001f\u007f-\u009f"]/u.test(target)) return null;
		  const quoted = preserveQuote === true || /\s/u.test(target);
		  if (!quoted) return `@${target}`;
		  return directory ? `@"${target}` : `@"${target}"`;
		};
		var splitFileReferencePath = (path) => {
		  const normalized = typeof path === "string" ? path.replace(/\\/gu, "/") : "";
		  const trimmed = normalized.endsWith("/") ? normalized.slice(0, -1) : normalized;
		  const slash = trimmed.lastIndexOf("/");
		  return {
		    name: slash >= 0 ? trimmed.slice(slash + 1) : trimmed,
		    parent: slash > 0 ? trimmed.slice(0, slash) : ""
		  };
		};
		var isPluginPackageName = (value) => typeof value === "string" && /^(?:@[a-z0-9][a-z0-9._~-]*\/)?[a-z0-9][a-z0-9._~-]*$/u.test(value);
		var formatPluginReferenceMention = (packageName, label) => {
		  if (!isPluginPackageName(packageName)) return null;
		  const text = typeof label === "string" && label !== "" ? label : packageName;
		  return `@[${text.replace(/[\\\]]/gu, (match) => `\\${match}`)}](dsh-plugin:${packageName})`;
		};
		var localizedTextValues = (value) => {
		  if (typeof value === "string") return value === "" ? [] : [value];
		  if (value === null || typeof value !== "object") return [];
		  return Object.values(value).filter((item) => typeof item === "string" && item !== "");
		};
		var resolveLocalizedText = (value) => {
		  if (typeof value === "string") return value;
		  if (value === null || typeof value !== "object") return "";
		  const language = String(typeof navigator !== "undefined" ? navigator.language || "" : "").toLowerCase();
		  const keys = [language, language.split("-")[0], "zh", "en"];
		  for (const key of keys) {
		    const text = value[key];
		    if (typeof text === "string" && text !== "") return text;
		  }
		  for (const text of Object.values(value)) {
		    if (typeof text === "string" && text !== "") return text;
		  }
		  return "";
		};
		var editResendIcon = () => h(
		  "svg",
		  {
		    width: 15,
		    height: 15,
		    viewBox: "0 0 16 16",
		    fill: "none",
		    stroke: "currentColor",
		    strokeWidth: 1.4,
		    strokeLinecap: "round",
		    strokeLinejoin: "round",
		    "aria-hidden": "true"
		  },
		  h("path", { d: "M3.1 12.9l.6-3L11 2.5l2.5 2.5L6.1 12.3l-3 .6z" }),
		  h("path", { d: "M9.6 3.9l2.5 2.5" })
		);
		var editResendCloseIcon = () => h(
		  "svg",
		  {
		    width: 12,
		    height: 12,
		    viewBox: "0 0 16 16",
		    fill: "none",
		    stroke: "currentColor",
		    strokeWidth: 1.4,
		    strokeLinecap: "round",
		    "aria-hidden": "true"
		  },
		  h("path", { d: "M4 4l8 8" }),
		  h("path", { d: "M12 4l-8 8" })
		);
		var editResendSendIcon = () => h(
		  "svg",
		  {
		    width: 16,
		    height: 16,
		    viewBox: "0 0 16 16",
		    "aria-hidden": "true"
		  },
		  h("path", {
		    d: "M8.3125 0.980183C8.66767 1.0531 8.97902 1.20418 9.2627 1.43233C9.48724 1.61297 9.73029 1.85793 9.97949 2.10714L14.707 6.83468L13.293 8.24874L9 3.95577V15.0417H7V3.95577L2.70703 8.24874L1.29297 6.83468L6.02051 2.10714C6.26971 1.85793 6.51277 1.61297 6.7373 1.43233C6.97662 1.23986 7.28445 1.04402 7.6875 0.980183C7.8973 0.947006 8.1031 0.95516 8.3125 0.980183Z",
		    fill: "currentColor"
		  })
		);
		var editResendSpinner = () => h(
		  "svg",
		  {
		    width: 16,
		    height: 16,
		    viewBox: "0 0 16 16",
		    "aria-hidden": "true",
		    "data-dsh-settings-plus-edit-spinner": ""
		  },
		  h("circle", { cx: 8, cy: 8, r: 6, fill: "none", stroke: "currentColor", strokeOpacity: 0.35, strokeWidth: 2 }),
		  h("path", { d: "M8 2a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" })
		);
		var editResendPlusIcon = () => h(
		  "svg",
		  {
		    width: 14,
		    height: 14,
		    viewBox: "0 0 16 16",
		    fill: "none",
		    stroke: "currentColor",
		    strokeWidth: 1.5,
		    strokeLinecap: "round",
		    "aria-hidden": "true"
		  },
		  h("path", { d: "M8 2.5v11" }),
		  h("path", { d: "M2.5 8h11" })
		);
		var editResendRefIcon = (kind) => h(
		  "svg",
		  {
		    width: 16,
		    height: 16,
		    viewBox: "0 0 16 16",
		    fill: "none",
		    stroke: "currentColor",
		    strokeWidth: 1.3,
		    strokeLinecap: "round",
		    strokeLinejoin: "round",
		    "aria-hidden": "true"
		  },
		  kind === "folder" ? h("path", { d: "M1.8 4.2h4.1l1.4 1.6h6.9v7H1.8z" }) : kind === "session" ? [h("path", { key: "bubble", d: "M2.2 3.1h11.6v7.7H7.2L4 13v-2.2H2.2z" })] : kind === "subagent" ? [
		    h("path", { key: "stem", d: "M4 2.4v11.2" }),
		    h("path", { key: "branch", d: "M4 7.7h4a3 3 0 0 0 3-3V2.4" }),
		    h("circle", { key: "agent", cx: 11, cy: 11.6, r: 1.6 })
		  ] : kind === "plugin" ? [
		    h("path", { key: "box", d: "M8 1.8l5.2 3v6.4L8 14.2l-5.2-3V4.8z" }),
		    h("path", { key: "top", d: "M2.8 4.8L8 7.8l5.2-3" }),
		    h("path", { key: "seam", d: "M8 7.8v6.4" })
		  ] : [
		    h("path", { key: "file", d: "M3.8 1.8h5.1l3 3v9.4h-8.1z" }),
		    h("path", { key: "fold", d: "M8.9 1.8v3h3" })
		  ]
		);
		function EditResendAction(props) {
		  const { sessionId, messageId, useChat, useSession, useInput, useSessions } = props;
		  const anchorRef = import_react.default.useRef(null);
		  const textareaRef = import_react.default.useRef(null);
		  const pendingCaretRef = import_react.default.useRef(null);
		  const referenceAbortRef = import_react.default.useRef(null);
		  const referenceRequestRef = import_react.default.useRef(0);
		  const [editing, setEditing] = import_react.default.useState(false);
		  const [draft, setDraft] = import_react.default.useState("");
		  const [busy, setBusy] = import_react.default.useState(false);
		  const [editorTarget, setEditorTarget] = import_react.default.useState(null);
		  const [referenceToken, setReferenceToken] = import_react.default.useState(null);
		  const [referenceItems, setReferenceItems] = import_react.default.useState([]);
		  const [referenceIndex, setReferenceIndex] = import_react.default.useState(0);
		  const [referenceLoading, setReferenceLoading] = import_react.default.useState(false);
		  const [referencePopupPosition, setReferencePopupPosition] = import_react.default.useState(null);
		  const referenceOpen = referenceToken !== null;
		  const mapping = findEditMapping(sessionId, messageId);
		  const editable = useChat((chat) => stoppedEditableText(chat, messageId));
		  const latestStopped = useChat((chat) => latestStoppedTurnNumber(chat));
		  const blocked = useSession((session) => session.running === true || (session.pendingSubmissions?.length ?? 0) > 0 || session.openState !== "open");
		  const origin = useSessions((sessions) => sessions.byId[sessionId]?.origin ?? "");
		  const inMain = useSessions((sessions) => (sessions.byId[sessionId]?.retainedBy?.mainView ?? 0) > 0);
		  const inputReady = useInput((input) => input.phase === "plain" && (input.queue?.length ?? 0) === 0);
		  const canEditFresh = mapping === void 0 && editable !== "";
		  const canEditAgain = mapping !== void 0 && Number.isSafeInteger(mapping.replacementSeq) && latestStopped === mapping.newTurn;
		  const canEdit = (canEditFresh || canEditAgain) && !blocked && origin !== "subagent" && origin !== "side" && inMain && inputReady;
		  import_react.default.useEffect(() => {
		    if (!editing && mapping !== void 0) {
		      applyEditTextToRow(anchorRef.current, mapping);
		      applyEditResendDom();
		    }
		  });
		  import_react.default.useEffect(() => {
		    if (editorTarget === null || editorTarget === void 0) return;
		    const row = editorTarget.parentElement;
		    if (editing) {
		      try {
		        if (row !== null) row.setAttribute(EDIT_ROW_ATTRIBUTE, "");
		      } catch (_error) {
		      }
		      return () => {
		        try {
		          if (row !== null) row.removeAttribute(EDIT_ROW_ATTRIBUTE);
		          if (editorTarget.parentElement !== null) editorTarget.remove();
		        } catch (_error) {
		        }
		      };
		    }
		    try {
		      if (row !== null) row.removeAttribute(EDIT_ROW_ATTRIBUTE);
		      editorTarget.remove();
		    } catch (_error) {
		    }
		  }, [editorTarget, editing]);
		  const clearReferences = () => {
		    const controller = referenceAbortRef.current;
		    referenceAbortRef.current = null;
		    if (controller !== null && controller !== void 0) {
		      try {
		        controller.abort();
		      } catch (_error) {
		      }
		    }
		    referenceRequestRef.current += 1;
		    setReferenceToken(null);
		    setReferenceItems([]);
		    setReferenceIndex(0);
		    setReferenceLoading(false);
		  };
		  const syncReferences = (value, caret, forcedToken) => {
		    const token = forcedToken !== void 0 ? forcedToken : activeFileReferenceToken(value, caret);
		    if (token === null) {
		      if (referenceToken !== null || referenceItems.length > 0 || referenceLoading) clearReferences();
		      return;
		    }
		    const previous = referenceToken;
		    if (previous !== null && previous.start === token.start && previous.end === token.end && previous.query === token.query) return;
		    const controller = new AbortController();
		    const previousController = referenceAbortRef.current;
		    referenceAbortRef.current = controller;
		    if (previousController !== null && previousController !== void 0) {
		      try {
		        previousController.abort();
		      } catch (_error) {
		      }
		    }
		    const requestId = referenceRequestRef.current + 1;
		    referenceRequestRef.current = requestId;
		    setReferenceToken(token);
		    setReferenceItems([]);
		    setReferenceIndex(0);
		    setReferenceLoading(true);
		    const fileService = resolveRemoteNamespace("fileReferences");
		    const sessionReferenceService = resolveRemoteNamespace("sessionReferenceResolver");
		    const pluginManagerService = resolveRemoteNamespace("pluginManager");
		    const callRemote = (service, method, args) => {
		      if (service === null || service === void 0 || typeof service[method] !== "function") {
		        return Promise.resolve({ ok: false, value: [] });
		      }
		      try {
		        return Promise.resolve(service[method].apply(service, args)).catch((error) => ({ ok: false, error }));
		      } catch (error) {
		        return Promise.resolve({ ok: false, error });
		      }
		    };
		    const load = () => Promise.all([
		      callRemote(fileService, "list", [sessionId, token.query, controller.signal]),
		      callRemote(sessionReferenceService, "candidates", [sessionId, token.query, controller.signal]),
		      callRemote(pluginManagerService, "listBundles", [{}])
		    ]);
		    let lookup;
		    try {
		      const sessions = sessionService();
		      lookup = sessions !== void 0 && sessions !== null && typeof sessions.using === "function" ? sessions.using(sessionId, { source: "referenceCandidates", signal: controller.signal }, load) : load();
		    } catch (error) {
		      setReferenceLoading(false);
		      return;
		    }
		    Promise.resolve(lookup).then((results) => {
		      if (referenceRequestRef.current !== requestId || controller.signal.aborted) return;
		      const [fileResult, sessionResult, pluginResult] = Array.isArray(results) ? results : [];
		      const fileCandidates = fileResult !== null && typeof fileResult === "object" && fileResult.ok === true && Array.isArray(fileResult.value) ? fileResult.value : [];
		      const sessionCandidates = sessionResult !== null && typeof sessionResult === "object" && sessionResult.ok === true && Array.isArray(sessionResult.value) ? sessionResult.value : [];
		      const pluginCandidates = pluginResult !== null && typeof pluginResult === "object" && pluginResult.ok === true && Array.isArray(pluginResult.value) ? pluginResult.value : [];
		      const items = [];
		      for (const candidate of fileCandidates) {
		        if (candidate === null || typeof candidate !== "object" || typeof candidate.path !== "string" || candidate.path === "" || candidate.kind !== "file" && candidate.kind !== "directory") continue;
		        const directory = candidate.kind === "directory";
		        const labeled = splitFileReferencePath(candidate.path);
		        items.push({
		          source: "file",
		          path: candidate.path,
		          kind: candidate.kind,
		          label: directory ? `${labeled.name}/` : labeled.name,
		          secondary: labeled.parent,
		          icon: directory ? "folder" : "file",
		          section: t("editResendRefFiles")
		        });
		      }
		      let listedSessions = {};
		      try {
		        const sessions = sessionService();
		        listedSessions = sessions !== void 0 && sessions !== null && sessions.list !== void 0 ? sessions.list.getSnapshot().byId || {} : {};
		      } catch (_error) {
		        listedSessions = {};
		      }
		      for (const candidate of sessionCandidates) {
		        if (candidate === null || typeof candidate !== "object" || typeof candidate.mention !== "string" || candidate.mention === "") continue;
		        const summary = listedSessions[candidate.sessionId];
		        const child = summary !== null && summary !== void 0 && summary.origin === "subagent" && summary.parentId === sessionId;
		        const title = typeof candidate.displayTitle === "string" && candidate.displayTitle !== "" ? candidate.displayTitle : typeof candidate.label === "string" && candidate.label !== "" ? candidate.label : candidate.sessionId;
		        items.push({
		          source: "session",
		          mention: candidate.mention,
		          label: title,
		          secondary: candidate.sameWorkspace !== true && typeof candidate.cwd === "string" ? candidate.cwd : "",
		          icon: child ? "subagent" : "session",
		          section: child ? t("editResendRefSubagents") : t("editResendRefSessions")
		        });
		      }
		      const needle = token.query.trim().toLowerCase();
		      const pluginItems = [];
		      for (const bundle of pluginCandidates) {
		        if (bundle === null || typeof bundle !== "object" || bundle.installed !== true || !isPluginPackageName(bundle.name)) continue;
		        const title = resolveLocalizedText(bundle.meta?.title) || bundle.name;
		        const description = resolveLocalizedText(bundle.meta?.description) || (typeof bundle.description === "string" ? bundle.description : "");
		        const search = [
		          bundle.name,
		          ...localizedTextValues(bundle.meta?.title),
		          ...localizedTextValues(bundle.meta?.description),
		          ...typeof bundle.description === "string" ? [bundle.description] : []
		        ];
		        if (needle !== "" && !search.some((value2) => value2.toLowerCase().includes(needle))) continue;
		        const mention = formatPluginReferenceMention(bundle.name, title);
		        if (mention === null) continue;
		        pluginItems.push({
		          source: "plugin",
		          mention,
		          label: title,
		          secondary: description !== "" ? description : bundle.name,
		          icon: "plugin",
		          section: t("editResendRefPlugins"),
		          packageName: bundle.name
		        });
		      }
		      pluginItems.sort((left, right) => Number(right.label.toLowerCase().startsWith(needle)) - Number(left.label.toLowerCase().startsWith(needle)) || left.packageName.localeCompare(right.packageName));
		      items.push(...pluginItems);
		      setReferenceItems(items);
		      setReferenceIndex(0);
		      setReferenceLoading(false);
		    }).catch((error) => {
		      if (referenceRequestRef.current !== requestId || controller.signal.aborted) return;
		      setReferenceItems([]);
		      setReferenceLoading(false);
		      if (error !== null && typeof error === "object" && error.name === "AbortError") return;
		      console.warn("dsh-settings-plus: \u65E0\u6CD5\u641C\u7D22\u53EF\u5F15\u7528\u7684\u5185\u5BB9", error);
		    });
		  };
		  const chooseReference = (candidate) => {
		    if (referenceToken === null || candidate === null || candidate === void 0) return;
		    let mention = null;
		    let directory = false;
		    if (candidate.source === "file") {
		      if (typeof candidate.path !== "string") return;
		      directory = candidate.kind === "directory";
		      mention = formatFileReferenceMention(candidate.path, directory ? "directory" : "file", referenceToken.quoted);
		    } else if (typeof candidate.mention === "string") {
		      mention = candidate.mention;
		    }
		    if (mention === null || mention === "") return;
		    const insertion = directory ? mention : `${mention} `;
		    const before = draft.slice(0, referenceToken.start);
		    const after = draft.slice(referenceToken.end);
		    const nextDraft = before + insertion + after;
		    pendingCaretRef.current = before.length + insertion.length;
		    setDraft(nextDraft);
		  };
		  import_react.default.useEffect(() => {
		    if (!editing) return;
		    const element = textareaRef.current;
		    if (element === null || element === void 0) return;
		    const resize = () => {
		      element.style.height = "auto";
		      let maxHeight = Infinity;
		      try {
		        const computed = window.getComputedStyle(element);
		        const parsed = Number.parseFloat(computed.maxHeight);
		        if (Number.isFinite(parsed) && parsed > 0) maxHeight = parsed;
		      } catch (_error) {
		      }
		      const contentHeight = Math.max(36, element.scrollHeight);
		      const nextHeight = Math.min(contentHeight, maxHeight);
		      element.style.height = `${nextHeight}px`;
		      element.style.overflowY = contentHeight > maxHeight ? "auto" : "hidden";
		    };
		    resize();
		    try {
		      window.addEventListener("resize", resize);
		    } catch (_error) {
		      return void 0;
		    }
		    return () => {
		      try {
		        window.removeEventListener("resize", resize);
		      } catch (_error) {
		      }
		    };
		  }, [draft, editing]);
		  import_react.default.useEffect(() => {
		    if (!editing) return;
		    const caret = pendingCaretRef.current;
		    if (caret === null || caret === void 0) return;
		    pendingCaretRef.current = null;
		    const element = textareaRef.current;
		    if (element === null || element === void 0) return;
		    try {
		      element.focus();
		      element.setSelectionRange(caret, caret);
		    } catch (_error) {
		    }
		    syncReferences(draft, caret);
		  }, [draft, editing]);
		  import_react.default.useEffect(() => () => {
		    const controller = referenceAbortRef.current;
		    if (controller !== null && controller !== void 0) {
		      try {
		        controller.abort();
		      } catch (_error) {
		      }
		    }
		  }, []);
		  import_react.default.useEffect(() => {
		    if (!editing || !referenceOpen) {
		      setReferencePopupPosition(null);
		      return;
		    }
		    const update = () => {
		      const element = textareaRef.current;
		      if (element === null || element === void 0) return;
		      const card = typeof element.closest === "function" ? element.closest("[data-dsh-settings-plus-edit-card]") : null;
		      const rect = (card !== null ? card : element).getBoundingClientRect();
		      const viewportWidth = window.innerWidth;
		      const viewportHeight = window.innerHeight;
		      const margin = 8;
		      const width = Math.max(240, Math.min(rect.width, viewportWidth - margin * 2));
		      const left = Math.min(Math.max(margin, rect.left), Math.max(margin, viewportWidth - width - margin));
		      const spaceAbove = Math.max(0, rect.top - margin - 8);
		      const spaceBelow = Math.max(0, viewportHeight - rect.bottom - margin - 8);
		      const above = spaceAbove >= 220 || spaceAbove >= spaceBelow && spaceAbove > 0;
		      const available = above ? spaceAbove : spaceBelow;
		      const maxHeight = Math.max(120, Math.min(300, available));
		      setReferencePopupPosition(above ? { left, width, bottom: Math.max(margin, viewportHeight - rect.top + 8), maxHeight } : { left, width, top: Math.max(margin, rect.bottom + 8), maxHeight });
		    };
		    update();
		    window.addEventListener("resize", update);
		    window.addEventListener("scroll", update, true);
		    return () => {
		      window.removeEventListener("resize", update);
		      window.removeEventListener("scroll", update, true);
		    };
		  }, [editing, referenceOpen, draft]);
		  import_react.default.useEffect(() => {
		    if (!editing || !referenceOpen) return;
		    const onPointerDown = (event) => {
		      const target = event.target;
		      if (target !== null && target !== void 0 && typeof target.closest === "function" && (target.closest("[data-dsh-settings-plus-edit-card]") !== null || target.closest("[data-dsh-settings-plus-edit-references]") !== null)) return;
		      clearReferences();
		    };
		    document.addEventListener("pointerdown", onPointerDown, true);
		    return () => document.removeEventListener("pointerdown", onPointerDown, true);
		  }, [editing, referenceOpen]);
		  const submit = () => {
		    if (busy) return;
		    const text = draft;
		    if (text.trim() === "") return;
		    setBusy(true);
		    void requestEditResend(sessionId, messageId, text, mapping === void 0 ? void 0 : mapping.replacementSeq).then((result) => {
		      if (result === null || result === void 0 || result.ok !== true) {
		        throw new Error(result && result.error ? result.error : "edit-resend rejected");
		      }
		      const nextMapping = {
		        sessionId,
		        messageId,
		        text,
		        turn: mapping === void 0 ? typeof result.turn === "number" ? result.turn : 1 : mapping.turn,
		        newTurn: typeof result.newTurn === "number" ? result.newTurn : result.turn + 1,
		        replacementSeq: typeof result.replacementSeq === "number" ? result.replacementSeq : 0
		      };
		      rememberEditMapping(nextMapping);
		      applyEditResendDom();
		      setEditing(false);
		      setBusy(false);
		      clearReferences();
		      pendingCaretRef.current = null;
		    }).catch((error) => {
		      console.warn("dsh-settings-plus: \u5728\u539F\u6709\u6D88\u606F\u4E0A\u7F16\u8F91\u5E76\u91CD\u53D1\u5931\u8D25", error);
		      setBusy(false);
		      notifyEditResend(t("editResendFailed"));
		    });
		  };
		  const cancel = () => {
		    if (busy) return;
		    clearReferences();
		    pendingCaretRef.current = null;
		    setEditing(false);
		    setDraft("");
		  };
		  const onKeyDown = (event) => {
		    if (event.nativeEvent?.isComposing === true || event.isComposing === true) return;
		    if (referenceToken !== null) {
		      if (event.key === "Escape") {
		        event.preventDefault();
		        clearReferences();
		        return;
		      }
		      if ((event.key === "ArrowDown" || event.key === "ArrowUp") && referenceItems.length > 0) {
		        event.preventDefault();
		        const step = event.key === "ArrowDown" ? 1 : -1;
		        setReferenceIndex((index) => (index + step + referenceItems.length) % referenceItems.length);
		        return;
		      }
		      const plainSelect = event.ctrlKey !== true && event.metaKey !== true && event.altKey !== true && event.shiftKey !== true;
		      if ((event.key === "Enter" || event.key === "Tab") && plainSelect && referenceItems.length > 0) {
		        event.preventDefault();
		        chooseReference(referenceItems[referenceIndex] ?? referenceItems[0]);
		        return;
		      }
		      if (event.key === "Enter" && plainSelect && referenceLoading) {
		        event.preventDefault();
		        return;
		      }
		    }
		    if (event.key === "Escape") {
		      event.preventDefault();
		      cancel();
		      return;
		    }
		    if (event.key !== "Enter") return;
		    const modifier = event.ctrlKey === true || event.metaKey === true;
		    const sends = state.sendShortcut === "ctrlEnter" ? modifier : !modifier && event.shiftKey !== true && event.altKey !== true;
		    if (!sends) return;
		    event.preventDefault();
		    submit();
		  };
		  const insertReferenceTrigger = () => {
		    if (busy) return;
		    const element = textareaRef.current;
		    const caret = element !== null && element !== void 0 && typeof element.selectionStart === "number" ? element.selectionStart : draft.length;
		    try {
		      if (element !== null && element !== void 0) {
		        element.focus();
		        element.setSelectionRange(caret, caret);
		      }
		    } catch (_error) {
		    }
		    syncReferences(draft, caret, { start: caret, end: caret, prefix: "", query: "", quoted: false });
		  };
		  if (editing) {
		    const ui = primitives();
		    const Tooltip = ui !== void 0 && ui !== null ? ui.Tooltip : void 0;
		    const withTooltip = (label, side, child) => typeof Tooltip === "function" ? h(Tooltip, { label, side }, child) : h("span", { title: label, style: { display: "inline-flex" } }, child);
		    const closeLabel = t("editResendClose");
		    const sendLabel = busy ? t("editResendBusy") : t("editResendSave");
		    const addLabel = t("editResendAddReference");
		    const closeButton = h("button", {
		      type: "button",
		      "data-dsh-settings-plus-edit-close": "",
		      "aria-label": closeLabel,
		      disabled: busy,
		      onClick: cancel
		    }, editResendCloseIcon());
		    const sendButton = h("button", {
		      type: "button",
		      "data-dsh-settings-plus-edit-send": "",
		      "aria-label": sendLabel,
		      "aria-busy": busy,
		      disabled: busy || draft.trim() === "",
		      onClick: submit
		    }, busy ? editResendSpinner() : editResendSendIcon());
		    const addButton = h("button", {
		      type: "button",
		      "data-dsh-settings-plus-edit-add": "",
		      "aria-label": addLabel,
		      disabled: busy,
		      onMouseDown: (event) => {
		        event.preventDefault();
		      },
		      onClick: insertReferenceTrigger
		    }, editResendPlusIcon());
		    let referenceMenu = null;
		    if (referenceToken !== null) {
		      let referenceContent = null;
		      if (referenceItems.length === 0) {
		        referenceContent = h(
		          "div",
		          { "data-dsh-settings-plus-edit-ref-empty": "" },
		          referenceLoading ? t("editResendRefSearching") : t("editResendRefEmpty")
		        );
		      } else {
		        const content = [];
		        let lastSection = null;
		        referenceItems.forEach((item, index) => {
		          if (item.section !== lastSection) {
		            content.push(h("div", {
		              key: `dsh-settings-plus-ref-section-${index}-${item.section}`,
		              "data-dsh-settings-plus-edit-ref-section": ""
		            }, item.section));
		            lastSection = item.section;
		          }
		          content.push(h(
		            "button",
		            {
		              key: `dsh-settings-plus-ref-${index}-${item.source}-${item.mention || item.path || ""}`,
		              type: "button",
		              role: "option",
		              "aria-selected": index === referenceIndex,
		              "data-dsh-settings-plus-edit-ref-item": "",
		              "data-dsh-settings-plus-edit-ref-active": index === referenceIndex ? "" : void 0,
		              onMouseDown: (event) => {
		                event.preventDefault();
		              },
		              onMouseEnter: () => {
		                setReferenceIndex(index);
		              },
		              onClick: () => {
		                chooseReference(item);
		              }
		            },
		            h("span", { "data-dsh-settings-plus-edit-ref-icon": "" }, editResendRefIcon(item.icon)),
		            h("span", { "data-dsh-settings-plus-edit-ref-name": "" }, item.label),
		            item.secondary === "" ? null : h("span", { "data-dsh-settings-plus-edit-ref-parent": "" }, item.secondary)
		          ));
		        });
		        referenceContent = content;
		      }
		      if (referencePopupPosition !== null && referenceContent !== null) {
		        const popupStyle = {
		          position: "fixed",
		          left: `${referencePopupPosition.left}px`,
		          width: `${referencePopupPosition.width}px`,
		          maxHeight: `${referencePopupPosition.maxHeight}px`,
		          zIndex: 1e3
		        };
		        if (referencePopupPosition.top !== void 0) popupStyle.top = `${referencePopupPosition.top}px`;
		        else popupStyle.bottom = `${referencePopupPosition.bottom}px`;
		        referenceMenu = h("div", {
		          "data-dsh-settings-plus-edit-references": "",
		          role: "listbox",
		          "aria-label": t("editResendReferences"),
		          style: popupStyle
		        }, referenceContent);
		      }
		    }
		    const referencePortal = referenceMenu !== null && ReactDOM !== null && ReactDOM !== void 0 && typeof ReactDOM.createPortal === "function" ? ReactDOM.createPortal(referenceMenu, document.body) : null;
		    const card = h(
		      "div",
		      { "data-dsh-settings-plus-edit-card": "" },
		      h("textarea", {
		        ref: textareaRef,
		        "data-dsh-settings-plus-edit-input": "",
		        value: draft,
		        rows: 1,
		        disabled: busy,
		        autoFocus: true,
		        spellCheck: false,
		        placeholder: t("editResendEditLabel"),
		        "aria-label": t("editResendEditLabel"),
		        "aria-autocomplete": "list",
		        "aria-expanded": referenceToken !== null,
		        onChange: (event) => {
		          const value = event.target.value;
		          setDraft(value);
		          syncReferences(value, event.target.selectionStart ?? value.length);
		        },
		        onClick: (event) => {
		          syncReferences(draft, event.currentTarget.selectionStart ?? draft.length);
		        },
		        onKeyUp: (event) => {
		          if (/^(Arrow|Home$|End$|Page)/u.test(event.key)) {
		            syncReferences(draft, event.currentTarget.selectionStart ?? draft.length);
		          }
		        },
		        onKeyDown
		      }),
		      withTooltip(closeLabel, "bottom", closeButton),
		      h(
		        "div",
		        { "data-dsh-settings-plus-edit-toolbar": "" },
		        h(
		          "div",
		          { "data-dsh-settings-plus-edit-tools": "" },
		          withTooltip(addLabel, "top", addButton)
		        ),
		        withTooltip(sendLabel, "top", sendButton)
		      )
		    );
		    const canPortal = ReactDOM !== null && ReactDOM !== void 0 && typeof ReactDOM.createPortal === "function" && editorTarget !== null && editorTarget !== void 0;
		    return canPortal ? h(import_react.default.Fragment, null, ReactDOM.createPortal(card, editorTarget), referencePortal) : null;
		  }
		  if (canEdit) {
		    const label = t("editResend");
		    const onClick = () => {
		      let host = null;
		      try {
		        const row = anchorRef.current === null || anchorRef.current === void 0 ? null : anchorRef.current.closest('[data-chat-flow-kind="user"]');
		        if (row !== null) {
		          for (const stale of row.querySelectorAll("[data-dsh-settings-plus-edit-host]")) stale.remove();
		          host = document.createElement("div");
		          host.setAttribute(EDIT_HOST_ATTRIBUTE, "");
		          row.appendChild(host);
		          row.setAttribute(EDIT_ROW_ATTRIBUTE, "");
		        }
		      } catch (_error) {
		        host = null;
		      }
		      clearReferences();
		      pendingCaretRef.current = null;
		      setEditorTarget(host);
		      setDraft(mapping === void 0 ? editable : mapping.text);
		      setEditing(true);
		    };
		    const makeButton = (extra) => h("button", {
		      type: "button",
		      "data-dsh-settings-plus-edit-resend": "",
		      "aria-label": label,
		      onClick,
		      ...extra
		    }, editResendIcon());
		    const anchor = (child) => h("span", { ref: anchorRef, style: { display: "inline-flex" } }, child);
		    const ui = primitives();
		    const Tooltip = ui !== void 0 && ui !== null ? ui.Tooltip : void 0;
		    if (typeof Tooltip === "function") {
		      return h(Tooltip, { label, side: "bottom" }, anchor(makeButton({})));
		    }
		    return anchor(makeButton({ title: label }));
		  }
		  if (mapping !== void 0) {
		    return h("span", {
		      ref: anchorRef,
		      "data-dsh-settings-plus-edit-anchor": "",
		      style: { display: "none" }
		    });
		  }
		  return null;
		}
		var clearOrphanedEditResendResults = () => {
		  if (state.editResendResults.length > 0 && pendingEditResends.size === 0) setField("editResendResults", []);
		};

		// src/client/workspace.js
		var ungroupedSessionIds = () => {
		  const workspaces = workspaceCollectionService();
		  const sessions = sessionService();
		  if (workspaces === void 0 || sessions === void 0) return [];
		  try {
		    const workspace = workspaces.list.getSnapshot();
		    const list = sessions.list.getSnapshot();
		    const accounted = /* @__PURE__ */ new Set();
		    for (const item of workspace.items || []) {
		      for (const id of item.sessionIds || []) accounted.add(id);
		    }
		    const archived = new Set(workspace.archivedSessionIds || []);
		    return (list.ids || []).filter((id) => {
		      const summary = list.byId[id];
		      if (summary === void 0 || summary.blank === true) return false;
		      return !accounted.has(id) && !archived.has(id);
		    });
		  } catch (_error) {
		    return [];
		  }
		};
		var archiveSession = async (ui, sessionId, options) => {
		  if (typeof ui.archiveSession === "function") return options === void 0 ? ui.archiveSession(sessionId) : ui.archiveSession(sessionId, options);
		  const workspaces = ui.workspaces !== void 0 && ui.workspaces !== null && typeof ui.workspaces.archiveSession === "function" ? ui.workspaces : workspaceCollectionService();
		  if (workspaces && typeof workspaces.archiveSession === "function") return options === void 0 ? workspaces.archiveSession(sessionId) : workspaces.archiveSession(sessionId, options);
		  throw new Error(t("wsUnavailable"));
		};
		var currentSessionId = () => {
		  try {
		    const raw = window.localStorage.getItem("dsh.sessions.current");
		    if (raw === null) return void 0;
		    const parsed = JSON.parse(raw);
		    return parsed !== null && typeof parsed === "object" && typeof parsed.sessionId === "string" ? parsed.sessionId : void 0;
		  } catch (_error) {
		    return void 0;
		  }
		};
		var canDeleteSession = (sessionId) => {
		  if (typeof sessionId !== "string" || sessionId === "") return false;
		  if (state.deleteRequests.indexOf(sessionId) !== -1) return false;
		  const sessions = sessionService();
		  if (sessions === void 0) return true;
		  try {
		    const summary = sessions.list.getSnapshot().byId[sessionId];
		    return summary === void 0 || summary.running !== true;
		  } catch (_error) {
		    return true;
		  }
		};
		var owningWorkspaceId = (sessionId) => {
		  const workspaces = workspaceCollectionService();
		  if (workspaces === void 0) return void 0;
		  try {
		    const items = workspaces.list.getSnapshot().items || [];
		    const owner = items.find((item) => Array.isArray(item.sessionIds) && item.sessionIds.indexOf(sessionId) !== -1);
		    return owner === void 0 ? void 0 : owner.workspaceId;
		  } catch (_error) {
		    return void 0;
		  }
		};
		var movableWorkspaceTargets = (sessionId) => {
		  const workspaces = workspaceCollectionService();
		  if (workspaces === void 0) return [];
		  try {
		    const items = workspaces.list.getSnapshot().items || [];
		    const owner = owningWorkspaceId(sessionId);
		    return items.filter((item) => item !== null && typeof item === "object" && typeof item.path === "string" && item.path !== "" && item.workspaceId !== owner);
		  } catch (_error) {
		    return [];
		  }
		};
		var queueSessionMove = (sessionId, targetWorkspaceId, targetPath, targetTitle) => {
		  const moves = state.moveRequests.filter((move) => move.sessionId !== sessionId);
		  moves.push({ sessionId, targetWorkspaceId, targetPath });
		  setField("moveRequests", moves.slice(-20));
		  try {
		    if (getContext() !== null && getContext().contextMenus !== void 0 && typeof getContext().contextMenus.notify === "function") {
		      getContext().contextMenus.notify(t("moveQueued").replace("{name}", targetTitle), true);
		    }
		  } catch (_error) {
		  }
		};
		var workspaceDisplayName = (item) => {
		  const title = typeof item.title === "string" ? item.title.trim() : "";
		  if (title === "" || title.toLowerCase() === "default-workspace") return t("defaultWorkspaceName");
		  if (title === TEXT.zh.wsPrevious || title === TEXT.en.wsPrevious) return t("wsPrevious");
		  return title;
		};
		var siblingAfter = (sessionId) => {
		  const workspaces = workspaceCollectionService();
		  const sessions = sessionService();
		  if (workspaces === void 0 || sessions === void 0) return void 0;
		  try {
		    const workspace = workspaces.list.getSnapshot();
		    const list = sessions.list.getSnapshot();
		    const archived = new Set(workspace.archivedSessionIds || []);
		    const accounted = /* @__PURE__ */ new Set();
		    for (const item of workspace.items || []) {
		      for (const id of item.sessionIds || []) accounted.add(id);
		    }
		    const groups = [
		      ...(workspace.items || []).map((item) => item.sessionIds || []),
		      (list.ids || []).filter((id) => !accounted.has(id))
		    ];
		    for (const group of groups) {
		      const at = group.indexOf(sessionId);
		      if (at === -1) continue;
		      for (let index = at + 1; index < group.length; index += 1) {
		        const id = group[index];
		        if (archived.has(id) || list.byId[id] === void 0) continue;
		        return id;
		      }
		      return void 0;
		    }
		    return void 0;
		  } catch (_error) {
		    return void 0;
		  }
		};
		var focusAfterDeletion = (ui, sessionId, nextId, workspaceId) => {
		  if (nextId !== void 0 && typeof ui.openSession === "function") {
		    try {
		      ui.openSession(nextId);
		      return;
		    } catch (error) {
		      console.warn("dsh-settings-plus: \u65E0\u6CD5\u5207\u6362\u5230\u8FBE\u4E0B\u4E00\u4E2A\u4F1A\u8BDD", error);
		    }
		  }
		  if (typeof ui.startSession === "function") {
		    try {
		      ui.startSession(workspaceId);
		    } catch (error) {
		      console.warn("dsh-settings-plus: \u65E0\u6CD5\u65B0\u5EFA\u4F1A\u8BDD", error);
		    }
		  }
		};
		var pruneSessionRow = (sessionId) => {
		  const sessions = sessionService();
		  const store = sessions === void 0 ? void 0 : sessions.list;
		  if (store === void 0 || typeof store.getSnapshot !== "function" || typeof store.set !== "function") return false;
		  const snapshot = store.getSnapshot();
		  if (snapshot === void 0 || snapshot === null || !Array.isArray(snapshot.ids) || snapshot.ids.indexOf(sessionId) === -1) return false;
		  const byId = { ...snapshot.byId };
		  delete byId[sessionId];
		  const next = { ...snapshot, ids: snapshot.ids.filter((id) => id !== sessionId), byId };
		  if (snapshot.projectionsBySession !== void 0 && snapshot.projectionsBySession !== null && snapshot.projectionsBySession[sessionId] !== void 0) {
		    const projections = { ...snapshot.projectionsBySession };
		    delete projections[sessionId];
		    next.projectionsBySession = projections;
		  }
		  store.set(next);
		  return true;
		};
		var installRowPruning = () => {
		  const prune = () => {
		    for (const sessionId of state.deleteRequests) {
		      try {
		        pruneSessionRow(sessionId);
		      } catch (error) {
		        console.warn("dsh-settings-plus: \u65E0\u6CD5\u4ECE\u5217\u8868\u79FB\u9664\u5DF2\u5220\u9664\u7684\u4F1A\u8BDD", sessionId, error);
		      }
		    }
		  };
		  prune();
		  const sessions = sessionService();
		  const store = sessions === void 0 ? void 0 : sessions.list;
		  if (store === void 0 || typeof store.subscribe !== "function") return () => {
		  };
		  const unsubscribe = store.subscribe(prune);
		  return () => {
		    try {
		      unsubscribe();
		    } catch (_error) {
		    }
		  };
		};
		var queueSessionDeletion = (sessionId) => {
		  const next = state.deleteRequests.filter((id) => id !== sessionId);
		  next.push(sessionId);
		  setField("deleteRequests", next.slice(-50));
		  for (const delay of [1200, 3e3]) setTimeout(() => {
		    try {
		      pruneSessionRow(sessionId);
		    } catch (_error) {
		    }
		  }, delay);
		};
		var defaultWorkspace = () => {
		  const workspaces = workspaceCollectionService();
		  if (workspaces === void 0) return void 0;
		  try {
		    const items = workspaces.list.getSnapshot().items || [];
		    const titled = items.find((item) => String(item.title).toLowerCase() === "default-workspace");
		    if (titled !== void 0) return titled;
		    const preferred = state.defaultWorkspaceDirectory;
		    if (preferred !== "") {
		      const byPath = items.find((item) => samePath(item.path, preferred));
		      if (byPath !== void 0) return byPath;
		    }
		    return items.length === 1 ? items[0] : void 0;
		  } catch (_error) {
		    return void 0;
		  }
		};
		var findWorkspaceByPath = (directory) => {
		  const workspaces = workspaceCollectionService();
		  if (workspaces === void 0) return void 0;
		  try {
		    return (workspaces.list.getSnapshot().items || []).find((item) => samePath(item.path, directory));
		  } catch (_error) {
		    return void 0;
		  }
		};
		var pendingMigrationCount = () => {
		  const workspaces = workspaceCollectionService();
		  if (workspaces === void 0) return 0;
		  try {
		    const retired = [TEXT.zh.wsPrevious.toLowerCase(), TEXT.en.wsPrevious.toLowerCase()];
		    const items = workspaces.list.getSnapshot().items || [];
		    return items.filter((item) => retired.indexOf(String(item.title).toLowerCase()) !== -1).reduce((total, item) => total + (Array.isArray(item.sessionIds) ? item.sessionIds.length : 0), 0);
		  } catch (_error) {
		    return 0;
		  }
		};
		var samePath = (left, right) => {
		  const trim = (value) => String(value || "").replace(/[\\/]+$/, "").toLowerCase();
		  return trim(left) === trim(right);
		};
		var showNotice = (message) => {
		  try {
		    if (typeof window.alert === "function") window.alert(message);
		  } catch (_error) {
		  }
		};
		var recordPendingDirectory = (directory) => {
		  setField("switchFailure", "");
		  setField("pendingDefaultDirectory", directory);
		};
		var pickDirectory = async () => {
		  const ui = workspaceService();
		  if (ui === void 0) throw new Error(t("wsUnavailable"));
		  const picked = await ui.pickDirectory();
		  if (picked === void 0 || picked === null || picked === "") return void 0;
		  const existing = findWorkspaceByPath(picked);
		  if (existing !== void 0 && String(existing.title).toLowerCase() === "default-workspace") {
		    setField("pendingDefaultDirectory", "");
		    setField("switchFailure", "");
		    showNotice(t("wsAlreadyDefault").replace("{path}", picked));
		    return void 0;
		  }
		  return picked;
		};
		var openDirectory = async (directory) => {
		  const ui = workspaceService();
		  if (ui === void 0) throw new Error(t("wsUnavailable"));
		  const existing = findWorkspaceByPath(directory);
		  if (existing !== void 0) {
		    await ui.openWorkspace(existing.workspaceId);
		    return;
		  }
		  const workspaces = workspaceCollectionService();
		  if (workspaces && typeof workspaces.create === "function") {
		    const result = await workspaces.create({ path: directory });
		    const workspaceId = result && typeof result === "object" ? typeof result.workspaceId === "string" ? result.workspaceId : result.ok === true && result.value && result.value.workspace ? result.value.workspace.workspaceId : void 0 : void 0;
		    if (workspaceId !== void 0) {
		      await ui.openWorkspace(workspaceId);
		      return;
		    }
		  }
		  throw new Error(t("wsOpenMissing").replace("{path}", directory));
		};
		var trashIcon = () => h(
		  "svg",
		  {
		    width: 14,
		    height: 14,
		    viewBox: "0 0 16 16",
		    fill: "none",
		    stroke: "currentColor",
		    strokeWidth: 1.2,
		    strokeLinecap: "round",
		    strokeLinejoin: "round",
		    style: { flex: "none", marginRight: "8px" }
		  },
		  h("path", { d: "M2.5 4.5h11" }),
		  h("path", { d: "M6 4.5V3.2h4V4.5" }),
		  h("path", { d: "M4.1 4.5l.7 8.3h6.4l.7-8.3" }),
		  h("path", { d: "M6.6 6.9v3.6" }),
		  h("path", { d: "M9.4 6.9v3.6" })
		);
		var confirmAndDeleteSession = (sessionId, displayTitle) => {
		  if (!canDeleteSession(sessionId)) return void 0;
		  const label = typeof displayTitle === "string" && displayTitle !== "" ? displayTitle : String(sessionId);
		  let confirmed = false;
		  try {
		    confirmed = window.confirm(t("deleteConfirm").replace("{name}", label));
		  } catch (_error) {
		    confirmed = false;
		  }
		  if (!confirmed) return void 0;
		  const ui = workspaceService();
		  const mark = () => queueSessionDeletion(sessionId);
		  if (ui === void 0) {
		    mark();
		    return void 0;
		  }
		  const wasCurrent = sessionId === currentSessionId();
		  const nextId = wasCurrent ? siblingAfter(sessionId) : void 0;
		  const workspaceId = wasCurrent ? owningWorkspaceId(sessionId) : void 0;
		  return Promise.resolve(archiveSession(ui, sessionId, { stopActivity: true })).catch((error) => {
		    console.warn("dsh-settings-plus: \u5220\u9664\u4F1A\u8BDD\u65F6\u5F52\u6863\u5931\u8D25", error);
		  }).then(() => {
		    if (wasCurrent) focusAfterDeletion(ui, sessionId, nextId, workspaceId);
		    mark();
		  });
		};
		var deleteSessionActions = (target) => {
		  const sessionId = target === void 0 || target === null ? void 0 : target.sessionId;
		  if (typeof sessionId !== "string" || !canDeleteSession(sessionId)) return [];
		  return [{
		    id: "delete",
		    label: t("deleteItem"),
		    icon: { key: "workspace.delete" },
		    afterContent: true,
		    run: () => confirmAndDeleteSession(sessionId, target.displayTitle)
		  }];
		};
		var moveSessionActions = (target) => {
		  const sessionId = target === void 0 || target === null ? void 0 : target.sessionId;
		  if (typeof sessionId !== "string" || sessionId === "") return [];
		  const targets = movableWorkspaceTargets(sessionId);
		  if (targets.length === 0) return [];
		  return [{
		    id: "move",
		    label: t("moveItem"),
		    icon: { key: "dsh-settings-plus.move" },
		    afterContent: true,
		    children: targets.map((item) => ({
		      id: `move:${item.workspaceId}`,
		      label: workspaceDisplayName(item),
		      run: () => queueSessionMove(sessionId, item.workspaceId, item.path, workspaceDisplayName(item))
		    }))
		  }];
		};
		var sessionContextActions = (target) => [
		  ...moveSessionActions(target),
		  ...deleteSessionActions(target)
		];
		function DeleteSessionItem({ sessionId, displayTitle, useMenuOpenState }) {
		  const [, setMenuOpen] = useMenuOpenState();
		  if (!canDeleteSession(sessionId)) return null;
		  const onSelect = () => {
		    setMenuOpen(false);
		    confirmAndDeleteSession(sessionId, displayTitle);
		  };
		  const lib = primitives();
		  const Icon = lib === void 0 ? void 0 : lib.IconTrashOutlineRegular;
		  const icon = typeof Icon === "function" ? h(Icon, { size: 14 }) : trashIcon();
		  if (lib !== void 0 && typeof lib.MenuItemButton === "function") {
		    return h(lib.MenuItemButton, { icon, onSelect }, t("deleteItem"));
		  }
		  return h("button", {
		    type: "button",
		    role: "menuitem",
		    style: menuItemStyle,
		    onClick: onSelect
		  }, icon, h("span", null, t("deleteItem")));
		}

		// src/client/settings-ui.js
		var useWorkspaceSnapshot = () => {
		  const [, force] = import_react.default.useReducer((value) => value + 1, 0);
		  import_react.default.useEffect(() => {
		    const stops = [];
		    const listen = (store) => {
		      if (store === void 0 || typeof store.subscribe !== "function") return;
		      try {
		        stops.push(store.subscribe(force));
		      } catch (_error) {
		      }
		    };
		    const workspaces = workspaceCollectionService();
		    if (workspaces !== void 0) listen(workspaces.list);
		    const sessions = sessionService();
		    if (sessions !== void 0) listen(sessions.list);
		    return () => {
		      for (const stop of stops) {
		        try {
		          stop();
		        } catch (_error) {
		        }
		      }
		    };
		  }, []);
		};
		var rowStyle = { display: "flex", alignItems: "center", gap: "8px", padding: "16px 0" };
		var textStyle = { display: "flex", flexDirection: "column", flex: "1", gap: "4px", minWidth: "0" };
		var titleStyle = { color: "var(--dsw-alias-label-primary)", fontSize: "14px", fontWeight: 400, lineHeight: "22px" };
		var descStyle = { color: "var(--dsw-alias-label-tertiary)", fontSize: "12px", fontWeight: 400, lineHeight: "18px" };
		var buttonStyle = { borderRadius: "var(--dsw-radius-md)", background: "var(--dsw-alias-bg-module-platform)", height: "36px", color: "var(--dsw-alias-label-primary)", cursor: "pointer", border: "none", padding: "0 14px", fontFamily: "inherit", fontSize: "14px", lineHeight: "22px" };
		var rowButtonStyle = { borderRadius: "var(--dsw-radius-md)", height: "36px", color: "var(--dsw-alias-label-primary)", cursor: "pointer", border: "none", padding: "0 14px", fontFamily: "inherit", fontSize: "14px", lineHeight: "22px", flex: "none" };
		var overlayStyle = { position: "fixed", inset: "0", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.32)" };
		var dialogStyle = { width: "min(460px, calc(100vw - 48px))", background: "var(--dsw-alias-bg-module-platform)", borderRadius: "var(--dsw-radius-lg)", padding: "20px", boxShadow: "0 12px 32px rgba(0,0,0,0.24)", display: "flex", flexDirection: "column", gap: "12px" };
		var dialogTitleStyle = { color: "var(--dsw-alias-label-primary)", fontSize: "15px", fontWeight: 600, lineHeight: "22px" };
		var dialogBodyStyle = { color: "var(--dsw-alias-label-secondary)", fontSize: "13px", lineHeight: "20px", whiteSpace: "pre-wrap", wordBreak: "break-all" };
		var dialogActionsStyle = { display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "4px" };
		var dialogSecondaryStyle = { ...buttonStyle, background: "transparent", border: "0.5px solid var(--dsw-alias-border-l2)" };
		var dialogPrimaryStyle = { ...buttonStyle, background: "var(--dsw-alias-label-primary)", color: "var(--dsw-alias-bg-module-platform)" };
		var SHORTCUT_OPTIONS = [
		  { id: "ctrlEnter", labelKey: "sendCtrl", descKey: "sendCtrlDesc" },
		  { id: "enter", labelKey: "sendEnter", descKey: "sendEnterDesc" }
		];
		var menuOptionStyle = { display: "flex", flexDirection: "column", gap: "2px", minWidth: "0", textAlign: "left" };
		var menuOptionTitleStyle = { color: "var(--dsw-alias-label-primary)", fontSize: "14px", lineHeight: "22px" };
		var menuOptionDescStyle = { color: "var(--dsw-alias-label-tertiary)", fontSize: "12px", lineHeight: "18px" };
		function ShortcutMenu({ lib, selected, options, onSelect }) {
		  const [open, setOpen] = import_react.default.useState(false);
		  const label = options.find((option) => option.id === selected)?.label ?? options[0].label;
		  const Chevron = lib.IconChevronDownOutlineRegular;
		  const icon = typeof Chevron === "function" ? h(Chevron, { "aria-hidden": "true", style: { flex: "none" } }) : h("span", { "aria-hidden": "true", style: { flex: "none" } }, "\u25BE");
		  const items = options.map((option) => ({
		    id: option.id,
		    label: h(
		      "span",
		      { "data-dsh-settings-plus-option": option.id, style: menuOptionStyle },
		      h("span", { style: menuOptionTitleStyle }, option.label),
		      h("span", { style: menuOptionDescStyle }, option.description)
		    )
		  }));
		  return h(lib.Menu, {
		    open,
		    onClose: () => setOpen(false),
		    items,
		    selectedId: selected,
		    onSelect: (id) => {
		      setOpen(false);
		      onSelect(id);
		    },
		    align: "end",
		    portal: true,
		    anchor: h("button", {
		      type: "button",
		      "data-dsh-settings-plus-selector": "",
		      "aria-haspopup": "menu",
		      "aria-expanded": open,
		      onClick: () => setOpen((value) => !value)
		    }, label, icon)
		  });
		}
		function SendShortcutRow() {
		  useExternal();
		  const selected = state.sendShortcut === "enter" ? "enter" : "ctrlEnter";
		  const options = SHORTCUT_OPTIONS.map((option) => ({
		    id: option.id,
		    label: t(option.labelKey),
		    description: t(option.descKey)
		  }));
		  const choose = (id) => setField("sendShortcut", id === "enter" ? "enter" : "ctrlEnter");
		  const lib = primitives();
		  const control = lib !== void 0 && typeof lib.Menu === "function" ? h(ShortcutMenu, { lib, selected, options, onSelect: choose }) : h("select", {
		    value: selected,
		    style: { ...buttonStyle, paddingRight: "8px" },
		    onChange: (event) => choose(event.target.value)
		  }, options.map((option) => h("option", { value: option.id }, `${option.label} \xB7 ${option.description}`)));
		  return h(
		    "div",
		    { "data-dsh-settings-plus-row": "", style: rowStyle },
		    h(
		      "div",
		      { "data-dsh-settings-plus-row-text": "", style: textStyle },
		      h("div", { style: titleStyle }, t("sendTitle")),
		      h("div", { style: descStyle }, t("sendDesc"))
		    ),
		    control
		  );
		}
		function WorkspaceRow() {
		  useExternal();
		  useWorkspaceSnapshot();
		  const [busy, setBusy] = import_react.default.useState(false);
		  const [failure, setFailure] = import_react.default.useState("");
		  const [choice, setChoice] = import_react.default.useState("");
		  const current = defaultWorkspace();
		  const pending = state.pendingDefaultDirectory;
		  const pendingWorkspace = pending === "" ? void 0 : findWorkspaceByPath(pending);
		  const pendingIsDefault = pendingWorkspace !== void 0 && String(pendingWorkspace.title).toLowerCase() === "default-workspace";
		  const applied = pending !== "" && (pendingIsDefault || samePath(state.defaultWorkspaceDirectory, pending));
		  import_react.default.useEffect(() => {
		    if (!applied) return;
		    const resolved = pendingWorkspace !== void 0 ? pendingWorkspace.path : pending;
		    setField("defaultWorkspaceDirectory", resolved);
		    setField("pendingDefaultDirectory", "");
		    if (state.switchFailure !== "") setField("switchFailure", "");
		  }, [applied, pending, pendingWorkspace === void 0 ? "" : pendingWorkspace.path]);
		  const directory = applied ? pendingWorkspace !== void 0 ? pendingWorkspace.path : pending : pending !== "" ? pending : current !== void 0 ? current.path : state.defaultWorkspaceDirectory;
		  const leftover = pendingMigrationCount();
		  const run = (action) => {
		    if (busy) return;
		    setBusy(true);
		    setFailure("");
		    Promise.resolve().then(action).catch((reason) => {
		      setFailure(reason instanceof Error ? reason.message : String(reason));
		    }).then(() => setBusy(false));
		  };
		  const choose = (action) => run(async () => {
		    const next = await action();
		    if (typeof next === "string" && next !== "") setChoice(next);
		  });
		  const switchFailure = state.switchFailure === "" ? "" : t("wsSwitchFailed").replace("{reason}", state.switchFailure);
		  const base = failure !== "" ? t("wsFailed") + failure : switchFailure !== "" ? switchFailure : directory === "" ? t("wsUnset") : directory;
		  const summary = pending !== "" && !applied ? switchFailure !== "" ? switchFailure : `${t("wsPending").replace("{path}", directory)}` : leftover > 0 ? `${base} \xB7 ${t("wsMigrating").replace("{count}", String(leftover))}` : base;
		  const dialog = choice === "" ? null : h(
		    "div",
		    { style: overlayStyle },
		    h(
		      "div",
		      { style: dialogStyle, role: "dialog", "aria-modal": "true" },
		      h("div", { style: dialogTitleStyle }, t("wsDialogTitle")),
		      h("div", { style: dialogBodyStyle }, t("wsDialogBody").replace("{path}", choice)),
		      h(
		        "div",
		        { style: dialogActionsStyle },
		        h("button", { type: "button", style: dialogSecondaryStyle, onClick: () => setChoice("") }, t("wsDialogCancel")),
		        h("button", {
		          type: "button",
		          style: dialogPrimaryStyle,
		          onClick: () => {
		            const directory2 = choice;
		            setChoice("");
		            recordPendingDirectory(directory2);
		          }
		        }, t("wsDialogConfirm"))
		      )
		    )
		  );
		  return h(
		    "div",
		    { "data-dsh-settings-plus-row": "", style: rowStyle },
		    h(
		      "div",
		      { "data-dsh-settings-plus-row-text": "", style: textStyle },
		      h("div", { style: titleStyle }, t("wsTitle")),
		      h("div", { style: { ...descStyle, wordBreak: "break-all" } }, summary)
		    ),
		    h(
		      "div",
		      { style: { display: "flex", gap: "8px", flex: "none" } },
		      h("button", { type: "button", "data-dsh-settings-plus-button": "", style: rowButtonStyle, disabled: busy, onClick: () => choose(pickDirectory) }, t("wsChoose")),
		      directory === "" ? null : h("button", { type: "button", "data-dsh-settings-plus-button": "", style: rowButtonStyle, disabled: busy, onClick: () => choose(() => openDirectory(directory)) }, t("wsOpen"))
		    ),
		    dialog
		  );
		}
		function UngroupedRow() {
		  useExternal();
		  useWorkspaceSnapshot();
		  const [busy, setBusy] = import_react.default.useState(false);
		  const [failure, setFailure] = import_react.default.useState("");
		  const ids = ungroupedSessionIds();
		  const count = ids.length;
		  const run = () => {
		    if (busy) return;
		    const ui = workspaceService();
		    if (ui === void 0) {
		      setFailure(t("wsUnavailable"));
		      return;
		    }
		    setBusy(true);
		    setFailure("");
		    (async () => {
		      let firstFailure = "";
		      for (const id of ids) {
		        try {
		          await archiveSession(ui, id);
		        } catch (error) {
		          if (firstFailure === "") firstFailure = String(error && error.message ? error.message : error);
		        }
		      }
		      if (firstFailure !== "") setFailure(firstFailure);
		      setBusy(false);
		    })();
		  };
		  if (count === 0 && !busy && failure === "") return null;
		  const summary = failure === "" ? t("cleanupDesc").replace("{count}", String(count)) : t("cleanupFailed") + failure;
		  return h(
		    "div",
		    { "data-dsh-settings-plus-row": "", style: rowStyle },
		    h(
		      "div",
		      { "data-dsh-settings-plus-row-text": "", style: textStyle },
		      h("div", { style: titleStyle }, t("cleanupTitle")),
		      h("div", { style: { ...descStyle, wordBreak: "break-word" } }, summary)
		    ),
		    h(
		      "div",
		      { style: { display: "flex", gap: "8px", flex: "none" } },
		      h(
		        "button",
		        { type: "button", "data-dsh-settings-plus-button": "", style: rowButtonStyle, disabled: busy || count === 0, onClick: run },
		        busy ? t("cleanupBusy") : `${t("cleanupAction")}\uFF08${count}\uFF09`
		      )
		    )
		  );
		}
		function Toggle({ checked, onChange, label }) {
		  const on = checked === true;
		  const lib = primitives();
		  if (lib !== void 0 && typeof lib.Switch === "function") {
		    return h(lib.Switch, { checked: on, onChange, label });
		  }
		  return h("button", {
		    type: "button",
		    role: "switch",
		    "aria-checked": on ? "true" : "false",
		    "aria-label": label,
		    onClick: () => onChange(!on),
		    "data-dsh-settings-plus-toggle": ""
		  }, h("span", { "aria-hidden": "true" }));
		}
		function RememberWindowRow() {
		  useExternal();
		  return h(
		    "div",
		    { "data-dsh-settings-plus-row": "", style: rowStyle },
		    h(
		      "div",
		      { "data-dsh-settings-plus-row-text": "", style: textStyle },
		      h("div", { style: titleStyle }, t("rememberWindowTitle")),
		      h("div", { style: descStyle }, t("rememberWindowDesc"))
		    ),
		    h(Toggle, {
		      checked: state.rememberWindow,
		      onChange: (value) => setField("rememberWindow", value),
		      label: t("rememberWindowTitle")
		    })
		  );
		}
		function RememberSettingsSizeRow() {
		  useExternal();
		  return h(
		    "div",
		    { "data-dsh-settings-plus-row": "", style: rowStyle },
		    h(
		      "div",
		      { "data-dsh-settings-plus-row-text": "", style: textStyle },
		      h("div", { style: titleStyle }, t("rememberSettingsSizeTitle")),
		      h("div", { style: descStyle }, t("rememberSettingsSizeDesc"))
		    ),
		    h(Toggle, {
		      checked: state.rememberSettingsSize,
		      onChange: (value) => setField("rememberSettingsSize", value),
		      label: t("rememberSettingsSizeTitle")
		    })
		  );
		}
		function HideDeepSeekRow() {
		  useExternal();
		  return h(
		    "div",
		    { "data-dsh-settings-plus-row": "", style: rowStyle },
		    h(
		      "div",
		      { "data-dsh-settings-plus-row-text": "", style: textStyle },
		      h("div", { style: titleStyle }, t("hideDeepSeekTitle")),
		      h("div", { style: descStyle }, t("hideDeepSeekDesc"))
		    ),
		    h(Toggle, {
		      checked: state.hideDeepSeekModel,
		      onChange: (value) => setField("hideDeepSeekModel", value),
		      label: t("hideDeepSeekTitle")
		    })
		  );
		}
		var deepSeekObserver = null;
		var deepSeekHideStyle = null;
		var hiddenDeepSeekCards = /* @__PURE__ */ new Set();
		var ensureDeepSeekHideStyle = () => {
		  if (deepSeekHideStyle !== null) return;
		  try {
		    const style = document.createElement("style");
		    style.dataset.pluginCss = "dsh-settings-plus-hide-deepseek";
		    style.textContent = "li[class*='rowCard'],li[class*='setupCard']{visibility:hidden}";
		    document.head.appendChild(style);
		    deepSeekHideStyle = style;
		  } catch (_error) {
		    deepSeekHideStyle = null;
		  }
		};
		var removeDeepSeekHideStyle = () => {
		  try {
		    if (deepSeekHideStyle !== null) deepSeekHideStyle.remove();
		  } catch (_error) {
		  }
		  deepSeekHideStyle = null;
		};
		var restoreDeepSeekCards = () => {
		  removeDeepSeekHideStyle();
		  try {
		    for (const card of document.querySelectorAll("li[class*='rowCard'], li[class*='setupCard']")) {
		      try {
		        card.style.visibility = "";
		      } catch (_error) {
		      }
		    }
		  } catch (_error) {
		  }
		  for (const card of hiddenDeepSeekCards) {
		    try {
		      card.style.display = card.dataset.dshSettingsPlusDisplay || "";
		      delete card.dataset.dshSettingsPlusDisplay;
		    } catch (_error) {
		    }
		  }
		  hiddenDeepSeekCards.clear();
		};
		var applyDeepSeekVisibility = () => {
		  if (state.hideDeepSeekModel !== true) {
		    restoreDeepSeekCards();
		    return;
		  }
		  ensureDeepSeekHideStyle();
		  try {
		    for (const card of document.querySelectorAll("li[class*='rowCard'], li[class*='setupCard']")) {
		      const isAccount = card.querySelector("[class*='accountStatus']") !== null;
		      const name = card.querySelector("span[class*='rowName']");
		      let target = false;
		      if (!isAccount) {
		        if (name !== null && name.textContent.trim() === "DeepSeek") {
		          target = true;
		        } else {
		          const text = card.textContent || "";
		          if (text.includes("DeepSeek") && !text.includes("\u8D26\u53F7")) target = true;
		        }
		      }
		      if (target) {
		        if (!hiddenDeepSeekCards.has(card)) {
		          card.dataset.dshSettingsPlusDisplay = card.style.display || "";
		          hiddenDeepSeekCards.add(card);
		        }
		        card.style.display = "none";
		        card.style.visibility = "hidden";
		      } else {
		        card.style.visibility = "visible";
		      }
		    }
		  } catch (_error) {
		  }
		};
		var installDeepSeekVisibility = () => {
		  applyDeepSeekVisibility();
		  if (deepSeekObserver !== null) return;
		  try {
		    deepSeekObserver = new MutationObserver(() => applyDeepSeekVisibility());
		    deepSeekObserver.observe(document.body, { childList: true, subtree: true });
		  } catch (_error) {
		    deepSeekObserver = null;
		  }
		};
		var settingsSectionStyle = { display: "flex", flexDirection: "column", gap: "28px", width: "100%", minWidth: "0", padding: "8px 0", color: "var(--dsw-alias-label-primary)" };
		var settingsTitleRowStyle = { display: "flex", alignItems: "baseline", gap: "8px", margin: "0 0 -4px" };
		var settingsTitleStyle = { margin: "0", fontSize: "18px", lineHeight: "28px", fontWeight: 500 };
		var settingsVersionStyle = { color: "var(--dsw-alias-label-tertiary)", fontSize: "12px", lineHeight: "18px", fontWeight: 400 };
		var settingsGroupStyle = { display: "flex", flexDirection: "column", gap: "10px", minWidth: "0" };
		var settingsGroupTitleStyle = { margin: "0", fontSize: "13px", lineHeight: "22px", fontWeight: 500, color: "var(--dsw-alias-label-primary)" };
		var settingsCardStyle = { minWidth: "0", padding: "0 16px", border: "0.5px solid var(--dsw-alias-settings-card-stroke)", borderRadius: "var(--dsw-radius-xl)", background: "var(--dsw-alias-settings-card-fill)" };
		function SettingsGroup({ title, children }) {
		  const headingId = import_react.default.useId();
		  return h(
		    "section",
		    { "data-dsh-settings-plus-group": "", "aria-labelledby": headingId, style: settingsGroupStyle },
		    h("h3", { id: headingId, style: settingsGroupTitleStyle }, title),
		    h("div", { "data-dsh-settings-plus-card": "", style: settingsCardStyle }, children)
		  );
		}
		function SettingsGroups() {
		  return h(
		    import_react.default.Fragment,
		    null,
		    h(
		      SettingsGroup,
		      { title: t("groupInteraction") },
		      h(SendShortcutRow),
		      h(WorkspaceRow),
		      h(UngroupedRow)
		    ),
		    h(
		      SettingsGroup,
		      { title: t("groupWindow") },
		      h(RememberWindowRow),
		      h(RememberSettingsSizeRow),
		      h(HideDeepSeekRow)
		    )
		  );
		}
		function SettingsSection() {
		  useExternal();
		  return h(
		    "div",
		    { "data-dsh-settings-plus-settings": "", style: settingsSectionStyle },
		    h(
		      "div",
		      { style: settingsTitleRowStyle },
		      h("h2", { style: settingsTitleStyle }, t("pluginGroupTitle")),
		      h("span", { style: settingsVersionStyle }, `v${PLUGIN_VERSION}`)
		    ),
		    h(SettingsGroups)
		  );
		}
		function BundleConfig() {
		  return h(
		    "div",
		    { "data-dsh-settings-plus-settings": "", style: settingsSectionStyle },
		    h(SettingsGroups)
		  );
		}
		var disposeDeepSeekVisibility = () => {
		  if (deepSeekObserver !== null) {
		    try {
		      deepSeekObserver.disconnect();
		    } catch (_error) {
		    }
		    deepSeekObserver = null;
		  }
		  restoreDeepSeekCards();
		};

		// src/client/settings-resize.js
		var SETTINGS_MIN_WIDTH = 640;
		var SETTINGS_MIN_HEIGHT = 480;
		var SETTINGS_VIEWPORT_MARGIN = 24;
		var SETTINGS_RESIZING_ATTRIBUTE = "data-dsh-settings-plus-resizing";
		var SETTINGS_DIALOG_SELECTOR = '[data-shortcut-modal="settings"]';
		var activeSettingsPanel = null;
		var pendingSettingsSize = null;
		var settingsSizeProbe = null;
		var sameSettingsSize = (left, right) => left !== null && right !== null && left !== void 0 && right !== void 0 && left.width === right.width && left.height === right.height;
		var clampSettingsValue = (value, minimum, maximum) => Math.min(maximum, Math.max(minimum, value));
		function settingsPageUsesFullscreenLayout() {
		  if (window.innerWidth >= 768) return false;
		  const root = document.documentElement;
		  if (root === null || root === void 0 || typeof root.hasAttribute !== "function" || typeof root.getAttribute !== "function") return false;
		  return !root.hasAttribute("data-windows-titlebar") && root.getAttribute("data-platform") !== "darwin";
		}
		function settingsViewportBounds(panel) {
		  const maxWidth = Math.max(1, window.innerWidth - SETTINGS_VIEWPORT_MARGIN * 2);
		  let maxHeight = Math.max(1, window.innerHeight - SETTINGS_VIEWPORT_MARGIN * 2);
		  try {
		    if (settingsSizeProbe === null || settingsSizeProbe.parentElement === null) {
		      const probe = document.createElement("div");
		      probe.setAttribute("aria-hidden", "true");
		      probe.setAttribute("data-dsh-settings-plus-size-probe", "");
		      probe.style.cssText = "position:fixed;left:-10000px;top:0;width:0;height:calc(100vh - 2 * max(24px, var(--dsh-frame-overlay-top, 24px)));visibility:hidden;pointer-events:none;box-sizing:border-box";
		      document.body.appendChild(probe);
		      settingsSizeProbe = probe;
		    }
		    const measured = settingsSizeProbe.getBoundingClientRect().height;
		    if (Number.isFinite(measured) && measured > 0) maxHeight = measured;
		  } catch (_error) {
		  }
		  return {
		    minWidth: Math.min(SETTINGS_MIN_WIDTH, Math.floor(maxWidth)),
		    minHeight: Math.min(SETTINGS_MIN_HEIGHT, Math.floor(maxHeight)),
		    maxWidth,
		    maxHeight
		  };
		}
		function applySettingsInlineSize(panel, width, height) {
		  panel.style.width = `${Math.round(width)}px`;
		  panel.style.height = `${Math.round(height)}px`;
		}
		function clearSettingsInlineSize(panel) {
		  try {
		    panel.style.width = "";
		    panel.style.height = "";
		  } catch (_error) {
		  }
		}
		function applyStoredSettingsSize(panel) {
		  if (panel === null || panel === void 0) return;
		  if (activeSettingsPanel !== null && activeSettingsPanel.panel === panel && activeSettingsPanel.drag !== null) return;
		  if (settingsPageUsesFullscreenLayout()) {
		    clearSettingsInlineSize(panel);
		    return;
		  }
		  const stored = state.rememberSettingsSize === true ? pendingSettingsSize !== null ? pendingSettingsSize : state.settingsSize : null;
		  if (stored === null) {
		    clearSettingsInlineSize(panel);
		    return;
		  }
		  const bounds = settingsViewportBounds(panel);
		  applySettingsInlineSize(
		    panel,
		    clampSettingsValue(stored.width, bounds.minWidth, bounds.maxWidth),
		    clampSettingsValue(stored.height, bounds.minHeight, bounds.maxHeight)
		  );
		}
		function currentSettingsPanelSize(panel) {
		  try {
		    const rect = panel.getBoundingClientRect();
		    if (rect !== null && rect !== void 0 && rect.width > 0 && rect.height > 0) {
		      return { width: Math.round(rect.width), height: Math.round(rect.height) };
		    }
		  } catch (_error) {
		  }
		  const width = parseFloat(panel.style.width);
		  const height = parseFloat(panel.style.height);
		  return Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0 ? { width: Math.round(width), height: Math.round(height) } : null;
		}
		function persistSettingsSize(width, height) {
		  if (state.rememberSettingsSize !== true) return;
		  const next = normalizeSettingsSize({ width, height });
		  if (next === null || sameSettingsSize(pendingSettingsSize, next)) return;
		  if (pendingSettingsSize === null && sameSettingsSize(state.settingsSize, next)) return;
		  pendingSettingsSize = next;
		  setField("settingsSize", next);
		}
		function installSettingsResize() {
		  if (typeof document === "undefined" || document.body === null || document.body === void 0) return () => {
		  };
		  let rememberWasOn = state.rememberSettingsSize;
		  const removeResizingStyle = () => {
		    try {
		      document.documentElement.removeAttribute(SETTINGS_RESIZING_ATTRIBUTE);
		    } catch (_error) {
		    }
		  };
		  const finishDrag = (record, commit) => {
		    if (record.drag === null) return;
		    const finished = record.drag;
		    record.drag = null;
		    try {
		      if (typeof record.handle.hasPointerCapture !== "function" || record.handle.hasPointerCapture(finished.pointerId)) {
		        if (typeof record.handle.releasePointerCapture === "function") record.handle.releasePointerCapture(finished.pointerId);
		      }
		    } catch (_error) {
		    }
		    removeResizingStyle();
		    if (commit && finished.moved) persistSettingsSize(finished.width, finished.height);
		  };
		  const detach = () => {
		    const record = activeSettingsPanel;
		    if (record === null) return;
		    finishDrag(record, false);
		    activeSettingsPanel = null;
		    removeResizingStyle();
		    const handle = record.handle;
		    handle.removeEventListener("pointerdown", onPointerDown);
		    handle.removeEventListener("pointermove", onPointerMove);
		    handle.removeEventListener("pointerup", onPointerUp);
		    handle.removeEventListener("pointercancel", onPointerCancel);
		    handle.removeEventListener("lostpointercapture", onPointerLostCapture);
		    handle.removeEventListener("keydown", onHandleKeyDown);
		    if (handle.parentElement === record.panel) record.panel.removeChild(handle);
		    clearSettingsInlineSize(record.panel);
		  };
		  function onPointerDown(event) {
		    const record = activeSettingsPanel;
		    if (record === null || record.drag !== null) return;
		    if (event.button !== void 0 && event.button !== 0) return;
		    if (event.isPrimary === false) return;
		    const rect = record.panel.getBoundingClientRect();
		    const bounds = settingsViewportBounds(record.panel);
		    const width = clampSettingsValue(Math.round(rect.width), bounds.minWidth, bounds.maxWidth);
		    const height = clampSettingsValue(Math.round(rect.height), bounds.minHeight, bounds.maxHeight);
		    record.drag = {
		      pointerId: event.pointerId,
		      startX: event.clientX,
		      startY: event.clientY,
		      startWidth: width,
		      startHeight: height,
		      width,
		      height,
		      moved: false
		    };
		    applySettingsInlineSize(record.panel, width, height);
		    try {
		      if (typeof record.handle.setPointerCapture === "function") record.handle.setPointerCapture(event.pointerId);
		      if (typeof record.handle.focus === "function") record.handle.focus({ preventScroll: true });
		    } catch (_error) {
		    }
		    try {
		      document.documentElement.setAttribute(SETTINGS_RESIZING_ATTRIBUTE, "true");
		    } catch (_error) {
		    }
		    if (typeof event.preventDefault === "function") event.preventDefault();
		    if (typeof event.stopPropagation === "function") event.stopPropagation();
		  }
		  function onPointerMove(event) {
		    const record = activeSettingsPanel;
		    if (record === null || record.drag === null || event.pointerId !== record.drag.pointerId) return;
		    const bounds = settingsViewportBounds(record.panel);
		    const width = clampSettingsValue(Math.round(record.drag.startWidth + (event.clientX - record.drag.startX) * 2), bounds.minWidth, bounds.maxWidth);
		    const height = clampSettingsValue(Math.round(record.drag.startHeight + (event.clientY - record.drag.startY) * 2), bounds.minHeight, bounds.maxHeight);
		    if (width !== record.drag.width || height !== record.drag.height) {
		      record.drag.width = width;
		      record.drag.height = height;
		      record.drag.moved = true;
		      applySettingsInlineSize(record.panel, width, height);
		    }
		    if (typeof event.preventDefault === "function") event.preventDefault();
		  }
		  function onPointerUp(event) {
		    const record = activeSettingsPanel;
		    if (record === null || record.drag === null || event.pointerId !== record.drag.pointerId) return;
		    finishDrag(record, true);
		    if (typeof event.preventDefault === "function") event.preventDefault();
		    if (typeof event.stopPropagation === "function") event.stopPropagation();
		  }
		  function onPointerCancel(event) {
		    const record = activeSettingsPanel;
		    if (record === null || record.drag === null || event.pointerId !== record.drag.pointerId) return;
		    finishDrag(record, true);
		  }
		  function onPointerLostCapture(event) {
		    const record = activeSettingsPanel;
		    if (record === null || record.drag === null || event.pointerId !== record.drag.pointerId) return;
		    finishDrag(record, true);
		  }
		  function onHandleKeyDown(event) {
		    const record = activeSettingsPanel;
		    if (record === null || record.drag !== null) return;
		    const key = event.key;
		    if (key !== "ArrowLeft" && key !== "ArrowRight" && key !== "ArrowUp" && key !== "ArrowDown") return;
		    if (event.altKey === true || event.ctrlKey === true || event.metaKey === true) return;
		    const current = currentSettingsPanelSize(record.panel);
		    if (current === null) return;
		    if (typeof event.preventDefault === "function") event.preventDefault();
		    if (typeof event.stopPropagation === "function") event.stopPropagation();
		    const step = event.shiftKey === true ? 64 : 16;
		    const bounds = settingsViewportBounds(record.panel);
		    let width = current.width;
		    let height = current.height;
		    if (key === "ArrowLeft") width -= step;
		    if (key === "ArrowRight") width += step;
		    if (key === "ArrowUp") height -= step;
		    if (key === "ArrowDown") height += step;
		    width = clampSettingsValue(width, bounds.minWidth, bounds.maxWidth);
		    height = clampSettingsValue(height, bounds.minHeight, bounds.maxHeight);
		    applySettingsInlineSize(record.panel, width, height);
		    persistSettingsSize(width, height);
		  }
		  const attach = (panel) => {
		    const handle = document.createElement("button");
		    handle.setAttribute("type", "button");
		    handle.setAttribute("data-dsh-settings-plus-resize-handle", "");
		    handle.setAttribute("aria-label", t("settingsResizeHandle"));
		    handle.setAttribute("title", t("settingsResizeHint"));
		    handle.addEventListener("pointerdown", onPointerDown);
		    handle.addEventListener("pointermove", onPointerMove);
		    handle.addEventListener("pointerup", onPointerUp);
		    handle.addEventListener("pointercancel", onPointerCancel);
		    handle.addEventListener("lostpointercapture", onPointerLostCapture);
		    handle.addEventListener("keydown", onHandleKeyDown);
		    panel.appendChild(handle);
		    activeSettingsPanel = { panel, handle, drag: null };
		    applyStoredSettingsSize(panel);
		  };
		  const sync = () => {
		    const panel = document.querySelector(SETTINGS_DIALOG_SELECTOR);
		    if (settingsPageUsesFullscreenLayout()) {
		      if (activeSettingsPanel !== null) detach();
		      return;
		    }
		    if (activeSettingsPanel !== null && activeSettingsPanel.panel === panel) return;
		    if (activeSettingsPanel !== null) detach();
		    if (panel !== null && panel !== void 0) attach(panel);
		  };
		  const onViewportResize = () => {
		    sync();
		    const record = activeSettingsPanel;
		    if (record === null) return;
		    const bounds = settingsViewportBounds(record.panel);
		    if (record.drag !== null) {
		      const width = clampSettingsValue(record.drag.width, bounds.minWidth, bounds.maxWidth);
		      const height = clampSettingsValue(record.drag.height, bounds.minHeight, bounds.maxHeight);
		      if (width !== record.drag.width || height !== record.drag.height) {
		        record.drag.width = width;
		        record.drag.height = height;
		        applySettingsInlineSize(record.panel, width, height);
		      }
		      return;
		    }
		    if (state.rememberSettingsSize === true) {
		      applyStoredSettingsSize(record.panel);
		      return;
		    }
		    const inlineWidth = parseFloat(record.panel.style.width);
		    const inlineHeight = parseFloat(record.panel.style.height);
		    if (Number.isFinite(inlineWidth) && Number.isFinite(inlineHeight)) {
		      applySettingsInlineSize(
		        record.panel,
		        clampSettingsValue(inlineWidth, bounds.minWidth, bounds.maxWidth),
		        clampSettingsValue(inlineHeight, bounds.minHeight, bounds.maxHeight)
		      );
		    }
		  };
		  const stopListening = subscribe(() => {
		    const remember = state.rememberSettingsSize === true;
		    if (remember !== rememberWasOn) {
		      rememberWasOn = remember;
		      if (!remember) {
		        pendingSettingsSize = null;
		        return;
		      }
		      if (activeSettingsPanel !== null && activeSettingsPanel.drag === null) {
		        const current = currentSettingsPanelSize(activeSettingsPanel.panel);
		        if (current !== null) persistSettingsSize(current.width, current.height);
		      }
		      return;
		    }
		    if (!remember || activeSettingsPanel === null || activeSettingsPanel.drag !== null) return;
		    if (pendingSettingsSize !== null) {
		      if (!sameSettingsSize(state.settingsSize, pendingSettingsSize)) return;
		      pendingSettingsSize = null;
		    }
		    applyStoredSettingsSize(activeSettingsPanel.panel);
		  });
		  let observer = null;
		  try {
		    observer = new MutationObserver(sync);
		    observer.observe(document.body, { childList: true, subtree: true });
		  } catch (_error) {
		    observer = null;
		  }
		  window.addEventListener("resize", onViewportResize);
		  sync();
		  return () => {
		    stopListening();
		    if (observer !== null) observer.disconnect();
		    window.removeEventListener("resize", onViewportResize);
		    detach();
		    pendingSettingsSize = null;
		    if (settingsSizeProbe !== null) {
		      try {
		        if (settingsSizeProbe.parentElement !== null) settingsSizeProbe.parentElement.removeChild(settingsSizeProbe);
		      } catch (_error) {
		      }
		      settingsSizeProbe = null;
		    }
		  };
		}

		// src/client/interactions.js
		var popupOpen = () => document.querySelector('[role="listbox"], [role="option"], [role="menu"]') !== null;
		var installKeyboard = () => {
		  const handler = (event) => {
		    try {
		      if (event.__dshSettingsPlus === true) return;
		      if (event.key !== "Enter" || event.altKey === true) return;
		      if (event.isComposing === true || event.keyCode === 229) return;
		      const target = event.target;
		      if (target === null || typeof target.closest !== "function") return;
		      if (target.closest("[data-composer-card]") === null) return;
		      if (target.isContentEditable !== true && target.closest("[contenteditable]") === null) return;
		      if (state.sendShortcut !== "ctrlEnter") return;
		      const ctrl = event.ctrlKey === true || event.metaKey === true;
		      if (ctrl && event.shiftKey === true) return;
		      if (popupOpen()) return;
		      event.preventDefault();
		      event.stopImmediatePropagation();
		      const synthetic = new KeyboardEvent("keydown", {
		        key: "Enter",
		        code: "Enter",
		        bubbles: true,
		        cancelable: true,
		        shiftKey: !ctrl,
		        ctrlKey: false,
		        metaKey: false,
		        altKey: false
		      });
		      Object.defineProperty(synthetic, "__dshSettingsPlus", { value: true });
		      target.dispatchEvent(synthetic);
		    } catch (error) {
		      console.warn("dsh-settings-plus: key handler failed", error);
		    }
		  };
		  document.addEventListener("keydown", handler, true);
		  return () => document.removeEventListener("keydown", handler, true);
		};
		var installHint = () => {
		  const span = document.createElement("span");
		  span.setAttribute("data-dsh-settings-plus-hint", "");
		  span.style.cssText = "flex:none;margin-right:2px;font-size:12px;line-height:20px;color:var(--dsw-alias-label-caption);white-space:nowrap;user-select:none;pointer-events:none";
		  let scheduled = false;
		  const render = () => {
		    scheduled = false;
		    try {
		      const text = state.sendShortcut === "ctrlEnter" ? isMac ? "\u2318 + Enter" : "Ctrl + Enter" : "Enter";
		      if (span.textContent !== text) span.textContent = text;
		      const card = document.querySelector("[data-composer-card]");
		      if (card === null) return;
		      const buttons = card.querySelectorAll("button");
		      if (buttons.length === 0) return;
		      const primary = buttons[buttons.length - 1];
		      if (primary === null || primary.parentElement === null) return;
		      if (span.parentElement !== primary.parentElement) primary.parentElement.insertBefore(span, primary);
		    } catch (_error) {
		    }
		  };
		  const schedule = () => {
		    if (scheduled) return;
		    scheduled = true;
		    requestAnimationFrame(render);
		  };
		  const observer = new MutationObserver(schedule);
		  observer.observe(document.body, { childList: true, subtree: true });
		  const unsubscribe = subscribe(schedule);
		  schedule();
		  return () => {
		    observer.disconnect();
		    unsubscribe();
		    if (span.parentElement !== null) span.parentElement.removeChild(span);
		  };
		};

		// src/client/styles.js
		var STYLE_TAG_ID = "dsh-settings-plus";
		var SELECTOR_CSS = [
		  "[data-dsh-settings-plus-selector]{border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-module-platform);height:36px;font:inherit;color:var(--dsw-alias-label-primary);cursor:pointer;border:none;align-items:center;gap:12px;padding:0 14px;font-size:14px;line-height:22px;display:inline-flex}",
		  "@media (hover:hover){[data-dsh-settings-plus-selector]:hover{background:var(--dsw-alias-interactive-bg-hover)}}",
		  "[data-dsh-settings-plus-button]{display:inline-flex;align-items:center;justify-content:center;gap:12px;box-sizing:border-box;height:36px;padding:0 14px;border:none;border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-primary);font:inherit;font-size:14px;line-height:22px;cursor:pointer}",
		  "@media (hover:hover){[data-dsh-settings-plus-button]:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}}",
		  "[data-dsh-settings-plus-button]:focus-visible,[data-dsh-settings-plus-selector]:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));outline-offset:2px}",
		  "[data-dsh-settings-plus-button]:disabled{opacity:.5;cursor:default}",
		  "[data-dsh-settings-plus-row-text]{padding-right:48px}",
		  "@media (max-width:767px){html:not([data-windows-titlebar]):not([data-platform='darwin']) [data-dsh-settings-plus-row-text]{padding-right:16px}}",
		  "[data-dsh-settings-plus-card] > [data-dsh-settings-plus-row] + [data-dsh-settings-plus-row]{border-top:0.5px solid var(--dsw-alias-border-l2)}",
		  "[data-dsh-settings-plus-toggle]{box-sizing:border-box;flex:0 0 auto;width:36px;height:20px;padding:2px;border:0;border-radius:999px;corner-shape:round;background:var(--dsw-alias-border-l3);cursor:pointer}",
		  "[data-dsh-settings-plus-toggle] > span{display:block;width:16px;height:16px;border-radius:50%;corner-shape:round;background:var(--dsw-alias-switch-thumb);transition:transform 120ms ease}",
		  "[data-dsh-settings-plus-toggle][aria-checked='true']{background:var(--dsw-alias-brand-primary)}",
		  "[data-dsh-settings-plus-toggle][aria-checked='true'] > span{background:var(--dsw-alias-label-primary-foreground);transform:translateX(16px)}",
		  "[data-dsh-settings-plus-toggle]:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));outline-offset:2px}",
		  "[data-dsh-settings-plus-resize-handle]{appearance:none;position:absolute;right:0;bottom:0;z-index:5;display:block;width:30px;height:30px;box-sizing:border-box;margin:0;padding:0;border:none;border-radius:0 0 var(--dsw-radius-panel) 0;background:transparent;color:var(--dsw-alias-label-tertiary);cursor:nwse-resize;touch-action:none;user-select:none;-webkit-user-select:none}",
		  "[data-dsh-settings-plus-resize-handle]::before{content:'';position:absolute;right:6px;bottom:6px;width:14px;height:14px;pointer-events:none;opacity:.8;background-image:linear-gradient(135deg,transparent 0 45%,currentColor 45% 55%,transparent 55% 100%),linear-gradient(135deg,transparent 0 45%,currentColor 45% 55%,transparent 55% 100%);background-size:100% 100%,58% 58%;background-position:center,right bottom;background-repeat:no-repeat}",
		  "@media (hover:hover){[data-dsh-settings-plus-resize-handle]:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover)}}",
		  "[data-dsh-settings-plus-resize-handle]:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-4px}",
		  "html[data-dsh-settings-plus-resizing],html[data-dsh-settings-plus-resizing] *{cursor:nwse-resize!important;user-select:none!important;-webkit-user-select:none!important}",
		  "[data-dsh-settings-plus-edit-hidden]{display:none!important}",
		  "[data-dsh-settings-plus-row-editing] > :not([data-dsh-settings-plus-edit-host]){display:none!important}",
		  "[data-dsh-settings-plus-edit-host]{display:block;width:100%}",
		  "[data-dsh-settings-plus-edit-resend]{appearance:none;display:inline-flex;align-items:center;justify-content:center;width:calc(28px + var(--dsh-content-font-delta, 0px));height:calc(28px + var(--dsh-content-font-delta, 0px));margin:0;padding:6px;border:none;border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer}",
		  "[data-dsh-settings-plus-edit-resend] svg{flex:none;width:calc(15px + var(--dsh-content-font-delta, 0px));height:calc(15px + var(--dsh-content-font-delta, 0px))}",
		  "@media (hover:hover){[data-dsh-settings-plus-edit-resend]:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}}",
		  "[data-dsh-settings-plus-edit-resend]:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px}",
		  "[data-dsh-settings-plus-edit-card]{box-sizing:border-box;position:relative;overflow:visible;display:flex;flex-direction:column;gap:12px;width:100%;max-width:100%;padding-top:8px;border:0;border-radius:var(--dsw-radius-panel);background:var(--dsw-specific-input-major);box-shadow:var(--dsw-elevation-soft);--dsw-elevation-stroke-color:var(--dsw-alias-border-l2);--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2);font-size:var(--dsh-content-font-size, 14px);line-height:calc(24px + var(--dsh-content-font-delta, 0px))}",
		  "[data-dsh-settings-plus-edit-card] textarea{box-sizing:border-box;display:block;width:100%;min-height:36px;max-height:var(--dsh-composer-text-max-height, 336px);resize:none;overflow-y:auto;margin:0;padding:4px 24px 0 14px;border:none;outline:none;background:transparent;color:var(--dsw-alias-label-primary);caret-color:var(--dsw-alias-state-business-primary);font:inherit;font-family:var(--dsw-font-family);line-height:inherit;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word}",
		  "[data-dsh-settings-plus-edit-card] textarea::placeholder{color:var(--dsw-alias-label-caption)}",
		  "[data-dsh-settings-plus-edit-toolbar]{display:flex;align-items:center;justify-content:space-between;gap:12px;min-width:0;padding:4px 8px 8px;flex-wrap:wrap}",
		  "[data-dsh-settings-plus-edit-tools]{display:flex;align-items:center;gap:12px;min-width:0}",
		  "[data-dsh-settings-plus-edit-add]{display:grid;place-items:center;flex:none;width:32px;height:32px;margin:0;padding:0;border:none;border-radius:999px;corner-shape:round;background:var(--dsw-specific-selector);color:var(--dsw-alias-label-primary);cursor:pointer}",
		  "@media (hover:hover){[data-dsh-settings-plus-edit-add]:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover-solid)}}",
		  "[data-dsh-settings-plus-edit-add]:disabled{opacity:.5;cursor:default}",
		  "[data-dsh-settings-plus-edit-add]:focus-visible{outline:var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));outline-offset:2px}",
		  "[data-dsh-settings-plus-edit-references]{box-sizing:border-box;display:flex;flex-direction:column;gap:1px;max-height:300px;overflow-y:auto;margin:0;padding:4px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg,12px);background:var(--dsw-specific-menu);box-shadow:var(--dsw-elevation-prominent,var(--dsw-elevation-soft));backdrop-filter:var(--dsw-menu-backdrop-filter);font-family:var(--dsw-font-family);color:var(--dsw-alias-label-primary);--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2)}",
		  "[data-dsh-settings-plus-edit-ref-section]{padding:6px 8px 2px;color:var(--dsw-alias-label-caption);font-size:12px;line-height:18px;font-weight:500}",
		  "[data-dsh-settings-plus-edit-ref-item]{appearance:none;box-sizing:border-box;display:flex;align-items:center;gap:8px;width:100%;min-width:0;min-height:32px;margin:0;padding:4px 8px;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:20px;text-align:left;cursor:pointer}",
		  "@media (hover:hover){[data-dsh-settings-plus-edit-ref-item]:hover{background:var(--dsw-alias-interactive-bg-hover)}}",
		  "[data-dsh-settings-plus-edit-ref-item][data-dsh-settings-plus-edit-ref-active]{background:var(--dsw-alias-interactive-bg-hover)}",
		  "[data-dsh-settings-plus-edit-ref-item]:focus-visible{outline:var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));outline-offset:-2px}",
		  "[data-dsh-settings-plus-edit-ref-icon]{display:inline-flex;align-items:center;justify-content:center;flex:none;width:16px;height:16px;color:var(--dsw-alias-label-tertiary)}",
		  "[data-dsh-settings-plus-edit-ref-name]{flex:none;min-width:0;max-width:60%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
		  "[data-dsh-settings-plus-edit-ref-parent]{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:right;color:var(--dsw-alias-label-caption);font-size:12px}",
		  "[data-dsh-settings-plus-edit-ref-empty]{padding:6px 8px;color:var(--dsw-alias-label-caption);font-size:13px;line-height:20px}",
		  "[data-dsh-settings-plus-edit-close]{position:absolute;top:-10px;right:-10px;z-index:6;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;margin:0;padding:0;border:none;border-radius:999px;corner-shape:round;background:var(--dsw-specific-selector);color:var(--dsw-alias-label-secondary);cursor:pointer;transition:background-color 100ms ease,color 100ms ease}",
		  "[data-dsh-settings-plus-edit-close] svg{display:block;flex:none}",
		  "@media (hover:hover){[data-dsh-settings-plus-edit-close]:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover-solid);color:var(--dsw-alias-label-primary)}}",
		  "@media (prefers-reduced-motion:reduce){[data-dsh-settings-plus-edit-close]{transition:none}}",
		  "[data-dsh-settings-plus-edit-close]:focus-visible{outline:var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));outline-offset:2px}",
		  "[data-dsh-settings-plus-edit-close]:disabled{opacity:.4;cursor:default}",
		  "[data-dsh-settings-plus-edit-send]{display:grid;place-items:center;flex:none;width:32px;height:32px;margin:0;padding:0;border:none;border-radius:999px;corner-shape:round;background:var(--dsw-alias-button-info-fill);color:var(--dsw-alias-label-on-color);cursor:pointer;transition:background-color 100ms ease}",
		  "@media (hover:hover){[data-dsh-settings-plus-edit-send]:hover:not(:disabled){background:var(--dsw-alias-button-info-hover)}}",
		  "[data-dsh-settings-plus-edit-send]:disabled{opacity:.4;cursor:default}",
		  "[data-dsh-settings-plus-edit-send]:focus-visible{outline:var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));outline-offset:2px}",
		  "[data-dsh-settings-plus-edit-spinner]{animation:dsh-settings-plus-edit-spin 800ms linear infinite}",
		  "@keyframes dsh-settings-plus-edit-spin{to{transform:rotate(360deg)}}",
		  "@media (prefers-reduced-motion:reduce){[data-dsh-settings-plus-edit-spinner]{animation-duration:2400ms}}"
		].join("");
		var installStyles = () => {
		  try {
		    if (typeof document === "undefined" || document.head === null || document.head === void 0) return () => {
		    };
		    const selector = 'style[data-plugin-css="' + STYLE_TAG_ID + '"]';
		    if (document.querySelector(selector) !== null) return () => {
		    };
		    const style = document.createElement("style");
		    style.setAttribute("data-plugin-css", STYLE_TAG_ID);
		    style.textContent = SELECTOR_CSS;
		    document.head.appendChild(style);
		    return () => {
		      if (style.parentElement !== null) style.parentElement.removeChild(style);
		    };
		  } catch (_error) {
		    return () => {
		    };
		  }
		};

		// src/client/index.js
		function apply(ctx) {
		  setContext(ctx);
		  setEditResendResultSettler(settleEditResendResults);
		  try {
		    const settingsScope = ctx.configForms.get(NAMESPACE);
		    setSettingsScope(settingsScope);
		    if (settingsScope && typeof settingsScope.subscribe === "function") settingsScope.subscribe(refresh);
		  } catch (error) {
		    console.warn("dsh-settings-plus: settings scope unavailable", error);
		  }
		  refresh();
		  clearOrphanedEditResendResults();
		  const stopEditResendObserver = installEditResendObserver();
		  ctx.effect(() => stopEditResendObserver, "dsh-settings-plus: in-place edit rows");
		  const stopDeepSeekVisibility = subscribe(() => applyDeepSeekVisibility());
		  installDeepSeekVisibility();
		  ctx.effect(() => () => {
		    stopDeepSeekVisibility();
		    disposeDeepSeekVisibility();
		  }, "dsh-settings-plus: DeepSeek settings row visibility");
		  const stopSettingsResize = installSettingsResize();
		  ctx.effect(() => stopSettingsResize, "dsh-settings-plus: settings page resize");
		  ctx.slots.inject("settings.section", () => ctx.slots.register({
		    name: "settings.section",
		    id: "dsh-settings-plus",
		    order: 30,
		    label: () => t("pluginGroupTitle")
		  }, SettingsSection));
		  ctx.slots.inject("plugins.bundle.config", () => ctx.slots.register({
		    name: "plugins.bundle.config",
		    key: "dsh-settings-plus"
		  }, BundleConfig));
		  ctx.slots.inject("settings.section.icon", () => ctx.slots.register({
		    name: "settings.section.icon",
		    id: "dsh-settings-plus"
		  }, () => h(
		    "svg",
		    {
		      width: 16,
		      height: 16,
		      viewBox: "0 0 16 16",
		      fill: "none",
		      stroke: "currentColor",
		      strokeWidth: 1.3,
		      strokeLinecap: "round",
		      strokeLinejoin: "round",
		      "aria-hidden": "true"
		    },
		    h("path", { d: "M8 1.8l1.1 1.3 1.7-.3.6 1.6 1.5.9-.6 1.6.6 1.6-1.5.9-.6 1.6-1.7-.3L8 14.2l-1.1-1.3-1.7.3-.6-1.6-1.5-.9.6-1.6-.6-1.6 1.5-.9.6-1.6 1.7.3z" }),
		    h("circle", { cx: 8, cy: 8, r: 2 })
		  )));
		  ctx.slots.inject("contextMenu.icon", () => ctx.slots.register({
		    name: "contextMenu.icon",
		    key: "dsh-settings-plus.move"
		  }, () => h(
		    "svg",
		    {
		      width: 16,
		      height: 16,
		      viewBox: "0 0 16 16",
		      fill: "none",
		      stroke: "currentColor",
		      strokeWidth: 1.3,
		      strokeLinecap: "round",
		      strokeLinejoin: "round",
		      style: { display: "block" },
		      "aria-hidden": "true"
		    },
		    h("path", { d: "M8 2.5v11M2.5 8h11M8 2.5l-2 2M8 2.5l2 2M13.5 8l-2-2M13.5 8l-2 2M8 13.5l-2-2M8 13.5l2-2M2.5 8l2-2M2.5 8l2 2" })
		  )));
		  const registerLegacyDelete = () => ctx.slots.inject("sidebar.workspaces.session.menu.item", () => ctx.slots.register({
		    name: "sidebar.workspaces.session.menu.item",
		    id: "dsh-settings-plus-delete-session",
		    order: 450
		  }, DeleteSessionItem));
		  const registerDeleteSession = () => {
		    if (ctx.contextMenus !== void 0 && typeof ctx.contextMenus.register === "function") {
		      try {
		        const unregister = ctx.contextMenus.register({
		          id: "session.delete",
		          target: "session",
		          order: 601,
		          observe: () => {
		            const sources = [];
		            const sessions = sessionService();
		            if (sessions !== void 0 && sessions.list !== void 0) sources.push(sessions.list);
		            const workspaces = workspaceCollectionService();
		            if (workspaces !== void 0 && workspaces.list !== void 0) sources.push(workspaces.list);
		            return sources;
		          },
		          resolve: sessionContextActions
		        });
		        ctx.effect(() => unregister, "dsh-settings-plus: delete session menu");
		        return;
		      } catch (error) {
		        console.warn("dsh-settings-plus: \u65E0\u6CD5\u6CE8\u518C\u5220\u9664\u4F1A\u8BDD\u83DC\u5355\u9879", error);
		      }
		    }
		    registerLegacyDelete();
		  };
		  registerDeleteSession();
		  ctx.slots.inject("conversation.chat.user-actions", () => ctx.slots.register({
		    name: "conversation.chat.user-actions",
		    id: "dsh-settings-plus-edit-resend",
		    order: 90
		  }, EditResendAction));
		  ctx.effect(() => installKeyboard(), "dsh-settings-plus: keyboard");
		  ctx.effect(() => installHint(), "dsh-settings-plus: hint");
		  ctx.effect(() => installStyles(), "dsh-settings-plus: styles");
		  const installPruning = () => ctx.effect(() => installRowPruning(), "dsh-settings-plus: deleted session rows");
		  if (typeof ctx.inject === "function") ctx.inject(["sessions"], installPruning);
		  else installPruning();
		}

		return module.exports;
	}
});
