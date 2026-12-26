import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve, dirname } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const routes = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]],
  ["/index.html", ["index.html", "text/html; charset=utf-8"]],
  ["/theme/preview.html", ["theme/preview.html", "text/html; charset=utf-8"]],
  ["/theme/theme.css", ["theme/theme.css", "text/css; charset=utf-8"]],
  ["/theme/theme.js", ["theme/theme.js", "text/javascript; charset=utf-8"]],
  ["/theme/tokens.json", ["theme/tokens.json", "application/json; charset=utf-8"]]
]);
const port = Number(process.env.PORT || 3000);
createServer(async (req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  const route = routes.get(path);
  if (!route || !["GET", "HEAD"].includes(req.method)) {
    res.writeHead(404).end();
    return;
  }
  try {
    const content = await readFile(resolve(root, route[0]));
    res.writeHead(200, { "Content-Type": route[1], "X-Content-Type-Options": "nosniff" });
    res.end(req.method === "HEAD" ? undefined : content);
  } catch {
    res.writeHead(500).end();
  }
}).listen(port, "127.0.0.1", () => {
  console.log("Preview: http://127.0.0.1:" + port + "/");
});
