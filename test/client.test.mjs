/**
 * Minimal browser-half harness: executes `lib/client.js` with a fake Module
 * Loader, React hooks, and Workspace service so the settings row logic can be
 * asserted without a DOM. This deliberately does not emulate rendering; it
 * calls the component once and runs the effects it registered.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const here = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(join(here, "..", "lib", "client.js"), "utf8");
const WORKSPACE_ROW = "dsh-settings-plus-workspace";
const SHORTCUT_ROW = "dsh-settings-plus-send";
const SETTINGS_SECTION = "dsh-settings-plus";

function fakeReact() {
  const state = { effects: [], cursor: 0 };
  return {
    state,
    createElement(type, props, ...children) {
      const resolved = { ...(props || {}), children: children.length <= 1 ? children[0] : children };
      /* This harness has no reconciler: function components render inline so nested primitives are observable. */
      if (typeof type === "function") return type(resolved);
      return { type, props: resolved };
    },
    useReducer(reducer, initial) {
      state.cursor += 1;
      return [initial, () => {}];
    },
    useState(initial) {
      state.cursor += 1;
      return [initial, () => {}];
    },
    useEffect(callback) {
      state.cursor += 1;
      state.effects.push(callback);
    },
    useRef(initial) {
      state.cursor += 1;
      return { current: initial };
    },
    useId() {
      state.cursor += 1;
      return `test-${state.cursor}`;
    },
  };
}

/** The Host primitives the plugin asks for; `Menu` records its props and renders its anchor. */
function fakePrimitives() {
  const menuCalls = [];
  function FakeMenu(props) {
    menuCalls.push(props);
    return props.anchor;
  }
  function IconChevronDownOutlineRegular() {
    return null;
  }
  return { menuCalls, Menu: FakeMenu, IconChevronDownOutlineRegular };
}

function createFakeElement(tag) {
  const attributes = new Map();
  const listeners = new Map();
  const element = {
    tagName: String(tag).toUpperCase(),
    style: {},
    textContent: "",
    children: [],
    parentElement: null,
    setAttribute(name, value) {
      attributes.set(String(name), String(value));
    },
    getAttribute(name) {
      return attributes.has(String(name)) ? attributes.get(String(name)) : null;
    },
    hasAttribute(name) {
      return attributes.has(String(name));
    },
    removeAttribute(name) {
      attributes.delete(String(name));
    },
    addEventListener(type, listener) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(listener);
    },
    removeEventListener(type, listener) {
      const entries = listeners.get(type);
      if (entries === undefined) return;
      const at = entries.indexOf(listener);
      if (at !== -1) entries.splice(at, 1);
    },
    dispatch(type, event) {
      for (const listener of (listeners.get(type) || []).slice()) listener(event);
    },
    appendChild(child) {
      child.parentElement = this;
      this.children.push(child);
      return child;
    },
    removeChild(child) {
      const at = this.children.indexOf(child);
      if (at !== -1) this.children.splice(at, 1);
      child.parentElement = null;
      return child;
    },
    remove() {
      if (this.parentElement !== null) this.parentElement.removeChild(this);
    },
    focus() {
      this.focused = true;
    },
  };
  return element;
}

/** The small slice of a browser DOM the settings-dialog resize code touches. */
function createFakeDom(options = {}) {
  const resolveOverlayTop = () => {
    if (typeof dom.overlayTop === "number") return dom.overlayTop;
    const numbers = String(dom.overlayTop).match(/\d+(?:\.\d+)?/g) || [];
    const total = numbers.reduce((sum, number) => sum + Number(number), 0);
    return total > 0 ? total : 24;
  };
  const dom = {
    windowWidth: options.windowWidth ?? 1440,
    windowHeight: options.windowHeight ?? 1000,
    overlayTop: options.overlayTop ?? 24,
    panel: null,
    observers: new Set(),
    body: createFakeElement("body"),
    head: createFakeElement("head"),
    documentElement: createFakeElement("html"),
    createElement(tag) {
      const element = createFakeElement(tag);
      if (tag === "div") {
        element.getBoundingClientRect = () => {
          const viewportHeight = dom.hostWindow === undefined ? dom.windowHeight : dom.hostWindow.innerHeight;
          const isViewportProbe = String(element.style.cssText || "").includes("100vh");
          const width = parseFloat(element.style.width) || 0;
          const height = isViewportProbe
            ? Math.max(1, viewportHeight - 2 * Math.max(24, resolveOverlayTop()))
            : parseFloat(element.style.height) || 0;
          return { left: 0, top: 0, width, height, right: width, bottom: height };
        };
      }
      return element;
    },
    querySelector(selector) {
      return selector === '[data-shortcut-modal="settings"]' ? dom.panel : null;
    },
    querySelectorAll() {
      return [];
    },
    addEventListener() {},
    removeEventListener() {},
  };
  dom.documentElement.setAttribute("data-platform", options.platform ?? "win32");
  if (options.windowsTitlebar === true) dom.documentElement.setAttribute("data-windows-titlebar", "");
  dom.notifyMutations = () => {
    for (const observer of [...dom.observers]) observer.callback([]);
  };
  dom.openPanel = (panelOptions = {}) => {
    const panel = createFakeElement("div");
    panel.setAttribute("data-shortcut-modal", "settings");
    const width = panelOptions.width ?? options.panelWidth ?? 824;
    const height = panelOptions.height ?? options.panelHeight ?? 800;
    panel.getBoundingClientRect = () => ({
      left: 0,
      top: 0,
      width: parseFloat(panel.style.width) || width,
      height: parseFloat(panel.style.height) || height,
    });
    dom.panel = panel;
    dom.notifyMutations();
    return panel;
  };
  dom.closePanel = () => {
    dom.panel = null;
    dom.notifyMutations();
  };
  dom.resizeHandle = () => dom.panel === null
    ? null
    : dom.panel.children.find((child) => child.getAttribute("data-dsh-settings-plus-resize-handle") === "") ?? null;
  return dom;
}

