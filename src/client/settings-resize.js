import { t, state, setField, subscribe, normalizeSettingsSize } from "./core.js";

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

export { installSettingsResize };
