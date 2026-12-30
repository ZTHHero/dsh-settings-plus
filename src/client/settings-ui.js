import { React, h, t, state, setField, PLUGIN_VERSION, useExternal, primitives } from "./core.js";
import { workspaceService, workspaceCollectionService, sessionService } from "./services.js";
import {
	archiveSession, defaultWorkspace, findWorkspaceByPath, openDirectory, pendingMigrationCount, pickDirectory, recordPendingDirectory,
	samePath, ungroupedSessionIds
} from "./workspace.js";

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

const disposeDeepSeekVisibility = () => {
	if (deepSeekObserver !== null) {
		try { deepSeekObserver.disconnect(); } catch (_error) { /* already gone */ }
		deepSeekObserver = null;
	}
	restoreDeepSeekCards();
};

export { SettingsSection, BundleConfig, applyDeepSeekVisibility, installDeepSeekVisibility, disposeDeepSeekVisibility };