function loadClient(options = {}) {
  const react = fakeReact();
  const primitivesModule = options.primitives;
  const contextMenuRegistrations = [];
  const components = new Map();
  const sectionIcons = new Map();
  const slotRegistrations = [];
  const setCalls = [];
  const listeners = new Set();
  const scope = {
    status: "ready",
    value: {
      sendShortcut: "ctrlEnter",
      defaultWorkspaceDirectory: "",
      pendingDefaultDirectory: "",
      switchFailure: "",
      deleteRequests: [],
    },
    getSnapshot() {
      return { status: this.status, value: this.value };
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    set(field, value) {
      setCalls.push([field, value]);
      this.value = { ...this.value, [field]: value };
      return Promise.resolve(true);
    },
  };
  const workspaceStore = {
    snapshot: { items: [], archivedSessionIds: [], pinnedSessionIds: [] },
    getSnapshot() {
      return this.snapshot;
    },
    subscribe() {
      return () => {};
    },
  };
  const sessionStore = {
    snapshot: { ids: [], byId: {} },
    getSnapshot() {
      return this.snapshot;
    },
    subscribe() {
      return () => {};
    },
  };
  const legacyWorkspaces = {
    list: workspaceStore,
    async create(input) {
      ui.created.push(input);
      return {
        ok: true,
        value: {
          workspace: { workspaceId: "w-created", path: input.path, title: "created", sessionIds: [] },
          created: true,
        },
      };
    },
  };
  const modernWorkspaces = {
    list: workspaceStore,
    environments: {
      getSnapshot: () => [],
      subscribe: () => () => {},
    },
    async create(input) {
      ui.created.push(input);
      return { workspaceId: "w-created", defaultEnvironmentId: "env-created", path: input.path, title: "created", sessionIds: [] };
    },
  };
  const splitWorkspaceService = options.workspaceService === "split";
  const ui = {
    created: [],
    opened: [],
    picked: "",
    workspaces: splitWorkspaceService ? undefined : legacyWorkspaces,
    async pickDirectory() {
      return ui.picked;
    },
    async openWorkspace(workspaceId) {
      ui.opened.push(workspaceId);
    },
    openSession() {},
  };
  const ctx = {
    configForms: { get: () => scope },
    slots: {
      inject(_name, factory) {
        factory();
      },
      register(spec, component) {
        slotRegistrations.push({ spec, component });
        /* The icon slot may reuse the section id; keep it out of the section map. */
        if (spec.name === "settings.section.icon") {
          sectionIcons.set(spec.id, component);
          return () => {};
        }
        if (typeof spec.id === "string") components.set(spec.id, component);
        return () => {};
      },
    },
    effect() {
      return () => {};
    },
    inject() {},
    get(name) {
      if (name === "uiWorkspace") return ui;
      if (name === "workspaces") return splitWorkspaceService ? modernWorkspaces : undefined;
      if (name === "sessions") return { list: sessionStore };
      return undefined;
    },
  };
  if (options.withContextMenus !== false) {
    ctx.contextMenus = {
      register(input) {
        contextMenuRegistrations.push(input);
        return () => {};
      },
    };
  }
  const exported = {};
  const document = options.dom ?? createFakeDom();
  const windowListeners = new Map();
  const window = {
    __ModuleLoader__: {
      load(entry) {
        Object.assign(exported, entry.factory((name) => {
          if (name === "react") return react;
          if (name === "@deepseek-ai/dsh-client-ui-primitives") return primitivesModule;
          return undefined;
        }));
      },
    },
    alert() {},
    confirm: () => true,
    localStorage: { getItem: () => null },
    innerWidth: document.windowWidth,
    innerHeight: document.windowHeight,
    addEventListener(type, listener) {
      if (!windowListeners.has(type)) windowListeners.set(type, []);
      windowListeners.get(type).push(listener);
    },
    removeEventListener(type, listener) {
      const entries = windowListeners.get(type);
      if (entries === undefined) return;
      const at = entries.indexOf(listener);
      if (at !== -1) entries.splice(at, 1);
    },
    dispatch(type, event) {
      for (const listener of (windowListeners.get(type) || []).slice()) listener(event);
    },
    getComputedStyle() {
      return {
        getPropertyValue(name) {
          return name === "--dsh-frame-overlay-top" ? String(document.overlayTop) : "";
        },
      };
    },
  };
  document.hostWindow = window;
  const navigator = { platform: "Win32", language: "zh-CN" };
  class FakeMutationObserver {
    constructor(callback) {
      this.callback = callback;
    }
    observe() {
      document.observers.add(this);
    }
    disconnect() {
      document.observers.delete(this);
    }
  }
  new Function("window", "navigator", "document", "MutationObserver", source)(window, navigator, document, FakeMutationObserver);
  /* Never install the exit hook while a test process is alive. */
  const originalOn = process.on;
  process.on = () => process;
  try {
    exported.apply(ctx);
  } finally {
    process.on = originalOn;
  }
  const section = components.get(SETTINGS_SECTION);
  assert.ok(section, "settings section registered");
  /* The rows now live inside the dedicated section; render it for row-level tests. */
  components.set(WORKSPACE_ROW, section);
  components.set(SHORTCUT_ROW, section);
  assert.ok(components.has(WORKSPACE_ROW), "workspace settings row registered");

  const harness = {
    react,
    ui,
    workspaceStore,
    sessionStore,
    dom: document,
    window,
    setCalls,
    contextMenuRegistrations,
    slotRegistrations,
    components,
    hasComponent(id) {
      return components.has(id);
    },
    setScope(value) {
      scope.value = {
        sendShortcut: "ctrlEnter",
        defaultWorkspaceDirectory: "",
        pendingDefaultDirectory: "",
        switchFailure: "",
        deleteRequests: [],
        ...value,
      };
      setCalls.length = 0;
      for (const listener of listeners) listener();
    },
    render(id = WORKSPACE_ROW, props = undefined) {
      react.state.cursor = 0;
      react.state.effects.length = 0;
      const tree = components.get(id)(props);
      for (const effect of react.state.effects.slice()) effect();
      return tree;
    },
  };
  return harness;
}

function flatten(node, out = []) {
  if (node === null || node === undefined || node === false) return out;
  if (typeof node === "string" || typeof node === "number") {
    out.push(String(node));
    return out;
  }
  if (Array.isArray(node)) {
    for (const child of node) flatten(child, out);
    return out;
  }
  if (typeof node === "object" && node.props !== undefined) flatten(node.props.children, out);
  return out;
}

function findButton(node, label) {
  if (node === null || node === undefined || typeof node !== "object") return undefined;
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findButton(child, label);
      if (found !== undefined) return found;
    }
    return undefined;
  }
  if (node.type === "button" && flatten(node.props?.children).includes(label)) return node;
  return findButton(node.props?.children, label);
}

