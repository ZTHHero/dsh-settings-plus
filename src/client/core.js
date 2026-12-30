import React from "react";

let ReactDOM = null;
try {
	ReactDOM = require("react-dom");
} catch (_error) {
	ReactDOM = null;
}
const h = React.createElement;

/** Settings namespace equals this plugin's Loader entry id. */
const NAMESPACE = "dsh-settings-plus";
const PLUGIN_VERSION = "1.4.2";
/** Services this plugin depends on. */
const inject = ["slots", "configForms", "uiWorkspace", "sessions", "contextMenus", "conversation"];

const isMac = /mac/i.test(String(navigator.platform || navigator.userAgent || ""));
const isChinese = () => String(navigator.language || "").toLowerCase().indexOf("zh") === 0;

const TEXT = {
	zh: {
		sendTitle: "发送快捷键",
		sendDesc: "选择发送消息的按键；另一个按键用于换行",
		sendEnter: "Enter 发送",
		sendEnterDesc: "Shift+Enter 换行",
		sendCtrl: "Ctrl/Cmd+Enter 发送",
		sendCtrlDesc: "Enter 换行",
		wsTitle: "默认工作区目录",
		wsUnset: "未设置（当前使用首次自动创建的工作区）",
		wsChoose: "选择文件夹…",
		wsOpen: "打开",
		wsFailed: "无法使用该目录：",
		wsPrevious: "默认工作区（旧位置）",
		wsUnavailable: "工作区服务暂不可用",
		wsRenameFailed: "无法重命名工作区",
		wsMigrating: "旧默认工作区还有 {count} 个会话；下次退出应用时会再尝试迁移。",
		wsSwitchFailed: "上次切换没有完成：{reason}",
		wsOpenMissing: "找不到该工作区，也无法重新登记：{path}",
		wsDialogTitle: "更改默认工作区",
		wsDialogBody: "新的默认工作区目录：\n{path}\n\n确定后需重启应用才会生效：退出时会更新默认工作区目录。取消则保持原来的目录。",
		wsDialogConfirm: "确定",
		wsDialogCancel: "取消",
		wsAlreadyDefault: "这已经是当前的默认工作区目录：{path}",
		wsPending: "已记录：{path} · 重启应用后生效",
		cleanupTitle: "未分组会话",
		cleanupDesc: "有 {count} 个会话不属于任何工作区（删除工作区后它们会留在这里）。归档后侧边栏不再出现「未分组」，会话仍可在「已归档」中找回。",
		cleanupAction: "全部归档",
		cleanupBusy: "正在归档…",
		cleanupFailed: "归档失败：",
		deleteItem: "删除会话",
		deleteConfirm: "永久删除会话「{name}」？\n\n会话记录与日志会从磁盘删除，应用内无法恢复（「归档」只是隐藏，可从「已归档」找回）。",
		deleteFailed: "删除失败：",
		deleteUnavailable: "无法删除正在打开或运行中的会话",
		deleteDone: "已加入删除队列",
		moveItem: "移动到工作区",
		moveQueued: "已安排移动到「{name}」：退出 DSH 时执行，重启后生效",
		pluginGroupTitle: "设置增强",
		groupInteraction: "交互与工作区",
		groupWindow: "窗口与显示",
		defaultWorkspaceName: "默认工作区",
		rememberWindowTitle: "记住窗口位置和大小",
		rememberWindowDesc: "退出时记录当前窗口的位置和大小，下次启动直接按上次的位置和大小打开。关闭后不再记录或恢复。",
		rememberSettingsSizeTitle: "记录设置页大小",
		rememberSettingsSizeDesc: "拖动设置页右下角可调整大小。开启后下次打开设置会恢复上次的大小；关闭后不再记录或恢复，当前设置页仍可拖动调整。",
		settingsResizeHandle: "调整设置页大小",
		settingsResizeHint: "拖动以调整设置页大小；方向键微调，按住 Shift 加速",
		hideDeepSeekTitle: "隐藏设置中的 DeepSeek 选项",
		hideDeepSeekDesc: "在 设置 → 模型 中隐藏名为「DeepSeek」的提供方卡片，只保留「DeepSeek账号」。",
		editResend: "编辑",
		editResendSave: "重发",
		editResendClose: "关闭",
		editResendBusy: "正在重发…",
		editResendEditLabel: "编辑消息",
		editResendAddReference: "添加引用",
		editResendReferences: "引用文件、对话或插件",
		editResendRefFiles: "文件与文件夹",
		editResendRefSessions: "对话",
		editResendRefSubagents: "子智能体",
		editResendRefPlugins: "插件",
		editResendRefSearching: "正在搜索引用…",
		editResendRefEmpty: "没有匹配的引用",
		editResendFailed: "在原有消息上编辑并重发失败，请稍后再试"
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
		wsChoose: "Choose folder…",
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
		wsPending: "Recorded: {path} · applies after a restart",
		cleanupTitle: "Ungrouped sessions",
		cleanupDesc: "{count} sessions belong to no workspace (a removed workspace leaves them here). Archiving hides the Ungrouped group; the sessions stay recoverable under Archived.",
		cleanupAction: "Archive all",
		cleanupBusy: "Archiving…",
		cleanupFailed: "Archive failed: ",
		deleteItem: "Delete session",
		deleteConfirm: "Permanently delete \"{name}\"?\n\nThe session log is removed from disk and cannot be restored in the app (Archive only hides it, and Archived can be reopened).",
		deleteFailed: "Delete failed: ",
		deleteUnavailable: "Cannot delete a session that is open or running",
		deleteDone: "Queued for deletion",
		moveItem: "Move to workspace",
		moveQueued: "Queued: move to \"{name}\" when DSH exits; restart to apply",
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
		hideDeepSeekDesc: "Hide the provider card named \"DeepSeek\" under Settings → Models, keeping the DeepSeek account card.",
		editResend: "Edit",
		editResendSave: "Resend",
		editResendClose: "Close",
		editResendBusy: "Resending…",
		editResendEditLabel: "Edit message",
		editResendAddReference: "Add reference",
		editResendReferences: "Reference files, conversations, or plugins",
		editResendRefFiles: "Files & folders",
		editResendRefSessions: "Conversations",
		editResendRefSubagents: "Subagents",
		editResendRefPlugins: "Plugins",
		editResendRefSearching: "Searching references…",
		editResendRefEmpty: "No matching references",
		editResendFailed: "Couldn't edit and resend this message. Please try again."
	}
};
const t = (key) => (isChinese() ? TEXT.zh : TEXT.en)[key];

