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

export { installStyles };