function findElement(node, predicate) {
  if (node === null || node === undefined || typeof node !== "object") return undefined;
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findElement(child, predicate);
      if (found !== undefined) return found;
    }
    return undefined;
  }
  if (node.props !== undefined && predicate(node)) return node;
  return findElement(node.props?.children, predicate);
}

function collectElements(node, predicate, out = []) {
  if (node === null || node === undefined || typeof node !== "object") return out;
  if (Array.isArray(node)) {
    for (const child of node) collectElements(child, predicate, out);
    return out;
  }
  if (node.props !== undefined && predicate(node)) out.push(node);
  collectElements(node.props?.children, predicate, out);
  return out;
}

function findSwitch(node, label) {
  if (node === null || node === undefined || typeof node !== "object") return undefined;
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findSwitch(child, label);
      if (found !== undefined) return found;
    }
    return undefined;
  }
  if (node.type === "button" && node.props?.role === "switch" && node.props?.["aria-label"] === label) return node;
  return findSwitch(node.props?.children, label);
}

function pointerEvent(overrides = {}) {
  return {
    pointerId: 7,
    button: 0,
    isPrimary: true,
    clientX: 0,
    clientY: 0,
    preventDefault() {
      this.defaultPrevented = true;
    },
    stopPropagation() {
      this.propagationStopped = true;
    },
    ...overrides,
  };
}

test("the shortcut setting uses the Host Menu dropdown", () => {
  const primitives = fakePrimitives();
  const harness = loadClient({ primitives });
  harness.setScope({ sendShortcut: "ctrlEnter" });
  const tree = harness.render(SHORTCUT_ROW);
  assert.equal(primitives.menuCalls.length, 1);
  const menu = primitives.menuCalls[0];
  assert.equal(menu.selectedId, "ctrlEnter");
  assert.deepEqual(menu.items.map((item) => item.id), ["ctrlEnter", "enter"]);
  const optionTexts = menu.items.map((item) => flatten(item.label).join(" "));
  assert.match(optionTexts[0], /Ctrl\/Cmd\+Enter 发送/);
  assert.match(optionTexts[0], /Enter 换行/);
  assert.match(optionTexts[1], /Enter 发送/);
  assert.match(optionTexts[1], /Shift\+Enter 换行/);
  assert.equal(menu.align, "end");
  assert.equal(menu.portal, true);
  const trigger = findButton(tree, "Ctrl/Cmd+Enter 发送");
  assert.notEqual(trigger, undefined);
  assert.equal(trigger.props["aria-haspopup"], "menu");
  assert.equal(trigger.props["aria-expanded"], false);
  menu.onSelect("enter");
  assert.deepEqual(harness.setCalls, [["sendShortcut", "enter"]]);
});

