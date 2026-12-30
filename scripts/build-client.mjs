import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const entry = resolve(root, "src/client/index.js");
const outfile = resolve(root, "lib/client.js");

const result = await build({
	entryPoints: [entry],
	bundle: true,
	write: false,
	format: "cjs",
	platform: "browser",
	target: "es2022",
	external: ["react", "react-dom", "@deepseek-ai/dsh-client-ui-primitives"],
	legalComments: "none",
	logLevel: "warning"
});

const code = result.outputFiles[0].text.trimEnd();
const indented = code.split("\n").map((line) => line === "" ? "" : `\t\t${line}`).join("\n");
const wrapped = [
	"window.__ModuleLoader__.load({",
	'\tid: "dsh-settings-plus",',
	"\tfactory: (require) => {",
	"\t\tvar module = { exports: {} };",
	"",
	indented,
	"",
	"\t\treturn module.exports;",
	"\t}",
	"});",
	""
].join("\n");

await mkdir(dirname(outfile), { recursive: true });
await writeFile(outfile, wrapped, "utf8");
console.log(`Built ${outfile} (${Buffer.byteLength(wrapped)} bytes)`);
