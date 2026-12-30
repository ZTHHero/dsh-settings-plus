import { isMac, state, subscribe } from "./core.js";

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

export { installKeyboard, installHint };