test("delete sits in the footer right after archive without its own separator", () => {
  const harness = loadClient();
  assert.equal(harness.contextMenuRegistrations.length, 1);
  const registration = harness.contextMenuRegistrations[0];
  assert.equal(registration.target, "session");
  /* Native Archive registers at order 600 with afterContent; 601 follows it in the footer. */
  assert.equal(registration.order, 601);
  const actions = registration.resolve({ sessionId: "session-11111111-1111-4111-8111-111111111111", displayTitle: "Chat" });
  assert.equal(actions.length, 1);
  const action = actions[0];
  assert.equal(action.afterContent, true);
  assert.equal(action.separatorBefore, undefined);
  assert.equal(action.icon.key, "workspace.delete");
  assert.equal(action.label, "删除会话");
  assert.equal(action.danger, undefined);
  assert.equal(harness.hasComponent("dsh-settings-plus-delete-session"), false);
});

test("move submenu lists other workspaces and queues the chosen target", () => {
  const harness = loadClient({ workspaceService: "split" });
  const sessionId = "session-11111111-1111-4111-8111-111111111111";
  harness.workspaceStore.snapshot = {
    items: [
      { workspaceId: "w-old", path: "E:\\old", title: "default-workspace", sessionIds: [sessionId] },
      { workspaceId: "w-new", path: "E:\\new", title: "default-workspace", sessionIds: [] }
    ],
    archivedSessionIds: [],
    pinnedSessionIds: []
  };
  const registration = harness.contextMenuRegistrations[0];
  const actions = registration.resolve({ sessionId, displayTitle: "Chat" });
  assert.equal(actions.length, 2);
  const move = actions.find((action) => action.id === "move");
  assert.ok(move, "move submenu registered");
  assert.equal(move.label, "移动到工作区");
  assert.equal(move.icon.key, "dsh-settings-plus.move");
  assert.equal(move.afterContent, true);
  assert.equal(move.children.length, 1);
  assert.equal(move.children[0].label, "默认工作区");
  move.children[0].run();
  assert.deepEqual(harness.setCalls.at(-1), [
    "moveRequests",
    [{ sessionId, targetWorkspaceId: "w-new", targetPath: "E:\\new" }]
  ]);
});

test("the legacy slot remains the fallback when the Host has no context menu registry", () => {
  const harness = loadClient({ withContextMenus: false });
  assert.equal(harness.contextMenuRegistrations.length, 0);
  assert.equal(harness.hasComponent("dsh-settings-plus-delete-session"), true);
});

test("applied pending directory settles both settings fields", () => {
  const harness = loadClient();
  harness.setScope({ defaultWorkspaceDirectory: "E:\\old", pendingDefaultDirectory: "D:\\新建" });
  harness.workspaceStore.snapshot = {
    items: [{ workspaceId: "w-d", path: "D:\\新建", title: "default-workspace", sessionIds: [] }],
    archivedSessionIds: [],
    pinnedSessionIds: [],
  };
  const tree = harness.render();
  assert.deepEqual(harness.setCalls, [
    ["defaultWorkspaceDirectory", "D:\\新建"],
    ["pendingDefaultDirectory", ""],
  ]);
  const text = flatten(tree);
  const at = text.indexOf("默认工作区目录");
  assert.notEqual(at, -1);
  assert.deepEqual(text.slice(at, at + 2), ["默认工作区目录", "D:\\新建"]);
});

test("a target Workspace created before the switch does not count as applied", () => {
  const harness = loadClient();
  harness.setScope({ defaultWorkspaceDirectory: "E:\\old", pendingDefaultDirectory: "D:\\新建" });
  harness.workspaceStore.snapshot = {
    items: [
      { workspaceId: "w-e", path: "E:\\old", title: "default-workspace", sessionIds: [] },
      { workspaceId: "w-d", path: "D:\\新建", title: "新建", sessionIds: [] },
    ],
    archivedSessionIds: [],
    pinnedSessionIds: [],
  };
  const tree = harness.render();
  assert.deepEqual(harness.setCalls, []);
  assert.match(flatten(tree).join("\n"), /重启应用后生效/);
});

test("a pending directory that is not applied yet still asks for a restart", () => {
  const harness = loadClient();
  harness.setScope({ defaultWorkspaceDirectory: "E:\\old", pendingDefaultDirectory: "D:\\新建" });
  harness.workspaceStore.snapshot = {
    items: [{ workspaceId: "w-e", path: "E:\\old", title: "default-workspace", sessionIds: [] }],
    archivedSessionIds: [],
    pinnedSessionIds: [],
  };
  const tree = harness.render();
  assert.deepEqual(harness.setCalls, []);
  const text = flatten(tree).join("\n");
  assert.match(text, /已记录/);
  assert.match(text, /重启应用后生效/);
});

test("an exit-hook failure replaces the restart hint", () => {
  const harness = loadClient();
  harness.setScope({
    defaultWorkspaceDirectory: "E:\\old",
    pendingDefaultDirectory: "D:\\missing",
    switchFailure: "未找到目录：D:\\missing",
  });
  harness.workspaceStore.snapshot = {
    items: [{ workspaceId: "w-e", path: "E:\\old", title: "default-workspace", sessionIds: [] }],
    archivedSessionIds: [],
    pinnedSessionIds: [],
  };
  const text = flatten(harness.render()).join("\n");
  assert.match(text, /上次切换没有完成/);
  assert.doesNotMatch(text, /重启应用后生效/);
});

