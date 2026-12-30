import { getContext } from "./core.js";

/** Read an optional Remote namespace without adding a hard plugin dependency. */
const resolveRemoteNamespace = (namespace) => {
	if (getContext() === null || getContext() === void 0) return void 0;
	try {
		const service = typeof getContext().get === "function" ? getContext().get("remote:" + namespace) : void 0;
		if (service !== void 0 && service !== null) return service;
	} catch (_error) {
		/* fall through to the public remote namespace */
	}
	try {
		const remote = getContext().remote;
		const service = remote !== void 0 && remote !== null ? remote[namespace] : void 0;
		return service !== void 0 && service !== null ? service : void 0;
	} catch (_error) {
		return void 0;
	}
};

const workspaceService = () => {
	try {
		return getContext() ? getContext().get("uiWorkspace") : void 0;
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
		const service = getContext() ? getContext().get("workspaces") : void 0;
		if (service !== void 0 && service !== null && service.list !== void 0) return service;
	} catch (_error) {
		/* fall through to the pre-0.4 location */
	}
	const ui = workspaceService();
	return ui === void 0 || ui === null ? void 0 : ui.workspaces;
};

const sessionService = () => {
	try {
		return getContext() ? getContext().get("sessions") : void 0;
	} catch (_error) {
		return void 0;
	}
};

export { workspaceService, workspaceCollectionService, sessionService, resolveRemoteNamespace };
