window.__ModuleLoader__.load({
	id: "dsh-settings-plus",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;

		const React = require("react");
		let ReactDOM = null;
		try {
			ReactDOM = require("react-dom");
		} catch (_error) {
			ReactDOM = null;
		}
		const h = React.createElement;

		/** Settings namespace equals this plugin's Loader entry id. */
		const NAMESPACE = "dsh-settings-plus";
		const PLUGIN_VERSION = "1.4.1";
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
				editResendCancel: "取消",
				editResendBusy: "正在重发…",
				editResendEditLabel: "编辑消息",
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
				editResendCancel: "Cancel",
				editResendBusy: "Resending…",
				editResendEditLabel: "Edit message",
				editResendFailed: "Couldn't edit and resend this message. Please try again."
			}
		};
		const t = (key) => (isChinese() ? TEXT.zh : TEXT.en)[key];

		/* ------------------------------------------------------------ state */

		let ctxRef = null;
		let scope = null;
		const state = { sendShortcut: "enter", defaultWorkspaceDirectory: "", pendingDefaultDirectory: "", switchFailure: "", deleteRequests: [], moveRequests: [], editResendRequests: [], editResendResults: [], rememberWindow: true, rememberSettingsSize: true, settingsSize: null, hideDeepSeekModel: false };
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
				settleEditResendResults(editResults);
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

		/* -------------------------------------------------------- edit-resend */

		/** Pending in-place edit requests, resolved by the Host result channel. */
		const pendingEditResends = new Map();
		/** Persisted DOM presentation for edited messages (source log stays append-only). */
		const EDIT_MAPPING_STORAGE_KEY = "dsh-settings-plus.edit-resends.v1";
		const EDIT_HIDDEN_ATTRIBUTE = "data-dsh-settings-plus-edit-hidden";
		const EDIT_BUBBLE_ATTRIBUTE = "data-dsh-settings-plus-bubble-editing";
		let editMappings = [];
		try {
			const stored = typeof window !== "undefined" && window.localStorage ? window.localStorage.getItem(EDIT_MAPPING_STORAGE_KEY) : null;
			if (stored) {
				const parsed = JSON.parse(stored);
				if (Array.isArray(parsed)) editMappings = parsed.filter((mapping) => mapping !== null && typeof mapping === "object"
					&& typeof mapping.sessionId === "string" && typeof mapping.messageId === "string"
					&& typeof mapping.text === "string" && Number.isFinite(mapping.turn) && Number.isFinite(mapping.newTurn));
			}
		} catch (_error) {
			editMappings = [];
		}

		const findEditMapping = (sessionId, messageId) => editMappings.find((mapping) => mapping.sessionId === sessionId && mapping.messageId === messageId);

		const rememberEditMapping = (mapping) => {
			editMappings = editMappings.filter((item) => !(item.sessionId === mapping.sessionId && item.messageId === mapping.messageId));
			editMappings.push(mapping);
			if (editMappings.length > 100) editMappings = editMappings.slice(-100);
			try {
				if (typeof window !== "undefined" && window.localStorage && typeof window.localStorage.setItem === "function") {
					window.localStorage.setItem(EDIT_MAPPING_STORAGE_KEY, JSON.stringify(editMappings));
				}
			} catch (_error) {
				/* presentation only; the Host edit is authoritative */
			}
		};

		/** Plain text of a text-only prompt, or null when attachments/other blocks are present. */
		const editableTextOf = (content) => {
			if (!Array.isArray(content) || content.length === 0) return null;
			let text = "";
			for (const block of content) {
				if (block === null || typeof block !== "object" || block.type !== "text" || typeof block.text !== "string") return null;
				text += block.text;
			}
			return text.trim() === "" ? null : text;
		};

		/**
		* The editable text of one durable user message when it opened the latest
		* Turn and that Turn ended because the user stopped it. Returning a string
		* keeps the useChat selector's result primitive and stable.
		*/
		const stoppedEditableText = (chat, messageId) => {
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
				if (candidate !== null && typeof candidate === "object" && candidate.start !== void 0 && candidate.start !== null
					&& seq >= candidate.start.seq && (candidate.end === void 0 || candidate.end === null || seq <= candidate.end.seq)) {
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

		/** Latest Turn number when the user manually stopped it, otherwise 0. */
		const latestStoppedTurnNumber = (chat) => {
			const timeline = chat !== null && typeof chat === "object" ? chat.timeline : null;
			const order = timeline !== null && typeof timeline === "object" ? timeline.turnOrder : null;
			if (!Array.isArray(order) || order.length === 0 || typeof timeline.turns?.get !== "function") return 0;
			const turn = timeline.turns.get(order[order.length - 1]);
			if (turn === null || turn === void 0 || turn.status !== "closed" || turn.end === null || turn.end === void 0) return 0;
			const reason = turn.end.data?.reason;
			if (reason === void 0 || reason === null || reason.kind !== "aborted" || reason.reason?.kind !== "user") return 0;
			return typeof turn.turn === "number" ? turn.turn : 0;
		};

		/** Apply the edited text to this row's existing user-message bubble. */
		const applyEditTextToRow = (anchor, mapping) => {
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
				/* presentation best effort */
			}
		};

		/**
		* Hide the shadowed old Turn rows (keeping the edited user bubble) and the
		* empty continuation trigger in the new Turn. Scoped by the Conversation
		* session so equal Turn numbers in other conversations are untouched.
		*/
		const applyEditResendDom = () => {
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
				/* presentation best effort */
			}
		};

		/** Watch newly mounted Chat rows so the continuation trigger is hidden as it arrives. */
		const installEditResendObserver = () => {
			try {
				if (typeof document === "undefined" || document.body === null || typeof MutationObserver !== "function") return () => {};
				let queued = false;
				const schedule = () => {
					if (queued) return;
					queued = true;
					const run = () => { queued = false; applyEditResendDom(); };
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
					try { observer.disconnect(); } catch (_error) { /* already gone */ }
				};
			} catch (_error) {
				return () => {};
			}
		};

		const newEditRequestId = () => {
			try {
				if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
			} catch (_error) {
				/* use the fallback */
			}
			return `edit-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
		};

		const notifyEditResend = (text) => {
			try {
				const menus = ctxRef === null ? void 0 : ctxRef.get("contextMenus");
				if (menus !== void 0 && typeof menus.notify === "function") {
					menus.notify(text, false);
					return;
				}
			} catch (_error) {
				/* fall through to the browser alert */
			}
			try {
				if (typeof window !== "undefined" && typeof window.alert === "function") window.alert(text);
			} catch (_error) {
				/* no feedback surface available */
			}
		};

		/** Resolve pending edit requests whose Host result arrived, then clear those results. */
		function settleEditResendResults(results) {
			const consumed = new Set();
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

		const requestEditResend = (sessionId, messageId, text, replaceSeq) => {
			if (scope === null || scope === void 0 || typeof scope.set !== "function") return Promise.reject(new Error("settings scope unavailable"));
			const id = newEditRequestId();
			return new Promise((resolve, reject) => {
				const timer = setTimeout(() => {
					pendingEditResends.delete(id);
					reject(new Error("edit-resend result timed out"));
				}, 30000);
				pendingEditResends.set(id, { resolve, reject, timer });
				const requests = state.editResendRequests.filter((request) => request.id !== id);
				requests.push({
					id,
					sessionId,
					messageId,
					text,
					...(typeof replaceSeq === "number" && replaceSeq >= 0 ? { replaceSeq } : {})
				});
				if (!setField("editResendRequests", requests.slice(-10))) {
					clearTimeout(timer);
					pendingEditResends.delete(id);
					reject(new Error("settings scope unavailable"));
				}
			});
		};

		const editResendIcon = () => h("svg", {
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
			h("path", { d: "M9.6 3.9l2.5 2.5" }));

		/**
		* User-message action offered only on the primary prompt of the latest
		* user-stopped Turn. The pencil opens an inline editor on that same bubble;
		* resending replaces the stopped turn on the Session surface in place (no
		* new Session and no appended user bubble). The old log events stay behind
		* the replacement, and this client hides the shadowed rows.
		*/
		function EditResendAction(props) {
			const { sessionId, messageId, useChat, useSession, useInput, useSessions } = props;
			const anchorRef = React.useRef(null);
			const [editing, setEditing] = React.useState(false);
			const [draft, setDraft] = React.useState("");
			const [busy, setBusy] = React.useState(false);
			const [editorTarget, setEditorTarget] = React.useState(null);
			const mapping = findEditMapping(sessionId, messageId);
			const editable = useChat((chat) => stoppedEditableText(chat, messageId));
			const latestStopped = useChat((chat) => latestStoppedTurnNumber(chat));
			const blocked = useSession((session) => session.running === true
				|| (session.pendingSubmissions?.length ?? 0) > 0
				|| session.openState !== "open");
			const origin = useSessions((sessions) => sessions.byId[sessionId]?.origin ?? "");
			const inMain = useSessions((sessions) => (sessions.byId[sessionId]?.retainedBy?.mainView ?? 0) > 0);
			const inputReady = useInput((input) => input.phase === "plain" && (input.queue?.length ?? 0) === 0);
			const canEditFresh = mapping === void 0 && editable !== "";
			const canEditAgain = mapping !== void 0 && Number.isSafeInteger(mapping.replacementSeq) && latestStopped === mapping.newTurn;
			const canEdit = (canEditFresh || canEditAgain) && !blocked && origin !== "subagent" && origin !== "side" && inMain && inputReady;

			React.useEffect(() => {
				if (!editing && mapping !== void 0) {
					applyEditTextToRow(anchorRef.current, mapping);
					applyEditResendDom();
				}
			});

			React.useEffect(() => {
				if (editorTarget === null || editorTarget === void 0) return;
				try {
					if (editing) editorTarget.setAttribute(EDIT_BUBBLE_ATTRIBUTE, "");
					else editorTarget.removeAttribute(EDIT_BUBBLE_ATTRIBUTE);
				} catch (_error) {
					/* detached bubble */
				}
				return () => {
					try { editorTarget.removeAttribute(EDIT_BUBBLE_ATTRIBUTE); } catch (_error) { /* detached bubble */ }
				};
			}, [editorTarget, editing]);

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
						turn: mapping === void 0 ? (typeof result.turn === "number" ? result.turn : 1) : mapping.turn,
						newTurn: typeof result.newTurn === "number" ? result.newTurn : result.turn + 1,
						replacementSeq: typeof result.replacementSeq === "number" ? result.replacementSeq : 0
					};
					rememberEditMapping(nextMapping);
					applyEditResendDom();
					setEditing(false);
					setBusy(false);
				}).catch((error) => {
					console.warn("dsh-settings-plus: 在原有消息上编辑并重发失败", error);
					setBusy(false);
					notifyEditResend(t("editResendFailed"));
				});
			};

			const cancel = () => {
				if (busy) return;
				setEditing(false);
				setDraft("");
			};

			const onKeyDown = (event) => {
				if (event.nativeEvent?.isComposing === true) return;
				if (event.key === "Escape") {
					event.preventDefault();
					cancel();
					return;
				}
				if (event.key !== "Enter") return;
				const modifier = event.ctrlKey === true || event.metaKey === true;
				const sends = state.sendShortcut === "ctrlEnter"
					? modifier
					: !modifier && event.shiftKey !== true && event.altKey !== true;
				if (!sends) return;
				event.preventDefault();
				submit();
			};

			if (editing) {
				const bubbleEditor = h("span", { "data-dsh-settings-plus-bubble-editor": "" },
					h("textarea", {
						"data-dsh-settings-plus-edit-input": "",
						value: draft,
						rows: Math.min(12, Math.max(2, draft.split("\n").length)),
						disabled: busy,
						autoFocus: true,
						spellCheck: false,
						"aria-label": t("editResendEditLabel"),
						onChange: (event) => { setDraft(event.target.value); },
						onKeyDown
					}));
				const actions = h("span", { ref: anchorRef, "data-dsh-settings-plus-edit-editor": "" },
					h("button", {
						type: "button",
						"data-dsh-settings-plus-edit-cancel": "",
						disabled: busy,
						onClick: cancel
					}, t("editResendCancel")),
					h("button", {
						type: "button",
						"data-dsh-settings-plus-edit-save": "",
						disabled: busy || draft.trim() === "",
						onClick: submit
					}, busy ? t("editResendBusy") : t("editResendSave")));
				const canPortal = ReactDOM !== null && ReactDOM !== void 0 && typeof ReactDOM.createPortal === "function"
					&& editorTarget !== null && editorTarget !== void 0;
				return canPortal
					? h(React.Fragment, null, actions, ReactDOM.createPortal(bubbleEditor, editorTarget))
					: actions;
			}
			if (canEdit) {
				const label = t("editResend");
				const onClick = () => {
					let bubble = null;
					try {
						const row = anchorRef.current === null || anchorRef.current === void 0 ? null : anchorRef.current.closest('[data-chat-flow-kind="user"]');
						bubble = row === null ? null : row.querySelector("[data-message-bubble]");
					} catch (_error) {
						bubble = null;
					}
					setEditorTarget(bubble);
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


		/* --------------------------------------------------------- workspace */

		const workspaceService = () => {
			try {
				return ctxRef ? ctxRef.get("uiWorkspace") : void 0;
			} catch (_error) {
				return void 0;
			}
		};

		/**
		* DSH 0.4 moved Workspace state and mutations from the private
		* `uiWorkspace.workspaces` property to the public `workspaces` service.
		* Keep the old location as a fallback for older clients.
		*/
		const workspaceCollectionService = () => {
			try {
				const service = ctxRef ? ctxRef.get("workspaces") : void 0;
				if (service !== void 0 && service !== null && service.list !== void 0) return service;
			} catch (_error) {
				/* fall through to the pre-0.4 location */
			}
			const ui = workspaceService();
			return ui === void 0 || ui === null ? void 0 : ui.workspaces;
		};

		const sessionService = () => {
			try {
				return ctxRef ? ctxRef.get("sessions") : void 0;
			} catch (_error) {
				return void 0;
			}
		};

		/**
		* Sessions that no Workspace accounts for. DSH renders exactly this set as
		* the Ungrouped group, and hides the group once every member is archived.
		*/
		const ungroupedSessionIds = () => {
			const workspaces = workspaceCollectionService();
			const sessions = sessionService();
			if (workspaces === void 0 || sessions === void 0) return [];
			try {
				const workspace = workspaces.list.getSnapshot();
				const list = sessions.list.getSnapshot();
				const accounted = new Set();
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

		/** Archive one session through whichever service exposes the operation. */
		const archiveSession = async (ui, sessionId, options) => {
			if (typeof ui.archiveSession === "function") return options === void 0 ? ui.archiveSession(sessionId) : ui.archiveSession(sessionId, options);
			const workspaces = ui.workspaces !== void 0 && ui.workspaces !== null && typeof ui.workspaces.archiveSession === "function"
				? ui.workspaces
				: workspaceCollectionService();
			if (workspaces && typeof workspaces.archiveSession === "function") return options === void 0 ? workspaces.archiveSession(sessionId) : workspaces.archiveSession(sessionId, options);
			throw new Error(t("wsUnavailable"));
		};

		/* ----------------------------------------------------------- deletion */

		/** The Session the main view currently holds, from the store DSH persists it in. */
		const currentSessionId = () => {
			try {
				const raw = window.localStorage.getItem("dsh.sessions.current");
				if (raw === null) return void 0;
				const parsed = JSON.parse(raw);
				return parsed !== null && typeof parsed === "object" && typeof parsed.sessionId === "string" ? parsed.sessionId : void 0;
			} catch (_error) {
				return void 0;
			}
		};

		/** Whether the row may be deleted right now: not running, not already queued. */
		const canDeleteSession = (sessionId) => {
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

		/** The Workspace that accounts for a Session, when one does. */
		const owningWorkspaceId = (sessionId) => {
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

		/** Workspaces other than the one currently accounting for the Session. */
		const movableWorkspaceTargets = (sessionId) => {
			const workspaces = workspaceCollectionService();
			if (workspaces === void 0) return [];
			try {
				const items = workspaces.list.getSnapshot().items || [];
				const owner = owningWorkspaceId(sessionId);
				return items.filter((item) => item !== null && typeof item === "object"
					&& typeof item.path === "string" && item.path !== ""
					&& item.workspaceId !== owner);
			} catch (_error) {
				return [];
			}
		};

		/** Queue a Session move; the Host applies it on the next exit. */
		const queueSessionMove = (sessionId, targetWorkspaceId, targetPath, targetTitle) => {
			const moves = state.moveRequests.filter((move) => move.sessionId !== sessionId);
			moves.push({ sessionId, targetWorkspaceId, targetPath });
			setField("moveRequests", moves.slice(-20));
			try {
				if (ctxRef !== null && ctxRef.contextMenus !== undefined && typeof ctxRef.contextMenus.notify === "function") {
					ctxRef.contextMenus.notify(t("moveQueued").replace("{name}", targetTitle), true);
				}
			} catch (_error) {
				/* A missing toast must not block the queue. */
			}
		};

		/** The default Workspace's internal title is not a user-facing name. */
		const workspaceDisplayName = (item) => {
			const title = typeof item.title === "string" ? item.title.trim() : "";
			if (title === "" || title.toLowerCase() === "default-workspace") return t("defaultWorkspaceName");
			if (title === TEXT.zh.wsPrevious || title === TEXT.en.wsPrevious) return t("wsPrevious");
			return title;
		};

		/**
		* The visible row that follows `sessionId`, used to keep the main view on a
		* Session after the current one is deleted. Falls back to the next member of
		* the same group, and gives no answer when the deleted row was the last one.
		*/
		const siblingAfter = (sessionId) => {
			const workspaces = workspaceCollectionService();
			const sessions = sessionService();
			if (workspaces === void 0 || sessions === void 0) return void 0;
			try {
				const workspace = workspaces.list.getSnapshot();
				const list = sessions.list.getSnapshot();
				const archived = new Set(workspace.archivedSessionIds || []);
				const accounted = new Set();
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

		/**
		* Keep the main view on a Session after deleting the selected one: open the
		* next row, or start a fresh Session in the same Workspace when the deleted
		* row was the last one.
		*/
		const focusAfterDeletion = (ui, sessionId, nextId, workspaceId) => {
			if (nextId !== void 0 && typeof ui.openSession === "function") {
				try {
					ui.openSession(nextId);
					return;
				} catch (error) {
					console.warn("dsh-settings-plus: 无法切换到达下一个会话", error);
				}
			}
			if (typeof ui.startSession === "function") {
				try {
					ui.startSession(workspaceId);
				} catch (error) {
					console.warn("dsh-settings-plus: 无法新建会话", error);
				}
			}
		};

		/**
		* Drop one row from the browser's Session list snapshot.
		*
		* The Host list is cached and only advances on its own events, so a Session
		* whose log this plugin deleted stays listed until the next Host restart.
		* Writing the snapshot locally removes the row (and its Workspace slot)
		* immediately; the next Host baseline reconciles from disk.
		*/
		const pruneSessionRow = (sessionId) => {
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

		/** Keep every queued Session out of the local list, including late baselines. */
		const installRowPruning = () => {
			const prune = () => {
				for (const sessionId of state.deleteRequests) {
					try {
						pruneSessionRow(sessionId);
					} catch (error) {
						console.warn("dsh-settings-plus: 无法从列表移除已删除的会话", sessionId, error);
					}
				}
			};
			prune();
			const sessions = sessionService();
			const store = sessions === void 0 ? void 0 : sessions.list;
			if (store === void 0 || typeof store.subscribe !== "function") return () => {};
			const unsubscribe = store.subscribe(prune);
			return () => {
				try {
					unsubscribe();
				} catch (_error) {
					/* already gone */
				}
			};
		};

		/** Append one Session id to the Host queue that owns file deletion. */
		const queueSessionDeletion = (sessionId) => {
			const next = state.deleteRequests.filter((id) => id !== sessionId);
			next.push(sessionId);
			setField("deleteRequests", next.slice(-50));
			/* The Host deletes within a second; drop the row right after that. */
			for (const delay of [1200, 3000]) setTimeout(() => {
				try {
					pruneSessionRow(sessionId);
				} catch (_error) {
					/* ignore */
				}
			}, delay);
		};

		/** The Workspace DSH treats as the default one, with a path fallback. */
		const defaultWorkspace = () => {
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
				/* A single Workspace is unambiguous even when its title was renamed. */
				return items.length === 1 ? items[0] : void 0;
			} catch (_error) {
				return void 0;
			}
		};

		/** The Workspace registered for one directory, ignoring its title. */
		const findWorkspaceByPath = (directory) => {
			const workspaces = workspaceCollectionService();
			if (workspaces === void 0) return void 0;
			try {
				return (workspaces.list.getSnapshot().items || []).find((item) => samePath(item.path, directory));
			} catch (_error) {
				return void 0;
			}
		};

		/** Sessions a previous switch could not move, still living in a retired Workspace. */
		const pendingMigrationCount = () => {
			const workspaces = workspaceCollectionService();
			if (workspaces === void 0) return 0;
			try {
				const retired = [TEXT.zh.wsPrevious.toLowerCase(), TEXT.en.wsPrevious.toLowerCase()];
				const items = workspaces.list.getSnapshot().items || [];
				return items
					.filter((item) => retired.indexOf(String(item.title).toLowerCase()) !== -1)
					.reduce((total, item) => total + (Array.isArray(item.sessionIds) ? item.sessionIds.length : 0), 0);
			} catch (_error) {
				return 0;
			}
		};

		const samePath = (left, right) => {
			const trim = (value) => String(value || "").replace(/[\\/]+$/, "").toLowerCase();
			return trim(left) === trim(right);
		};

		/** Browsers in the desktop shell implement alert; never let a missing one break the action. */
		const showNotice = (message) => {
			try {
				if (typeof window.alert === "function") window.alert(message);
			} catch (_error) {
				/* ignore */
			}
		};

		/** Record the directory DSH applies on its next start; nothing changes before that. */
		const recordPendingDirectory = (directory) => {
			setField("switchFailure", "");
			setField("pendingDefaultDirectory", directory);
		};

		const pickDirectory = async () => {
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

		const openDirectory = async (directory) => {
			const ui = workspaceService();
			if (ui === void 0) throw new Error(t("wsUnavailable"));
			const existing = findWorkspaceByPath(directory);
			if (existing !== void 0) {
				await ui.openWorkspace(existing.workspaceId);
				return;
			}
			/* A Workspace can be missing after an interrupted migration; register it again through the Host. */
			const workspaces = workspaceCollectionService();
			if (workspaces && typeof workspaces.create === "function") {
				const result = await workspaces.create({ path: directory });
				const workspaceId = result && typeof result === "object"
					? typeof result.workspaceId === "string"
						? result.workspaceId
						: result.ok === true && result.value && result.value.workspace ? result.value.workspace.workspaceId : void 0
					: void 0;
				if (workspaceId !== void 0) {
					await ui.openWorkspace(workspaceId);
					return;
				}
			}
			throw new Error(t("wsOpenMissing").replace("{path}", directory));
		};

		/* ---------------------------------------------------------- keyboard */

		const popupOpen = () => document.querySelector('[role="listbox"], [role="option"], [role="menu"]') !== null;

		/**
		* Intercept Enter inside the composer when the send gesture is Ctrl/Cmd+Enter.
		* A bare Enter is re-dispatched as Shift+Enter (newline); Ctrl/Cmd+Enter is
		* re-dispatched as a plain Enter, which the composer already treats as send.
		*/
		const installKeyboard = () => {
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

		/* -------------------------------------------------------------- hint */

		/** Show the active send shortcut next to the composer's primary button. */
		const installHint = () => {
			const span = document.createElement("span");
			span.setAttribute("data-dsh-settings-plus-hint", "");
			span.style.cssText = "flex:none;margin-right:2px;font-size:12px;line-height:20px;color:var(--dsw-alias-label-caption);white-space:nowrap;user-select:none;pointer-events:none";
			let scheduled = false;
			const render = () => {
				scheduled = false;
				try {
					const text = state.sendShortcut === "ctrlEnter" ? isMac ? "⌘ + Enter" : "Ctrl + Enter" : "Enter";
					if (span.textContent !== text) span.textContent = text;
					const card = document.querySelector("[data-composer-card]");
					if (card === null) return;
					const buttons = card.querySelectorAll("button");
					if (buttons.length === 0) return;
					const primary = buttons[buttons.length - 1];
					if (primary === null || primary.parentElement === null) return;
					if (span.parentElement !== primary.parentElement) primary.parentElement.insertBefore(span, primary);
				} catch (_error) {
					/* structure changed; try again on the next mutation */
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

		/* ------------------------------------------------------------- styles */

		const STYLE_TAG_ID = "dsh-settings-plus";
		const SELECTOR_CSS = [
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
			"[data-dsh-settings-plus-bubble-editing] > :not([data-dsh-settings-plus-bubble-editor]){display:none!important}",
			"[data-dsh-settings-plus-edit-resend]{appearance:none;display:inline-flex;align-items:center;justify-content:center;width:calc(28px + var(--dsh-content-font-delta, 0px));height:calc(28px + var(--dsh-content-font-delta, 0px));margin:0;padding:6px;border:none;border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer}",
			"[data-dsh-settings-plus-edit-resend] svg{flex:none;width:calc(15px + var(--dsh-content-font-delta, 0px));height:calc(15px + var(--dsh-content-font-delta, 0px))}",
			"@media (hover:hover){[data-dsh-settings-plus-edit-resend]:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}}",
			"[data-dsh-settings-plus-edit-resend]:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px}",
			"[data-dsh-settings-plus-edit-editor]{display:inline-flex;align-items:center;justify-content:flex-end;gap:8px}",
			"[data-dsh-settings-plus-bubble-editor]{display:block;width:100%;min-width:min(420px,56vw)}",
			"[data-dsh-settings-plus-bubble-editor] textarea{display:block;box-sizing:border-box;width:100%;min-width:min(420px,56vw);min-height:44px;max-height:min(260px,40vh);resize:vertical;margin:0;padding:0;border:none;outline:none;background:transparent;color:inherit;font:inherit;line-height:inherit;text-align:inherit}",
			"[data-dsh-settings-plus-edit-editor] button{appearance:none;height:28px;padding:0 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:1;cursor:pointer}",
			"@media (hover:hover){[data-dsh-settings-plus-edit-editor] button:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}}",
			"[data-dsh-settings-plus-edit-editor] button:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px}",
			"[data-dsh-settings-plus-edit-editor] button[data-dsh-settings-plus-edit-save]{border-color:transparent;background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base)}",
			"[data-dsh-settings-plus-edit-editor] button:disabled{opacity:.5;cursor:default}"
		].join("");

		/**
		* Install the selector rule once, copied from the Host's own Enter-behavior
		* settings row so hover, height, radius, and font match without a CSS module.
		*/
		const installStyles = () => {
			try {
				if (typeof document === "undefined" || document.head === null || document.head === void 0) return () => {};
				const selector = 'style[data-plugin-css="' + STYLE_TAG_ID + '"]';
				if (document.querySelector(selector) !== null) return () => {};
				const style = document.createElement("style");
				style.setAttribute("data-plugin-css", STYLE_TAG_ID);
				style.textContent = SELECTOR_CSS;
				document.head.appendChild(style);
				return () => {
					if (style.parentElement !== null) style.parentElement.removeChild(style);
				};
			} catch (_error) {
				return () => {};
			}
		};

		/* -------------------------------------------------- settings page resize */

		const SETTINGS_MIN_WIDTH = 640;
		const SETTINGS_MIN_HEIGHT = 480;
		const SETTINGS_VIEWPORT_MARGIN = 24;
		const SETTINGS_RESIZING_ATTRIBUTE = "data-dsh-settings-plus-resizing";
		const SETTINGS_DIALOG_SELECTOR = '[data-shortcut-modal="settings"]';
		/** The currently mounted settings dialog and the handle installed on it. */
		let activeSettingsPanel = null;
		/** A size written locally but not yet confirmed by the settings mirror. */
		let pendingSettingsSize = null;
		/** Hidden probe resolving the host's viewport-height formula in CSS pixels. */
		let settingsSizeProbe = null;

		function normalizeSettingsSize(value) {
			if (value === null || typeof value !== "object") return null;
			const width = Number(value.width);
			const height = Number(value.height);
			if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return null;
			return { width: Math.round(width), height: Math.round(height) };
		}

		const sameSettingsSize = (left, right) => left !== null
			&& right !== null
			&& left !== void 0
			&& right !== void 0
			&& left.width === right.width
			&& left.height === right.height;

		const clampSettingsValue = (value, minimum, maximum) => Math.min(maximum, Math.max(minimum, value));

		/** Matches the settings shell's narrow browser layout, where the panel is already full viewport. */
		function settingsPageUsesFullscreenLayout() {
			if (window.innerWidth >= 768) return false;
			const root = document.documentElement;
			if (root === null || root === void 0 || typeof root.hasAttribute !== "function" || typeof root.getAttribute !== "function") return false;
			return !root.hasAttribute("data-windows-titlebar") && root.getAttribute("data-platform") !== "darwin";
		}

		/**
		* The bounds the native settings panel itself uses: 24px side margins and
		* `100vh - 2 * max(24px, --dsh-frame-overlay-top)`. Custom properties are
		* not resolved to pixels by getComputedStyle (the desktop shell publishes
		* a calc() chain), so a hidden probe lets the browser resolve that formula.
		*/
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
				/* Fall back to the plain 24px viewport margin when no layout is available. */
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
				/* A detached panel needs no cleanup. */
			}
		}

		/** Apply the remembered size, clamped to the current viewport. No stored size uses the host default. */
		function applyStoredSettingsSize(panel) {
			if (panel === null || panel === void 0) return;
			if (activeSettingsPanel !== null && activeSettingsPanel.panel === panel && activeSettingsPanel.drag !== null) return;
			if (settingsPageUsesFullscreenLayout()) {
				clearSettingsInlineSize(panel);
				return;
			}
			const stored = state.rememberSettingsSize === true
				? pendingSettingsSize !== null ? pendingSettingsSize : state.settingsSize
				: null;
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
				/* Fall through to the inline size when no layout is available. */
			}
			const width = parseFloat(panel.style.width);
			const height = parseFloat(panel.style.height);
			return Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0
				? { width: Math.round(width), height: Math.round(height) }
				: null;
		}

		/** Record a locally chosen size. Turning the switch off makes this a no-op. */
		function persistSettingsSize(width, height) {
			if (state.rememberSettingsSize !== true) return;
			const next = normalizeSettingsSize({ width, height });
			if (next === null || sameSettingsSize(pendingSettingsSize, next)) return;
			if (pendingSettingsSize === null && sameSettingsSize(state.settingsSize, next)) return;
			pendingSettingsSize = next;
			setField("settingsSize", next);
		}

		/**
		* Keep a bottom-right resize grip on the Host settings dialog. The Host
		* centers the panel with flexbox, so growing both sides by the pointer
		* delta keeps the bottom-right corner exactly under the cursor while the
		* panel stays centered. The host DOM is changed only while the dialog is
		* mounted; the grip is removed with it and on plugin disposal.
		*/
		function installSettingsResize() {
			if (typeof document === "undefined" || document.body === null || document.body === void 0) return () => {};
			let rememberWasOn = state.rememberSettingsSize;

			const removeResizingStyle = () => {
				try {
					document.documentElement.removeAttribute(SETTINGS_RESIZING_ATTRIBUTE);
				} catch (_error) {
					/* ignore */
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
					/* The capture may already be gone after a cancel. */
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
					/* Focus and capture are conveniences; the drag still works without them. */
				}
				try {
					document.documentElement.setAttribute(SETTINGS_RESIZING_ATTRIBUTE, "true");
				} catch (_error) {
					/* ignore */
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
				/* Memory is off: keep a size chosen during this session, but keep it inside the viewport. */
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
					/* Switching memory back on remembers the size on screen, not a stale stored one. */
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
						/* already gone */
					}
					settingsSizeProbe = null;
				}
			};
		}

		/* ---------------------------------------------------------- settings */

		const useExternal = () => {
			const [, force] = React.useReducer((value) => value + 1, 0);
			React.useEffect(() => subscribe(force), []);
			return state;
		};

		/** Re-render when the Workspace or Session snapshots change. */
		const useWorkspaceSnapshot = () => {
			const [, force] = React.useReducer((value) => value + 1, 0);
			React.useEffect(() => {
				const stops = [];
				const listen = (store) => {
					if (store === void 0 || typeof store.subscribe !== "function") return;
					try {
						stops.push(store.subscribe(force));
					} catch (_error) {
						/* ignore a store that refuses subscribers */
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
							/* ignore */
						}
					}
				};
			}, []);
		};

		const rowStyle = { display: "flex", alignItems: "center", gap: "8px", padding: "16px 0" };
		const textStyle = { display: "flex", flexDirection: "column", flex: "1", gap: "4px", minWidth: "0" };
		const titleStyle = { color: "var(--dsw-alias-label-primary)", fontSize: "14px", fontWeight: 400, lineHeight: "22px" };
		const descStyle = { color: "var(--dsw-alias-label-tertiary)", fontSize: "12px", fontWeight: 400, lineHeight: "18px" };
		const buttonStyle = { borderRadius: "var(--dsw-radius-md)", background: "var(--dsw-alias-bg-module-platform)", height: "36px", color: "var(--dsw-alias-label-primary)", cursor: "pointer", border: "none", padding: "0 14px", fontFamily: "inherit", fontSize: "14px", lineHeight: "22px" };
		const rowButtonStyle = { borderRadius: "var(--dsw-radius-md)", height: "36px", color: "var(--dsw-alias-label-primary)", cursor: "pointer", border: "none", padding: "0 14px", fontFamily: "inherit", fontSize: "14px", lineHeight: "22px", flex: "none" };
		const overlayStyle = { position: "fixed", inset: "0", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.32)" };
		const dialogStyle = { width: "min(460px, calc(100vw - 48px))", background: "var(--dsw-alias-bg-module-platform)", borderRadius: "var(--dsw-radius-lg)", padding: "20px", boxShadow: "0 12px 32px rgba(0,0,0,0.24)", display: "flex", flexDirection: "column", gap: "12px" };
		const dialogTitleStyle = { color: "var(--dsw-alias-label-primary)", fontSize: "15px", fontWeight: 600, lineHeight: "22px" };
		const dialogBodyStyle = { color: "var(--dsw-alias-label-secondary)", fontSize: "13px", lineHeight: "20px", whiteSpace: "pre-wrap", wordBreak: "break-all" };
		const dialogActionsStyle = { display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "4px" };
		const dialogSecondaryStyle = { ...buttonStyle, background: "transparent", border: "0.5px solid var(--dsw-alias-border-l2)" };
		const dialogPrimaryStyle = { ...buttonStyle, background: "var(--dsw-alias-label-primary)", color: "var(--dsw-alias-bg-module-platform)" };
		const menuItemStyle = { display: "flex", alignItems: "center", width: "100%", border: "none", borderTop: "0.5px solid var(--dsw-alias-border-l2)", background: "transparent", color: "var(--dsw-alias-label-primary)", fontSize: "13px", lineHeight: "20px", padding: "8px 12px", textAlign: "left", cursor: "pointer" };

		const SHORTCUT_OPTIONS = [
			{ id: "ctrlEnter", labelKey: "sendCtrl", descKey: "sendCtrlDesc" },
			{ id: "enter", labelKey: "sendEnter", descKey: "sendEnterDesc" }
		];

		const menuOptionStyle = { display: "flex", flexDirection: "column", gap: "2px", minWidth: "0", textAlign: "left" };
		const menuOptionTitleStyle = { color: "var(--dsw-alias-label-primary)", fontSize: "14px", lineHeight: "22px" };
		const menuOptionDescStyle = { color: "var(--dsw-alias-label-tertiary)", fontSize: "12px", lineHeight: "18px" };

		/**
		* Shortcut choice rendered through the same Menu primitive the original
		* Enter-behavior settings row uses: a selector button plus a portal menu,
		* so focus, dismissal, placement, and the check mark match the Host UI.
		* Each item keeps the old two-line explanation under its short title.
		*/
		function ShortcutMenu({ lib, selected, options, onSelect }) {
			const [open, setOpen] = React.useState(false);
			const label = options.find((option) => option.id === selected)?.label ?? options[0].label;
			const Chevron = lib.IconChevronDownOutlineRegular;
			const icon = typeof Chevron === "function"
				? h(Chevron, { "aria-hidden": "true", style: { flex: "none" } })
				: h("span", { "aria-hidden": "true", style: { flex: "none" } }, "\u25be");
			const items = options.map((option) => ({
				id: option.id,
				label: h("span", { "data-dsh-settings-plus-option": option.id, style: menuOptionStyle },
					h("span", { style: menuOptionTitleStyle }, option.label),
					h("span", { style: menuOptionDescStyle }, option.description))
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
			const control = lib !== void 0 && typeof lib.Menu === "function"
				? h(ShortcutMenu, { lib, selected, options, onSelect: choose })
				: h("select", {
					value: selected,
					style: { ...buttonStyle, paddingRight: "8px" },
					onChange: (event) => choose(event.target.value)
				}, options.map((option) => h("option", { value: option.id }, `${option.label} · ${option.description}`)));
			return h("div", { "data-dsh-settings-plus-row": "", style: rowStyle },
				h("div", { "data-dsh-settings-plus-row-text": "", style: textStyle },
					h("div", { style: titleStyle }, t("sendTitle")),
					h("div", { style: descStyle }, t("sendDesc"))),
				control);
		}

		function WorkspaceRow() {
			useExternal();
			useWorkspaceSnapshot();
			const [busy, setBusy] = React.useState(false);
			const [failure, setFailure] = React.useState("");
			const [choice, setChoice] = React.useState("");
			const current = defaultWorkspace();
			const pending = state.pendingDefaultDirectory;
			const pendingWorkspace = pending === "" ? void 0 : findWorkspaceByPath(pending);
			/* The target is authoritative only once it is titled as the default (the exit hook's last step). */
			const pendingIsDefault = pendingWorkspace !== void 0 && String(pendingWorkspace.title).toLowerCase() === "default-workspace";
			/* Or the exit hook recorded that it applied the directory and the Host folded that into the setting. */
			const applied = pending !== "" && (pendingIsDefault || samePath(state.defaultWorkspaceDirectory, pending));
			/* The Host applied the pending directory at exit: move the setting over and forget it. */
			React.useEffect(() => {
				if (!applied) return;
				const resolved = pendingWorkspace !== void 0 ? pendingWorkspace.path : pending;
				setField("defaultWorkspaceDirectory", resolved);
				setField("pendingDefaultDirectory", "");
				if (state.switchFailure !== "") setField("switchFailure", "");
			}, [applied, pending, pendingWorkspace === void 0 ? "" : pendingWorkspace.path]);
			const directory = applied
				? pendingWorkspace !== void 0 ? pendingWorkspace.path : pending
				: pending !== "" ? pending : current !== void 0 ? current.path : state.defaultWorkspaceDirectory;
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
			const summary = pending !== "" && !applied
				? switchFailure !== "" ? switchFailure : `${t("wsPending").replace("{path}", directory)}`
				: leftover > 0 ? `${base} · ${t("wsMigrating").replace("{count}", String(leftover))}` : base;
			const dialog = choice === "" ? null : h("div", { style: overlayStyle },
				h("div", { style: dialogStyle, role: "dialog", "aria-modal": "true" },
					h("div", { style: dialogTitleStyle }, t("wsDialogTitle")),
					h("div", { style: dialogBodyStyle }, t("wsDialogBody").replace("{path}", choice)),
					h("div", { style: dialogActionsStyle },
						h("button", { type: "button", style: dialogSecondaryStyle, onClick: () => setChoice("") }, t("wsDialogCancel")),
						h("button", {
							type: "button",
							style: dialogPrimaryStyle,
							onClick: () => {
								const directory2 = choice;
								setChoice("");
								recordPendingDirectory(directory2);
							}
						}, t("wsDialogConfirm")))));
			return h("div", { "data-dsh-settings-plus-row": "", style: rowStyle },
				h("div", { "data-dsh-settings-plus-row-text": "", style: textStyle },
					h("div", { style: titleStyle }, t("wsTitle")),
					h("div", { style: { ...descStyle, wordBreak: "break-all" } }, summary)),
				h("div", { style: { display: "flex", gap: "8px", flex: "none" } },
					h("button", { type: "button", "data-dsh-settings-plus-button": "", style: rowButtonStyle, disabled: busy, onClick: () => choose(pickDirectory) }, t("wsChoose")),
					directory === "" ? null : h("button", { type: "button", "data-dsh-settings-plus-button": "", style: rowButtonStyle, disabled: busy, onClick: () => choose(() => openDirectory(directory)) }, t("wsOpen"))),
				dialog);
		}

		/**
		* Offer to archive the sessions a removed Workspace left in Ungrouped.
		* Shown only while that group would be non-empty, so the row disappears
		* exactly when the sidebar stops rendering 「未分组」.
		*/
		function UngroupedRow() {
			useExternal();
			useWorkspaceSnapshot();
			const [busy, setBusy] = React.useState(false);
			const [failure, setFailure] = React.useState("");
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
			return h("div", { "data-dsh-settings-plus-row": "", style: rowStyle },
				h("div", { "data-dsh-settings-plus-row-text": "", style: textStyle },
					h("div", { style: titleStyle }, t("cleanupTitle")),
					h("div", { style: { ...descStyle, wordBreak: "break-word" } }, summary)),
				h("div", { style: { display: "flex", gap: "8px", flex: "none" } },
					h("button", { type: "button", "data-dsh-settings-plus-button": "", style: rowButtonStyle, disabled: busy || count === 0, onClick: run },
						busy ? t("cleanupBusy") : `${t("cleanupAction")}（${count}）`)));
		}

		/* ------------------------------------------------- plugin settings block */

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
			return h("div", { "data-dsh-settings-plus-row": "", style: rowStyle },
				h("div", { "data-dsh-settings-plus-row-text": "", style: textStyle },
					h("div", { style: titleStyle }, t("rememberWindowTitle")),
					h("div", { style: descStyle }, t("rememberWindowDesc"))),
				h(Toggle, {
					checked: state.rememberWindow,
					onChange: (value) => setField("rememberWindow", value),
					label: t("rememberWindowTitle")
				}));
		}

		function RememberSettingsSizeRow() {
			useExternal();
			return h("div", { "data-dsh-settings-plus-row": "", style: rowStyle },
				h("div", { "data-dsh-settings-plus-row-text": "", style: textStyle },
					h("div", { style: titleStyle }, t("rememberSettingsSizeTitle")),
					h("div", { style: descStyle }, t("rememberSettingsSizeDesc"))),
				h(Toggle, {
					checked: state.rememberSettingsSize,
					onChange: (value) => setField("rememberSettingsSize", value),
					label: t("rememberSettingsSizeTitle")
				}));
		}

		function HideDeepSeekRow() {
			useExternal();
			return h("div", { "data-dsh-settings-plus-row": "", style: rowStyle },
				h("div", { "data-dsh-settings-plus-row-text": "", style: textStyle },
					h("div", { style: titleStyle }, t("hideDeepSeekTitle")),
					h("div", { style: descStyle }, t("hideDeepSeekDesc"))),
				h(Toggle, {
					checked: state.hideDeepSeekModel,
					onChange: (value) => setField("hideDeepSeekModel", value),
					label: t("hideDeepSeekTitle")
				}));
		}

		/* The native Models page renders each provider as an li with a rowName
		* span. The account card is also titled DeepSeek but carries an
		* accountStatus node; only the other DeepSeek card is hidden. A
		* visibility stylesheet pre-hides the cards until the synchronous scan
		* reveals everything but the target, so switching to Models never flashes
		* the DeepSeek card. */
		let deepSeekObserver = null;
		let deepSeekHideStyle = null;
		const hiddenDeepSeekCards = new Set();

		const ensureDeepSeekHideStyle = () => {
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

		const removeDeepSeekHideStyle = () => {
			try {
				if (deepSeekHideStyle !== null) deepSeekHideStyle.remove();
			} catch (_error) {
				/* ignore */
			}
			deepSeekHideStyle = null;
		};

		const restoreDeepSeekCards = () => {
			removeDeepSeekHideStyle();
			try {
				for (const card of document.querySelectorAll("li[class*='rowCard'], li[class*='setupCard']")) {
					try {
						card.style.visibility = "";
					} catch (_error) {
						/* ignore a detached card */
					}
				}
			} catch (_error) {
				/* ignore DOM not ready */
			}
			for (const card of hiddenDeepSeekCards) {
				try {
					card.style.display = card.dataset.dshSettingsPlusDisplay || "";
					delete card.dataset.dshSettingsPlusDisplay;
				} catch (_error) {
					/* ignore a detached card */
				}
			}
			hiddenDeepSeekCards.clear();
		};

		const applyDeepSeekVisibility = () => {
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
							if (text.includes("DeepSeek") && !text.includes("账号")) target = true;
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
				/* ignore DOM not ready */
			}
		};

		const installDeepSeekVisibility = () => {
			applyDeepSeekVisibility();
			if (deepSeekObserver !== null) return;
			try {
				deepSeekObserver = new MutationObserver(() => applyDeepSeekVisibility());
				deepSeekObserver.observe(document.body, { childList: true, subtree: true });
			} catch (_error) {
				deepSeekObserver = null;
			}
		};

		/* ------------------------------------------------- settings section */

		/* Layout values mirror General Settings: page title 18/28, group title
		* 13/22, rounded cards with 16px horizontal padding, and 28px between
		* sections. Row separators are drawn by CSS between visible rows. */
		const settingsSectionStyle = { display: "flex", flexDirection: "column", gap: "28px", width: "100%", minWidth: "0", padding: "8px 0", color: "var(--dsw-alias-label-primary)" };
		const settingsTitleRowStyle = { display: "flex", alignItems: "baseline", gap: "8px", margin: "0 0 -4px" };
		const settingsTitleStyle = { margin: "0", fontSize: "18px", lineHeight: "28px", fontWeight: 500 };
		const settingsVersionStyle = { color: "var(--dsw-alias-label-tertiary)", fontSize: "12px", lineHeight: "18px", fontWeight: 400 };
		const settingsGroupStyle = { display: "flex", flexDirection: "column", gap: "10px", minWidth: "0" };
		const settingsGroupTitleStyle = { margin: "0", fontSize: "13px", lineHeight: "22px", fontWeight: 500, color: "var(--dsw-alias-label-primary)" };
		const settingsCardStyle = { minWidth: "0", padding: "0 16px", border: "0.5px solid var(--dsw-alias-settings-card-stroke)", borderRadius: "var(--dsw-radius-xl)", background: "var(--dsw-alias-settings-card-fill)" };

		function SettingsGroup({ title, children }) {
			const headingId = React.useId();
			return h("section", { "data-dsh-settings-plus-group": "", "aria-labelledby": headingId, style: settingsGroupStyle },
				h("h3", { id: headingId, style: settingsGroupTitleStyle }, title),
				h("div", { "data-dsh-settings-plus-card": "", style: settingsCardStyle }, children));
		}

		/** The option rows shared by the Settings page and the Plugins page. */
		function SettingsGroups() {
			return h(React.Fragment, null,
				h(SettingsGroup, { title: t("groupInteraction") },
					h(SendShortcutRow),
					h(WorkspaceRow),
					h(UngroupedRow)),
				h(SettingsGroup, { title: t("groupWindow") },
					h(RememberWindowRow),
					h(RememberSettingsSizeRow),
					h(HideDeepSeekRow)));
		}

		function SettingsSection() {
			useExternal();
			return h("div", { "data-dsh-settings-plus-settings": "", style: settingsSectionStyle },
				h("div", { style: settingsTitleRowStyle },
					h("h2", { style: settingsTitleStyle }, t("pluginGroupTitle")),
					h("span", { style: settingsVersionStyle }, `v${PLUGIN_VERSION}`)),
				h(SettingsGroups));
		}

		/**
		* DSH 0.4's Plugins page renders a bundle's own configuration in its
		* Settings tab. Reuse the grouped rows above so the plugin page and the
		* Settings panel stay in sync from one implementation.
		*/
		function BundleConfig() {
			return h("div", { "data-dsh-settings-plus-settings": "", style: settingsSectionStyle },
				h(SettingsGroups));
		}

		/** `@deepseek-ai/dsh-client-ui-primitives` is a baseline external of the Module Loader lane. */
		const primitives = () => {
			try {
				return typeof require === "function" ? require("@deepseek-ai/dsh-client-ui-primitives") : void 0;
			} catch (_error) {
				return void 0;
			}
		};

		/** Trash glyph used when the primitive icon set is unavailable. */
		const trashIcon = () => h("svg", {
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
			h("path", { d: "M9.4 6.9v3.6" }));

		/** Confirm, archive, and queue one Session for file deletion. */
		const confirmAndDeleteSession = (sessionId, displayTitle) => {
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
			/* Resolve the neighbours before the row disappears from the snapshot. */
			const wasCurrent = sessionId === currentSessionId();
			const nextId = wasCurrent ? siblingAfter(sessionId) : void 0;
			const workspaceId = wasCurrent ? owningWorkspaceId(sessionId) : void 0;
			return Promise.resolve(archiveSession(ui, sessionId, { stopActivity: true })).catch((error) => {
				console.warn("dsh-settings-plus: 删除会话时归档失败", error);
			}).then(() => {
				if (wasCurrent) focusAfterDeletion(ui, sessionId, nextId, workspaceId);
				mark();
			});
		};

		/**
		* Session menu action for permanent deletion.
		*
		* It is registered as an `afterContent` entry at order 601 so it sits in the
		* same footer as the native Archive action (order 600) and right after it:
		* Archive keeps its own separator above the footer, while this entry adds no
		* separator of its own, so the two read as one group.
		* @param target - captured Session target from the context menu.
		* @returns the menu actions, empty when the row may not be deleted.
		*/
		const deleteSessionActions = (target) => {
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

		/** Session submenu for choosing the destination Workspace. */
		const moveSessionActions = (target) => {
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

		/** Both session footer actions; deletion keeps its own availability check. */
		const sessionContextActions = (target) => [
			...moveSessionActions(target),
			...deleteSessionActions(target)
		];

		/** Legacy slot entry used only when the Host has no context-menu registry. */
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

		/* ------------------------------------------------------------- apply */
		function apply(ctx) {
			ctxRef = ctx;
			try {
				scope = ctx.configForms.get(NAMESPACE);
				if (scope && typeof scope.subscribe === "function") scope.subscribe(refresh);
			} catch (error) {
				console.warn("dsh-settings-plus: settings scope unavailable", error);
			}
			refresh();
			/* Results left by an earlier page or plugin lifetime have no waiter; clear them. */
			if (state.editResendResults.length > 0 && pendingEditResends.size === 0) setField("editResendResults", []);
			const stopEditResendObserver = installEditResendObserver();
			ctx.effect(() => stopEditResendObserver, "dsh-settings-plus: in-place edit rows");
			const stopDeepSeekVisibility = subscribe(() => applyDeepSeekVisibility());
			installDeepSeekVisibility();
			ctx.effect(() => () => {
				stopDeepSeekVisibility();
				if (deepSeekObserver !== null) {
					deepSeekObserver.disconnect();
					deepSeekObserver = null;
				}
				restoreDeepSeekCards();
			}, "dsh-settings-plus: DeepSeek settings row visibility");

			const stopSettingsResize = installSettingsResize();
			ctx.effect(() => stopSettingsResize, "dsh-settings-plus: settings page resize");

			ctx.slots.inject("settings.section", () => ctx.slots.register({
				name: "settings.section",
				id: "dsh-settings-plus",
				order: 30,
				label: () => t("pluginGroupTitle")
			}, SettingsSection));

			/*
			* DSH 0.4's Plugins page lists a bundle row whose module is this
			* package under Components (its Configure page reuses settings.section),
			* while the bundle's own Settings tab only shows that component list.
			* Register the bundle-level configuration there too; both surfaces share
			* the same grouped settings rows.
			*/
			ctx.slots.inject("plugins.bundle.config", () => ctx.slots.register({
				name: "plugins.bundle.config",
				key: "dsh-settings-plus"
			}, BundleConfig));

			ctx.slots.inject("settings.section.icon", () => ctx.slots.register({
				name: "settings.section.icon",
				id: "dsh-settings-plus"
			}, () => h("svg", {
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
				h("circle", { cx: 8, cy: 8, r: 2 }))));

			ctx.slots.inject("contextMenu.icon", () => ctx.slots.register({
				name: "contextMenu.icon",
				key: "dsh-settings-plus.move"
			}, () => h("svg", {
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
				h("path", { d: "M8 2.5v11M2.5 8h11M8 2.5l-2 2M8 2.5l2 2M13.5 8l-2-2M13.5 8l-2 2M8 13.5l-2-2M8 13.5l2-2M2.5 8l2-2M2.5 8l2 2" }))));

			const registerLegacyDelete = () => ctx.slots.inject("sidebar.workspaces.session.menu.item", () => ctx.slots.register({
				name: "sidebar.workspaces.session.menu.item",
				id: "dsh-settings-plus-delete-session",
				order: 450
			}, DeleteSessionItem));

			/*
			* Prefer the Host menu registry: a footer entry at order 601 renders right
			* after the native Archive entry (order 600) with no separator between
			* them. The legacy slot is only a fallback for Hosts without the registry.
			*/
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
						console.warn("dsh-settings-plus: 无法注册删除会话菜单项", error);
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

		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});