test("a renamed default Workspace is still found by its configured path", () => {
  const harness = loadClient();
  harness.setScope({ defaultWorkspaceDirectory: "D:\\renamed" });
  harness.workspaceStore.snapshot = {
    items: [{ workspaceId: "w-d", path: "D:\\renamed", title: "my project", sessionIds: [] }],
    archivedSessionIds: [],
    pinnedSessionIds: [],
  };
  const tree = harness.render();
  assert.ok(flatten(tree).includes("D:\\renamed"));
});

test("Open registers a Workspace that disappeared after an interrupted migration", async () => {
  const harness = loadClient();
  harness.setScope({ defaultWorkspaceDirectory: "E:\\old" });
  harness.workspaceStore.snapshot = { items: [], archivedSessionIds: [], pinnedSessionIds: [] };
  const tree = harness.render();
  const button = findButton(tree, "打开");
  assert.notEqual(button, undefined);
  button.props.onClick();
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.deepEqual(harness.ui.created, [{ path: "E:\\old" }]);
  assert.deepEqual(harness.ui.opened, ["w-created"]);
});

test("Open registers a missing Workspace through the 0.4 workspaces service", async () => {
  const harness = loadClient({ workspaceService: "split" });
  harness.setScope({ defaultWorkspaceDirectory: "E:\\old" });
  harness.workspaceStore.snapshot = { items: [], archivedSessionIds: [], pinnedSessionIds: [] };
  const tree = harness.render();
  const button = findButton(tree, "打开");
  assert.notEqual(button, undefined);
  button.props.onClick();
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.deepEqual(harness.ui.created, [{ path: "E:\\old" }]);
  assert.deepEqual(harness.ui.opened, ["w-created"]);
});

test("the settings section offers a switch for remembering the settings page size", () => {
  const harness = loadClient();
  const tree = harness.render();
  assert.match(flatten(tree).join("\n"), /记录设置页大小/);
  assert.match(flatten(tree).join("\n"), /拖动设置页右下角可调整大小/);
  let toggle = findSwitch(tree, "记录设置页大小");
  assert.notEqual(toggle, undefined);
  assert.equal(toggle.props["aria-checked"], "true");
  toggle.props.onClick();
  assert.deepEqual(harness.setCalls, [["rememberSettingsSize", false]]);
  toggle = findSwitch(harness.render(), "记录设置页大小");
  assert.equal(toggle.props["aria-checked"], "false");
  toggle.props.onClick();
  assert.deepEqual(harness.setCalls.at(-1), ["rememberSettingsSize", true]);
});

test("the Plugins page bundle configuration reuses every settings row", () => {
  const harness = loadClient();
  const registration = harness.slotRegistrations.find((entry) => entry.spec.name === "plugins.bundle.config");
  assert.ok(registration, "bundle configuration registered");
  assert.equal(registration.spec.key, "dsh-settings-plus");
  harness.react.state.cursor = 0;
  harness.react.state.effects.length = 0;
  const tree = registration.component({ view: "page" });
  for (const effect of harness.react.state.effects.slice()) effect();
  const pluginPageText = flatten(tree).join("\n");
  const settingsPageText = flatten(harness.render()).join("\n");
  for (const label of [
    "发送快捷键",
    "默认工作区目录",
    "记住窗口位置和大小",
    "记录设置页大小",
    "隐藏设置中的 DeepSeek 选项",
  ]) {
    assert.match(settingsPageText, new RegExp(label));
    assert.match(pluginPageText, new RegExp(label));
  }
  assert.match(pluginPageText, /选择发送消息的按键；另一个按键用于换行/);
  assert.match(pluginPageText, /在 设置 → 模型 中隐藏名为「DeepSeek」的提供方卡片/);
  /* The bundle hero already carries the title and version; the embedded form keeps only its rows. */
  assert.doesNotMatch(pluginPageText, /以下设置由 dsh-settings-plus 插件提供/);
});

test("the settings page uses the General Settings section layout", () => {
  const harness = loadClient();
  const tree = harness.render();
  const root = findElement(tree, (node) => node.props?.["data-dsh-settings-plus-settings"] !== undefined);
  assert.ok(root, "settings root rendered");
  assert.equal(root.props.style.padding, "8px 0");
  assert.equal(root.props.style.gap, "28px");
  const title = findElement(root, (node) => node.type === "h2");
  assert.equal(title.props.style.fontSize, "18px");
  assert.equal(title.props.style.lineHeight, "28px");
  assert.equal(title.props.style.fontWeight, 500);
  const groups = collectElements(root, (node) => node.props?.["data-dsh-settings-plus-group"] !== undefined);
  assert.equal(groups.length, 2);
  assert.deepEqual(
    groups.map((group) => flatten(findElement(group, (node) => node.type === "h3")).join("")),
    ["交互与工作区", "窗口与显示"],
  );
  for (const group of groups) {
    const heading = findElement(group, (node) => node.type === "h3");
    assert.equal(group.props["aria-labelledby"], heading.props.id);
    assert.ok(heading.props.id);
    const card = findElement(group, (node) => node.props?.["data-dsh-settings-plus-card"] !== undefined);
    assert.ok(card, "settings card rendered");
    assert.equal(card.props.style.padding, "0 16px");
    assert.match(card.props.style.border, /settings-card-stroke/);
    assert.match(card.props.style.background, /settings-card-fill/);
    const rows = collectElements(card, (node) => node.props?.["data-dsh-settings-plus-row"] !== undefined);
    assert.ok(rows.length >= 2, "rows sit inside the card");
  }
  assert.doesNotMatch(flatten(tree).join("\n"), /以下设置由 dsh-settings-plus 插件提供/);
});

