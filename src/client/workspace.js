import { h, t, TEXT, state, setField, getContext, primitives } from "./core.js";
import { workspaceService, workspaceCollectionService, sessionService } from "./services.js";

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
		if (getContext() !== null && getContext().contextMenus !== undefined && typeof getContext().contextMenus.notify === "function") {
			getContext().contextMenus.notify(t("moveQueued").replace("{name}", targetTitle), true);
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

export {
	ungroupedSessionIds, archiveSession, canDeleteSession, defaultWorkspace, findWorkspaceByPath, pendingMigrationCount, samePath,
	recordPendingDirectory, pickDirectory, openDirectory, installRowPruning, DeleteSessionItem, sessionContextActions
};
