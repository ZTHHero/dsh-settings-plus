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

function loadClient(options = {}) {
  const react = fakeReact();
  const primitivesModule = options.primitives;
  const contextMenuRegistrations = [];
  const components = new Map();
  const sectionIcons = new Map();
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
  const ui = {
    created: [],
    opened: [],
    picked: "",
    workspaces: {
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
    },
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
        /* The icon slot may reuse the section id; keep it out of the section map. */
        if (spec.name === "settings.section.icon") {
          sectionIcons.set(spec.id, component);
          return () => {};
        }
        components.set(spec.id, component);
        return () => {};
      },
    },
    effect() {
      return () => {};
    },
    inject() {},
    get(name) {
      if (name === "uiWorkspace") return ui;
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
    localStorage: { getItem: () => null },
  };
  const navigator = { platform: "Win32", language: "zh-CN" };
  const document = {
    querySelector: () => null,
    addEventListener() {},
    removeEventListener() {},
    createElement: () => ({ setAttribute() {}, style: {}, appendChild() {}, textContent: "" }),
    body: { appendChild() {}, removeChild() {} },
  };
  new Function("window", "navigator", "document", source)(window, navigator, document);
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
    setCalls,
    contextMenuRegistrations,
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
    render(id = WORKSPACE_ROW) {
      react.state.cursor = 0;
      react.state.effects.length = 0;
      const tree = components.get(id)();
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
  const harness = loadClient();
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
    [{ sessionId, targetPath: "E:\\new" }]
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