test("the settings page restores its remembered size and clamps it to the viewport", () => {
  const dom = createFakeDom({ windowWidth: 1400, windowHeight: 900, overlayTop: 50 });
  const harness = loadClient({ dom });
  harness.setScope({ rememberSettingsSize: true, settingsSize: { width: 1100, height: 700 } });
  const panel = dom.openPanel();
  assert.equal(panel.style.width, "1100px");
  assert.equal(panel.style.height, "700px");

  harness.setScope({ rememberSettingsSize: true, settingsSize: { width: 2000, height: 2000 } });
  assert.equal(panel.style.width, "1352px");
  assert.equal(panel.style.height, "800px");

  harness.setScope({ rememberSettingsSize: true, settingsSize: { width: 100, height: 100 } });
  assert.equal(panel.style.width, "640px");
  assert.equal(panel.style.height, "480px");

  harness.setScope({ rememberSettingsSize: true, settingsSize: { width: "bad", height: 400 } });
  assert.equal(panel.style.width, "");
  assert.equal(panel.style.height, "");
});

test("a calc-based desktop overlay inset is resolved through layout before clamping", () => {
  const dom = createFakeDom({ windowWidth: 1400, windowHeight: 900, overlayTop: "calc(32px + 20px)" });
  const harness = loadClient({ dom });
  harness.setScope({ rememberSettingsSize: true, settingsSize: { width: 1200, height: 700 } });
  const panel = dom.openPanel();
  assert.equal(panel.style.width, "1200px");
  assert.equal(panel.style.height, "700px");

  harness.setScope({ rememberSettingsSize: true, settingsSize: { width: 1200, height: 1200 } });
  assert.equal(panel.style.height, "796px");
  const probe = dom.body.children.find((child) => child.getAttribute("data-dsh-settings-plus-size-probe") === "");
  assert.notEqual(probe, undefined);
  assert.match(probe.style.cssText, /var\(--dsh-frame-overlay-top, 24px\)/);
});

test("dragging the bottom-right grip resizes symmetrically and saves on release", () => {
  const dom = createFakeDom({ windowWidth: 1400, windowHeight: 900, overlayTop: 24 });
  const harness = loadClient({ dom });
  harness.setScope({ rememberSettingsSize: true, settingsSize: { width: 800, height: 600 } });
  const panel = dom.openPanel({ width: 800, height: 600 });
  const handle = dom.resizeHandle();
  assert.notEqual(handle, null);
  assert.equal(handle.getAttribute("type"), "button");
  assert.equal(handle.getAttribute("aria-label"), "调整设置页大小");
  assert.match(handle.getAttribute("title"), /方向键/);

  handle.dispatch("pointerdown", pointerEvent({ clientX: 700, clientY: 600 }));
  assert.equal(dom.documentElement.hasAttribute("data-dsh-settings-plus-resizing"), true);
  assert.equal(panel.style.width, "800px");
  assert.equal(panel.style.height, "600px");

  handle.dispatch("pointermove", pointerEvent({ clientX: 750, clientY: 630 }));
  assert.equal(panel.style.width, "900px");
  assert.equal(panel.style.height, "660px");
  assert.deepEqual(harness.setCalls, []);

  handle.dispatch("pointerup", pointerEvent({ clientX: 750, clientY: 630 }));
  assert.equal(dom.documentElement.hasAttribute("data-dsh-settings-plus-resizing"), false);
  assert.deepEqual(harness.setCalls, [["settingsSize", { width: 900, height: 660 }]]);
  assert.equal(panel.style.width, "900px");
  assert.equal(panel.style.height, "660px");

  handle.dispatch("pointerdown", pointerEvent({ clientX: 0, clientY: 0 }));
  handle.dispatch("pointermove", pointerEvent({ clientX: 9999, clientY: 9999 }));
  assert.equal(panel.style.width, "1352px");
  assert.equal(panel.style.height, "852px");
  handle.dispatch("pointerup", pointerEvent({ clientX: 9999, clientY: 9999 }));
  assert.deepEqual(harness.setCalls.at(-1), ["settingsSize", { width: 1352, height: 852 }]);

  dom.closePanel();
  const reopened = dom.openPanel();
  assert.notEqual(dom.resizeHandle(), null);
  assert.equal(reopened.style.width, "1352px");
  assert.equal(reopened.style.height, "852px");
});

test("arrow keys on the resize grip adjust the settings page size", () => {
  const dom = createFakeDom({ windowWidth: 1400, windowHeight: 900, overlayTop: 24 });
  const harness = loadClient({ dom });
  harness.setScope({ rememberSettingsSize: true, settingsSize: { width: 800, height: 600 } });
  const panel = dom.openPanel({ width: 800, height: 600 });
  const handle = dom.resizeHandle();
  handle.dispatch("keydown", { key: "ArrowRight", shiftKey: false, preventDefault() {}, stopPropagation() {} });
  assert.equal(panel.style.width, "816px");
  assert.deepEqual(harness.setCalls.at(-1), ["settingsSize", { width: 816, height: 600 }]);
  handle.dispatch("keydown", { key: "ArrowUp", shiftKey: true, preventDefault() {}, stopPropagation() {} });
  assert.equal(panel.style.height, "536px");
  assert.deepEqual(harness.setCalls.at(-1), ["settingsSize", { width: 816, height: 536 }]);
});