/* ------------------------------------------------------------ state */

let ctxRef = null;
let scope = null;
const state = { sendShortcut: "enter", defaultWorkspaceDirectory: "", pendingDefaultDirectory: "", switchFailure: "", deleteRequests: [], moveRequests: [], editResendRequests: [], editResendResults: [], rememberWindow: true, rememberSettingsSize: true, settingsSize: null, hideDeepSeekModel: false };

const getContext = () => ctxRef;
const setContext = (context) => { ctxRef = context === void 0 ? null : context; };
const getSettingsScope = () => scope;
const setSettingsScope = (nextScope) => { scope = nextScope === void 0 ? null : nextScope; };
let settleEditResults = () => {};
const setEditResendResultSettler = (settler) => {
	settleEditResults = typeof settler === "function" ? settler : () => {};
};
const listeners = new Set();
const subscribe = (fn) => {
	listeners.add(fn);
	return () => listeners.delete(fn);
};
const emit = () => {
	for (const fn of listeners) {
		try {
			fn();
		} catch (_error) {
			/* ignore a broken listener */
		}
	}
};
const refresh = () => {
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
		const editRequests = Array.isArray(value.editResendRequests)
			? value.editResendRequests.filter((request) => request !== null && typeof request === "object"
				&& typeof request.id === "string" && typeof request.sessionId === "string"
				&& typeof request.messageId === "string" && typeof request.text === "string")
			: [];
		const editResults = Array.isArray(value.editResendResults)
			? value.editResendResults.filter((result) => result !== null && typeof result === "object"
				&& typeof result.id === "string" && typeof result.ok === "boolean" && typeof result.error === "string"
				&& typeof result.turn === "number" && typeof result.newTurn === "number" && typeof result.replacementSeq === "number")
			: [];
		const movesKey = JSON.stringify(moves);
		const settingsSizeKey = settingsSize === null ? "" : `${settingsSize.width}x${settingsSize.height}`;
		const currentSettingsSizeKey = state.settingsSize === null ? "" : `${state.settingsSize.width}x${state.settingsSize.height}`;
		const editKey = JSON.stringify([editRequests, editResults]);
		const currentEditKey = JSON.stringify([state.editResendRequests, state.editResendResults]);
		if (next !== state.sendShortcut || directory !== state.defaultWorkspaceDirectory || pending !== state.pendingDefaultDirectory || failure !== state.switchFailure || queued.join("\u0000") !== state.deleteRequests.join("\u0000") || movesKey !== JSON.stringify(state.moveRequests) || editKey !== currentEditKey || remember !== state.rememberWindow || rememberSettingsSize !== state.rememberSettingsSize || settingsSizeKey !== currentSettingsSizeKey || hideDeepSeek !== state.hideDeepSeekModel) {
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
		/* ignore */
	}
};
const setField = (field, value) => {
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

const useExternal = () => {
	const [, force] = React.useReducer((value) => value + 1, 0);
	React.useEffect(() => subscribe(force), []);
	return state;
};

/** `@deepseek-ai/dsh-client-ui-primitives` is a baseline external of the Module Loader lane. */
const primitives = () => {
	try {
		return typeof require === "function" ? require("@deepseek-ai/dsh-client-ui-primitives") : void 0;
	} catch (_error) {
		return void 0;
	}
};

export {
	React, ReactDOM, h, NAMESPACE, PLUGIN_VERSION, inject, isMac, isChinese, TEXT, t, state, subscribe, emit, refresh, setField,
	normalizeSettingsSize, useExternal, primitives, getContext, setContext, getSettingsScope, setSettingsScope, setEditResendResultSettler
};
