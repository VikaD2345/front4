const fs = require("fs");
const http = require("http");
const path = require("path");

const port = Number(process.env.PORT || 3022);
const publicDir = path.join(__dirname, "public");
const backends = [
  { id: "backend-1", url: "http://127.0.0.1:3030" },
  { id: "backend-2", url: "http://127.0.0.1:3031" },
];
const backup = { id: "backup", url: "http://127.0.0.1:3032" };
let cursor = 0;

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
};

function serveStatic(req, res) {
  const cleanUrl = req.url.split("?")[0] === "/" ? "/index.html" : req.url.split("?")[0];
  const filePath = path.normalize(path.join(publicDir, cleanUrl));

  if (!filePath.startsWith(publicDir)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }

    res.writeHead(200, {
      "Content-Type": contentTypes[path.extname(filePath)] || "text/plain; charset=utf-8",
    });
    res.end(data);
  });
}

function proxyJson(target, res, fallbackTarget) {
  http
    .get(`${target.url}/api/backend`, (backendRes) => {
      let body = "";
      backendRes.on("data", (chunk) => {
        body += chunk;
      });
      backendRes.on("end", () => {
        res.writeHead(backendRes.statusCode || 200, {
          "Content-Type": "application/json; charset=utf-8",
        });
        res.end(body);
      });
    })
    .on("error", () => {
      if (fallbackTarget) {
        proxyJson(fallbackTarget, res);
        return;
      }
      res.writeHead(502, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ error: "All backend servers are unavailable" }));
    });
}

const server = http.createServer((req, res) => {
  if (req.url.startsWith("/api/backend")) {
    const target = backends[cursor % backends.length];
    cursor += 1;
    proxyJson(target, res, backup);
    return;
  }

  serveStatic(req, res);
});

server.listen(port, () => {
  console.log(`Practice 22 demo balancer started on http://localhost:${port}`);
});
