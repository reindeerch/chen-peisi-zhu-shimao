// Build: copy the static HTML into dist/client/ and the server into
// dist/server/entry.mjs, the layout Prisma Compute expects (per the
// Astro marketing-site guide, adapted to a plain Node server).
import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");

await mkdir(path.join(dist, "client"), { recursive: true });
await mkdir(path.join(dist, "server"), { recursive: true });

await cp(path.join(root, "site/index.html"), path.join(dist, "client/index.html"));
await cp(path.join(root, "src/server.mjs"), path.join(dist, "server/entry.mjs"));

const html = await readFile(path.join(dist, "client/index.html"), "utf-8");
if (!html.includes("陈佩斯")) throw new Error("Built HTML does not contain 陈佩斯");
console.log(`Build complete: dist/client/index.html (${html.length} chars), dist/server/entry.mjs`);
