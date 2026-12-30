import { React, ReactDOM, h, t, state, setField, primitives, getContext, getSettingsScope } from "./core.js";
import { sessionService, resolveRemoteNamespace } from "./services.js";

/* -------------------------------------------------------- edit-resend */

/** Pending in-place edit requests, resolved by the Host result channel. */
const pendingEditResends = new Map();
/** Persisted DOM presentation for edited messages (source log stays append-only). */
const EDIT_MAPPING_STORAGE_KEY = "dsh-settings-plus.edit-resends.v1";
const EDIT_HIDDEN_ATTRIBUTE = "data-dsh-settings-plus-edit-hidden";
const EDIT_ROW_ATTRIBUTE = "data-dsh-settings-plus-row-editing";
const EDIT_HOST_ATTRIBUTE = "data-dsh-settings-plus-edit-host";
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
		const menus = getContext() === null ? void 0 : getContext().get("contextMenus");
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
	const settingsScope = getSettingsScope();
			if (settingsScope === null || settingsScope === void 0 || typeof settingsScope.set !== "function") return Promise.reject(new Error("settings scope unavailable"));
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

/**
* The active `@path` / `@"path` token before the caret in a plain textarea.
* Mirrors the native composer grammar so file reference candidates stay
* usable in the in-row editor.
*/
const activeFileReferenceToken = (value, caret) => {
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

/** Spell a listed file or folder path the way the sent prompt expects. */
const formatFileReferenceMention = (path, kind, preserveQuote) => {
	if (typeof path !== "string" || path === "") return null;
	const directory = kind === "directory";
	const target = directory && !path.endsWith("/") ? `${path}/` : path;
	if (/[\u0000-\u001f\u007f-\u009f"]/u.test(target)) return null;
	const quoted = preserveQuote === true || /\s/u.test(target);
	if (!quoted) return `@${target}`;
	return directory ? `@"${target}` : `@"${target}"`;
};

const splitFileReferencePath = (path) => {
	const normalized = typeof path === "string" ? path.replace(/\\/gu, "/") : "";
	const trimmed = normalized.endsWith("/") ? normalized.slice(0, -1) : normalized;
	const slash = trimmed.lastIndexOf("/");
	return {
		name: slash >= 0 ? trimmed.slice(slash + 1) : trimmed,
		parent: slash > 0 ? trimmed.slice(0, slash) : ""
	};
};

const isPluginPackageName = (value) => typeof value === "string"
	&& /^(?:@[a-z0-9][a-z0-9._~-]*\/)?[a-z0-9][a-z0-9._~-]*$/u.test(value);

/** Canonical plugin mention understood by the native plugin-reference rule. */
const formatPluginReferenceMention = (packageName, label) => {
	if (!isPluginPackageName(packageName)) return null;
	const text = typeof label === "string" && label !== "" ? label : packageName;
	return `@[${text.replace(/[\\\]]/gu, (match) => `\\${match}`)}](dsh-plugin:${packageName})`;
};

const localizedTextValues = (value) => {
	if (typeof value === "string") return value === "" ? [] : [value];
	if (value === null || typeof value !== "object") return [];
	return Object.values(value).filter((item) => typeof item === "string" && item !== "");
};

const resolveLocalizedText = (value) => {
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

const editResendCloseIcon = () => h("svg", {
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
	h("path", { d: "M12 4l-8 8" }));

const editResendSendIcon = () => h("svg", {
	width: 16,
	height: 16,
	viewBox: "0 0 16 16",
	"aria-hidden": "true"
},
	h("path", {
		d: "M8.3125 0.980183C8.66767 1.0531 8.97902 1.20418 9.2627 1.43233C9.48724 1.61297 9.73029 1.85793 9.97949 2.10714L14.707 6.83468L13.293 8.24874L9 3.95577V15.0417H7V3.95577L2.70703 8.24874L1.29297 6.83468L6.02051 2.10714C6.26971 1.85793 6.51277 1.61297 6.7373 1.43233C6.97662 1.23986 7.28445 1.04402 7.6875 0.980183C7.8973 0.947006 8.1031 0.95516 8.3125 0.980183Z",
		fill: "currentColor"
	}));

const editResendSpinner = () => h("svg", {
	width: 16,
	height: 16,
	viewBox: "0 0 16 16",
	"aria-hidden": "true",
	"data-dsh-settings-plus-edit-spinner": ""
},
	h("circle", { cx: 8, cy: 8, r: 6, fill: "none", stroke: "currentColor", strokeOpacity: 0.35, strokeWidth: 2 }),
	h("path", { d: "M8 2a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" }));

const editResendPlusIcon = () => h("svg", {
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
	h("path", { d: "M2.5 8h11" }));

const editResendRefIcon = (kind) => h("svg", {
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
	kind === "folder"
		? h("path", { d: "M1.8 4.2h4.1l1.4 1.6h6.9v7H1.8z" })
		: kind === "session"
			? [h("path", { key: "bubble", d: "M2.2 3.1h11.6v7.7H7.2L4 13v-2.2H2.2z" })]
			: kind === "subagent"
				? [h("path", { key: "stem", d: "M4 2.4v11.2" }),
					h("path", { key: "branch", d: "M4 7.7h4a3 3 0 0 0 3-3V2.4" }),
					h("circle", { key: "agent", cx: 11, cy: 11.6, r: 1.6 })]
				: kind === "plugin"
					? [h("path", { key: "box", d: "M8 1.8l5.2 3v6.4L8 14.2l-5.2-3V4.8z" }),
						h("path", { key: "top", d: "M2.8 4.8L8 7.8l5.2-3" }),
						h("path", { key: "seam", d: "M8 7.8v6.4" })]
					: [h("path", { key: "file", d: "M3.8 1.8h5.1l3 3v9.4h-8.1z" }),
						h("path", { key: "fold", d: "M8.9 1.8v3h3" })]);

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
	const textareaRef = React.useRef(null);
	const pendingCaretRef = React.useRef(null);
	const referenceAbortRef = React.useRef(null);
	const referenceRequestRef = React.useRef(0);
	const [editing, setEditing] = React.useState(false);
	const [draft, setDraft] = React.useState("");
	const [busy, setBusy] = React.useState(false);
	const [editorTarget, setEditorTarget] = React.useState(null);
	const [referenceToken, setReferenceToken] = React.useState(null);
	const [referenceItems, setReferenceItems] = React.useState([]);
	const [referenceIndex, setReferenceIndex] = React.useState(0);
	const [referenceLoading, setReferenceLoading] = React.useState(false);
	const [referencePopupPosition, setReferencePopupPosition] = React.useState(null);
	const referenceOpen = referenceToken !== null;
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
		const row = editorTarget.parentElement;
		if (editing) {
			try {
				if (row !== null) row.setAttribute(EDIT_ROW_ATTRIBUTE, "");
			} catch (_error) {
				/* detached row */
			}
			return () => {
				try {
					if (row !== null) row.removeAttribute(EDIT_ROW_ATTRIBUTE);
					if (editorTarget.parentElement !== null) editorTarget.remove();
				} catch (_error) {
					/* detached row */
				}
			};
		}
		try {
			if (row !== null) row.removeAttribute(EDIT_ROW_ATTRIBUTE);
			editorTarget.remove();
		} catch (_error) {
			/* detached row */
		}
	}, [editorTarget, editing]);

	const clearReferences = () => {
		const controller = referenceAbortRef.current;
		referenceAbortRef.current = null;
		if (controller !== null && controller !== void 0) {
			try { controller.abort(); } catch (_error) { /* already aborted */ }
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
			try { previousController.abort(); } catch (_error) { /* already aborted */ }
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
			lookup = sessions !== void 0 && sessions !== null && typeof sessions.using === "function"
				? sessions.using(sessionId, { source: "referenceCandidates", signal: controller.signal }, load)
				: load();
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
				if (candidate === null || typeof candidate !== "object" || typeof candidate.path !== "string" || candidate.path === ""
					|| (candidate.kind !== "file" && candidate.kind !== "directory")) continue;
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
				listedSessions = sessions !== void 0 && sessions !== null && sessions.list !== void 0
					? sessions.list.getSnapshot().byId || {}
					: {};
			} catch (_error) {
				listedSessions = {};
			}
			for (const candidate of sessionCandidates) {
				if (candidate === null || typeof candidate !== "object" || typeof candidate.mention !== "string" || candidate.mention === "") continue;
				const summary = listedSessions[candidate.sessionId];
				const child = summary !== null && summary !== void 0 && summary.origin === "subagent" && summary.parentId === sessionId;
				const title = typeof candidate.displayTitle === "string" && candidate.displayTitle !== ""
					? candidate.displayTitle
					: typeof candidate.label === "string" && candidate.label !== "" ? candidate.label : candidate.sessionId;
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
				const description = resolveLocalizedText(bundle.meta?.description)
					|| (typeof bundle.description === "string" ? bundle.description : "");
				const search = [bundle.name, ...localizedTextValues(bundle.meta?.title), ...localizedTextValues(bundle.meta?.description),
					...(typeof bundle.description === "string" ? [bundle.description] : [])];
				if (needle !== "" && !search.some((value) => value.toLowerCase().includes(needle))) continue;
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
			pluginItems.sort((left, right) => Number(right.label.toLowerCase().startsWith(needle)) - Number(left.label.toLowerCase().startsWith(needle))
				|| left.packageName.localeCompare(right.packageName));
			items.push(...pluginItems);
			setReferenceItems(items);
			setReferenceIndex(0);
			setReferenceLoading(false);
		}).catch((error) => {
			if (referenceRequestRef.current !== requestId || controller.signal.aborted) return;
			setReferenceItems([]);
			setReferenceLoading(false);
			if (error !== null && typeof error === "object" && error.name === "AbortError") return;
			console.warn("dsh-settings-plus: 无法搜索可引用的内容", error);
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

	React.useEffect(() => {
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
				/* keep the uncapped fallback */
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
			try { window.removeEventListener("resize", resize); } catch (_error) { /* window disposed */ }
		};
	}, [draft, editing]);

	React.useEffect(() => {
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
			/* selection is best effort */
		}
		syncReferences(draft, caret);
	}, [draft, editing]);

	React.useEffect(() => () => {
		const controller = referenceAbortRef.current;
		if (controller !== null && controller !== void 0) {
			try { controller.abort(); } catch (_error) { /* already aborted */ }
		}
	}, []);

	React.useEffect(() => {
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
			const above = spaceAbove >= 220 || (spaceAbove >= spaceBelow && spaceAbove > 0);
			const available = above ? spaceAbove : spaceBelow;
			const maxHeight = Math.max(120, Math.min(300, available));
			setReferencePopupPosition(above
				? { left, width, bottom: Math.max(margin, viewportHeight - rect.top + 8), maxHeight }
				: { left, width, top: Math.max(margin, rect.bottom + 8), maxHeight });
		};
		update();
		window.addEventListener("resize", update);
		window.addEventListener("scroll", update, true);
		return () => {
			window.removeEventListener("resize", update);
			window.removeEventListener("scroll", update, true);
		};
	}, [editing, referenceOpen, draft]);

	React.useEffect(() => {
		if (!editing || !referenceOpen) return;
		const onPointerDown = (event) => {
			const target = event.target;
			if (target !== null && target !== void 0 && typeof target.closest === "function"
				&& (target.closest("[data-dsh-settings-plus-edit-card]") !== null
					|| target.closest("[data-dsh-settings-plus-edit-references]") !== null)) return;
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
				turn: mapping === void 0 ? (typeof result.turn === "number" ? result.turn : 1) : mapping.turn,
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
			console.warn("dsh-settings-plus: 在原有消息上编辑并重发失败", error);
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
		const sends = state.sendShortcut === "ctrlEnter"
			? modifier
			: !modifier && event.shiftKey !== true && event.altKey !== true;
		if (!sends) return;
		event.preventDefault();
		submit();
	};

	const insertReferenceTrigger = () => {
		if (busy) return;
		const element = textareaRef.current;
		const caret = element !== null && element !== void 0 && typeof element.selectionStart === "number"
			? element.selectionStart
			: draft.length;
		try {
			if (element !== null && element !== void 0) {
				element.focus();
				element.setSelectionRange(caret, caret);
			}
		} catch (_error) {
			/* focus is best effort */
		}
		syncReferences(draft, caret, { start: caret, end: caret, prefix: "", query: "", quoted: false });
	};

	if (editing) {
		const ui = primitives();
		const Tooltip = ui !== void 0 && ui !== null ? ui.Tooltip : void 0;
		const withTooltip = (label, side, child) => typeof Tooltip === "function"
			? h(Tooltip, { label, side }, child)
			: h("span", { title: label, style: { display: "inline-flex" } }, child);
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
			onMouseDown: (event) => { event.preventDefault(); },
			onClick: insertReferenceTrigger
		}, editResendPlusIcon());
		let referenceMenu = null;
		if (referenceToken !== null) {
			let referenceContent = null;
			if (referenceItems.length === 0) {
				referenceContent = h("div", { "data-dsh-settings-plus-edit-ref-empty": "" },
					referenceLoading ? t("editResendRefSearching") : t("editResendRefEmpty"));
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
					content.push(h("button", {
						key: `dsh-settings-plus-ref-${index}-${item.source}-${item.mention || item.path || ""}`,
						type: "button",
						role: "option",
						"aria-selected": index === referenceIndex,
						"data-dsh-settings-plus-edit-ref-item": "",
						"data-dsh-settings-plus-edit-ref-active": index === referenceIndex ? "" : void 0,
						onMouseDown: (event) => { event.preventDefault(); },
						onMouseEnter: () => { setReferenceIndex(index); },
						onClick: () => { chooseReference(item); }
					},
						h("span", { "data-dsh-settings-plus-edit-ref-icon": "" }, editResendRefIcon(item.icon)),
						h("span", { "data-dsh-settings-plus-edit-ref-name": "" }, item.label),
						item.secondary === "" ? null : h("span", { "data-dsh-settings-plus-edit-ref-parent": "" }, item.secondary)));
				});
				referenceContent = content;
			}
			if (referencePopupPosition !== null && referenceContent !== null) {
				const popupStyle = {
					position: "fixed",
					left: `${referencePopupPosition.left}px`,
					width: `${referencePopupPosition.width}px`,
					maxHeight: `${referencePopupPosition.maxHeight}px`,
					zIndex: 1000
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
		const referencePortal = referenceMenu !== null && ReactDOM !== null && ReactDOM !== void 0
			&& typeof ReactDOM.createPortal === "function"
			? ReactDOM.createPortal(referenceMenu, document.body)
			: null;
		const card = h("div", { "data-dsh-settings-plus-edit-card": "" },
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
				onClick: (event) => { syncReferences(draft, event.currentTarget.selectionStart ?? draft.length); },
				onKeyUp: (event) => {
					if (/^(Arrow|Home$|End$|Page)/u.test(event.key)) {
						syncReferences(draft, event.currentTarget.selectionStart ?? draft.length);
					}
				},
				onKeyDown
			}),
			withTooltip(closeLabel, "bottom", closeButton),
			h("div", { "data-dsh-settings-plus-edit-toolbar": "" },
				h("div", { "data-dsh-settings-plus-edit-tools": "" },
					withTooltip(addLabel, "top", addButton)),
				withTooltip(sendLabel, "top", sendButton)));
		const canPortal = ReactDOM !== null && ReactDOM !== void 0 && typeof ReactDOM.createPortal === "function"
			&& editorTarget !== null && editorTarget !== void 0;
		return canPortal ? h(React.Fragment, null, ReactDOM.createPortal(card, editorTarget), referencePortal) : null;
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

const clearOrphanedEditResendResults = () => {
	if (state.editResendResults.length > 0 && pendingEditResends.size === 0) setField("editResendResults", []);
};

export { EditResendAction, installEditResendObserver, settleEditResendResults, clearOrphanedEditResendResults };
