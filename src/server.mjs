// Minimal Node server (no external dependencies) serving the static site.
// Compute hands the server its port via process.env.PORT; listen on 0.0.0.0.
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Built layout: dist/server/entry.mjs  +  dist/client/index.html
const htmlPath = path.resolve(__dirname, "../client/index.html");

const PORT = Number(process.env.PORT || 3000);
const HOST = "0.0.0.0";

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  if (url.pathname === "/healthz") {
    res.writeHead(200, { "content-type": "text/plain; charset=utf-8" });
    res.end("ok");
    return;
  }
  if (url.pathname === "/" || url.pathname === "/index.html") {
    try {
      const html = await readFile(htmlPath, "utf-8");
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(html);
    } catch (err) {
      res.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
      res.end("Failed to read index.html");
    }
    return;
  }
  res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
  res.end("Not found");
});

server.listen(PORT, HOST, () => {
  console.log(`chen-peisi-zhu-shimao listening on http://${HOST}:${PORT}`);
});
