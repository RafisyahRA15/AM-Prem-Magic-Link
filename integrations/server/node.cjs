const http = require("node:http");
const theme = require("./theme-data.cjs");
http.createServer((req, res) => {
  if (req.method !== "GET" || req.url !== "/theme") { res.writeHead(404).end(); return; }
  res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(theme));
}).listen(process.env.PORT || 3000);
