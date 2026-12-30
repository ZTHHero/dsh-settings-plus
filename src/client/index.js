import {
	h, NAMESPACE, inject, t, refresh, setContext, setSettingsScope, setEditResendResultSettler, subscribe
} from "./core.js";
import { sessionService, workspaceCollectionService } from "./services.js";
import {
	EditResendAction, installEditResendObserver, settleEditResendResults, clearOrphanedEditResendResults
} from "./edit-resend.js";
import { DeleteSessionItem, installRowPruning, sessionContextActions } from "./workspace.js";
import {
	SettingsSection, BundleConfig, applyDeepSeekVisibility, installDeepSeekVisibility, disposeDeepSeekVisibility
} from "./settings-ui.js";
import { installSettingsResize } from "./settings-resize.js";
import { installKeyboard, installHint } from "./interactions.js";
import { installStyles } from "./styles.js";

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
	/* Results left by an earlier page or plugin lifetime have no waiter; clear them. */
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

export { apply, inject };