test("resizing still works with memory off, without saving or restoring the size", () => {
  const dom = createFakeDom({ windowWidth: 1400, windowHeight: 900, overlayTop: 24 });
  const harness = loadClient({ dom });
  harness.setScope({ rememberSettingsSize: false, settingsSize: { width: 1000, height: 700 } });
  const panel = dom.openPanel({ width: 824, height: 700 });
  assert.equal(panel.style.width, "");
  assert.equal(panel.style.height, "");
  const handle = dom.resizeHandle();
  assert.notEqual(handle, null);
  handle.dispatch("pointerdown", pointerEvent({ clientX: 500, clientY: 500 }));
  handle.dispatch("pointermove", pointerEvent({ clientX: 600, clientY: 540 }));
  assert.equal(panel.style.width, "1024px");
  assert.equal(panel.style.height, "780px");
  handle.dispatch("pointerup", pointerEvent({ clientX: 600, clientY: 540 }));
  assert.deepEqual(harness.setCalls.filter(([field]) => field === "settingsSize"), []);

  dom.closePanel();
  const reopened = dom.openPanel({ width: 824, height: 700 });
  assert.notEqual(dom.resizeHandle(), null);
  assert.equal(reopened.style.width, "");
  assert.equal(reopened.style.height, "");
});

test("turning memory back on remembers the visible size instead of an old saved size", () => {
  const dom = createFakeDom({ windowWidth: 1400, windowHeight: 900, overlayTop: 24 });
  const harness = loadClient({ dom });
  harness.setScope({ rememberSettingsSize: false, settingsSize: { width: 1000, height: 700 } });
  const panel = dom.openPanel({ width: 824, height: 700 });
  const handle = dom.resizeHandle();
  handle.dispatch("pointerdown", pointerEvent({ clientX: 500, clientY: 500 }));
  handle.dispatch("pointermove", pointerEvent({ clientX: 600, clientY: 550 }));
  handle.dispatch("pointerup", pointerEvent({ clientX: 600, clientY: 550 }));
  assert.equal(panel.style.width, "1024px");
  assert.equal(panel.style.height, "800px");

  harness.setScope({ rememberSettingsSize: true, settingsSize: { width: 1000, height: 700 } });
  assert.equal(panel.style.width, "1024px");
  assert.equal(panel.style.height, "800px");
  assert.deepEqual(harness.setCalls, [["settingsSize", { width: 1024, height: 800 }]]);

  harness.setScope({ rememberSettingsSize: false, settingsSize: { width: 1024, height: 800 } });
  assert.equal(panel.style.width, "1024px");
  assert.equal(panel.style.height, "800px");
  dom.closePanel();
  const reopened = dom.openPanel({ width: 824, height: 700 });
  assert.equal(reopened.style.width, "");
  assert.equal(reopened.style.height, "");
});

test("viewport changes clamp the open settings page and restore the saved size when space returns", () => {
  const dom = createFakeDom({ windowWidth: 1400, windowHeight: 900, overlayTop: 24 });
  const harness = loadClient({ dom });
  harness.setScope({ rememberSettingsSize: true, settingsSize: { width: 1200, height: 800 } });
  const panel = dom.openPanel();
  assert.equal(panel.style.width, "1200px");
  assert.equal(panel.style.height, "800px");

  harness.window.innerWidth = 1000;
  harness.window.innerHeight = 700;
  harness.window.dispatch("resize", {});
  assert.equal(panel.style.width, "952px");
  assert.equal(panel.style.height, "652px");
  assert.deepEqual(harness.setCalls, []);

  harness.window.innerWidth = 1400;
  harness.window.innerHeight = 900;
  harness.window.dispatch("resize", {});
  assert.equal(panel.style.width, "1200px");
  assert.equal(panel.style.height, "800px");
});

test("the narrow browser full-viewport layout hides the grip and widening brings it back", () => {
  const dom = createFakeDom({ windowWidth: 1400, windowHeight: 900, overlayTop: 24 });
  const harness = loadClient({ dom });
  harness.setScope({ rememberSettingsSize: true, settingsSize: { width: 1000, height: 700 } });
  const panel = dom.openPanel();
  assert.notEqual(dom.resizeHandle(), null);
  assert.equal(panel.style.width, "1000px");

  harness.window.innerWidth = 700;
  harness.window.dispatch("resize", {});
  assert.equal(dom.resizeHandle(), null);
  assert.equal(panel.style.width, "");
  assert.equal(panel.style.height, "");

  harness.window.innerWidth = 1200;
  harness.window.dispatch("resize", {});
  assert.notEqual(dom.resizeHandle(), null);
  assert.equal(panel.style.width, "1000px");
  assert.equal(panel.style.height, "700px");
});

const EDIT_RESEND_ACTION = "dsh-settings-plus-edit-resend";

function stoppedTurnChat(options = {}) {
  const reason = options.reason ?? { kind: "aborted", reason: { kind: "user" } };
  const turn = {
    turn: 1,
    start: { seq: 10 },
    end: { seq: 20, data: { reason } },
    status: "closed",
  };
  const userNode = {
    kind: "user",
    anchorSeq: 12,
    data: {
      messageId: "m1",
      seq: 12,
      content: options.content ?? [{ type: "text", text: "请修改这段提示词" }],
    },
  };
  return {
    order: ["u1"],
    nodes: { values: () => [userNode] },
    timeline: {
      turnOrder: options.turnOrder ?? [1],
      turns: new Map([[1, turn]]),
    },
  };
}

function editResendProps(chat, overrides = {}) {
  return {
    sessionId: "s1",
    messageId: "m1",
    useChat: selector => selector(chat),
    useSession: selector => selector({ running: false, pendingSubmissions: [], openState: "open" }),
    useInput: selector => selector({ phase: "plain", draft: "", attachmentIds: [], queue: [] }),
    useSessions: selector => selector({ byId: { s1: { origin: undefined, retainedBy: { mainView: 1 } } } }),
    ...overrides,
  };
}

test("a stopped prompt gets an icon-only edit action", () => {
  const tooltipCalls = [];
  const harness = loadClient({
    primitives: {
      Tooltip(props) {
        tooltipCalls.push(props);
        return props.children;
      },
    },
  });
  assert.ok(harness.hasComponent(EDIT_RESEND_ACTION), "user-message action registered");
  const tree = harness.render(EDIT_RESEND_ACTION, editResendProps(stoppedTurnChat()));
  const button = findElement(tree, node => node.props?.["data-dsh-settings-plus-edit-resend"] !== undefined);
  assert.ok(button !== null, "stopped latest prompt shows the action");
  assert.equal(button.props.type, "button");
  assert.equal(button.props["data-dsh-settings-plus-edit-resend"], "");
  assert.equal(button.props["aria-label"], "编辑");
  assert.equal(button.props.title, undefined, "the native Tooltip replaces the title attribute");
  assert.equal(tooltipCalls.length, 1);
  assert.equal(tooltipCalls[0].label, "编辑");
  assert.equal(tooltipCalls[0].side, "bottom");
  assert.equal(flatten(button).join(""), "", "the action shows only the pencil icon");
});

test("without the Tooltip primitive the edit label falls back to a title", () => {
  const harness = loadClient();
  const tree = harness.render(EDIT_RESEND_ACTION, editResendProps(stoppedTurnChat()));
  const button = findElement(tree, node => node.props?.["data-dsh-settings-plus-edit-resend"] !== undefined);
  assert.equal(button.props.title, "编辑");
  assert.equal(button.props["aria-label"], "编辑");
});

test("the edit-and-resend action stays hidden outside the eligible stopped state", () => {
  const harness = loadClient();
  const eligible = editResendProps(stoppedTurnChat());
  assert.ok(harness.render(EDIT_RESEND_ACTION, eligible), "sanity: baseline renders");

  const completed = editResendProps(stoppedTurnChat({ reason: { kind: "completed" } }));
  assert.equal(harness.render(EDIT_RESEND_ACTION, completed), null, "completed turn");

  const hooked = editResendProps(stoppedTurnChat({ reason: { kind: "aborted", reason: { kind: "hook", reason: "x" } } }));
  assert.equal(harness.render(EDIT_RESEND_ACTION, hooked), null, "non-user stop");

  const older = editResendProps(stoppedTurnChat({ turnOrder: [1, 2] }));
  assert.equal(harness.render(EDIT_RESEND_ACTION, older), null, "not the latest turn");

  const running = editResendProps(stoppedTurnChat(), {
    useSession: selector => selector({ running: true, pendingSubmissions: [], openState: "open" }),
  });
  assert.equal(harness.render(EDIT_RESEND_ACTION, running), null, "running session");

  const drafting = editResendProps(stoppedTurnChat(), {
    useInput: selector => selector({ phase: "plain", draft: "新的草稿", attachmentIds: [], queue: [] }),
  });
  assert.ok(harness.render(EDIT_RESEND_ACTION, drafting), "an unrelated composer draft does not block inline editing");

  const queued = editResendProps(stoppedTurnChat(), {
    useInput: selector => selector({ phase: "plain", draft: "", attachmentIds: [], queue: [{}] }),
  });
  assert.equal(harness.render(EDIT_RESEND_ACTION, queued), null, "pending queued input");

  const attached = editResendProps(stoppedTurnChat({
    content: [{ type: "text", text: "看这张图" }, { type: "image", attachment: { id: "image" } }],
  }));
  assert.equal(harness.render(EDIT_RESEND_ACTION, attached), null, "message with an attachment");

  const side = editResendProps(stoppedTurnChat(), {
    useSessions: selector => selector({ byId: { s1: { origin: "side", retainedBy: { mainView: 1 } } } }),
  });
  assert.equal(harness.render(EDIT_RESEND_ACTION, side), null, "side conversation");

  const background = editResendProps(stoppedTurnChat(), {
    useSessions: selector => selector({ byId: { s1: { origin: undefined, retainedBy: { mainView: 0 } } } }),
  });
  assert.equal(harness.render(EDIT_RESEND_ACTION, background), null, "not the main view");

});
