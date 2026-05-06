const http = require("http");
const fs = require("fs");
const path = require("path");

const port = Number(process.env.PORT || 3024);
const publicDir = path.join(__dirname, "public");

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
};

const services = [
  {
    id: "practice19",
    title: "Основная база клиентов",
    url: process.env.PRACTICE19_URL || "http://127.0.0.1:3000/health",
  },
  {
    id: "practice20",
    title: "Гибкая база клиентов",
    url: process.env.PRACTICE20_URL || "http://127.0.0.1:3020/health",
  },
  {
    id: "practice21",
    title: "Быстрый каталог",
    url: process.env.PRACTICE21_URL || "http://127.0.0.1:3021/health",
  },
  {
    id: "practice22",
    title: "Балансировка каталога",
    url: process.env.PRACTICE22_URL || "http://127.0.0.1:3022/api/backend",
  },
  {
    id: "practice23",
    title: "Контейнерная витрина",
    url: process.env.PRACTICE23_URL || "http://127.0.0.1:3023/api/backend",
  },
];

const serviceBases = {
  practice19: process.env.PRACTICE19_BASE_URL || "http://127.0.0.1:3000",
  practice20: process.env.PRACTICE20_BASE_URL || "http://127.0.0.1:3020",
  practice21: process.env.PRACTICE21_BASE_URL || "http://127.0.0.1:3021",
  practice22: process.env.PRACTICE22_BASE_URL || "http://127.0.0.1:3022",
  practice23: process.env.PRACTICE23_BASE_URL || "http://127.0.0.1:3023",
};

const notebooks = [
  {
    id: 1,
    name: "Lenovo IdeaPad Slim 5",
    cpu: "Ryzen 5",
    ram: "16 GB",
    storage: "512 GB SSD",
    price: 64990,
  },
  {
    id: 2,
    name: "ASUS Vivobook 16",
    cpu: "Intel Core i5",
    ram: "16 GB",
    storage: "1 TB SSD",
    price: 72990,
  },
  {
    id: 3,
    name: "HP Pavilion Plus",
    cpu: "Intel Core i7",
    ram: "16 GB",
    storage: "1 TB SSD",
    price: 89990,
  },
  {
    id: 4,
    name: "MSI Modern 15",
    cpu: "Ryzen 7",
    ram: "32 GB",
    storage: "1 TB SSD",
    price: 98990,
  },
];

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => resolve(body));
  });
}

async function readJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(1500) });
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return { body: text.slice(0, 120) };
  }
}

async function handleApi(req, res) {
  if (req.url === "/api/store") {
    sendJson(res, 200, {
      theme: "NovaBook laptop store",
      notebooks,
      modules: [
        { name: "Основная база клиентов" },
        { name: "Гибкая база клиентов" },
        { name: "Быстрый каталог и роли" },
        { name: "Балансировка каталога" },
        { name: "Контейнерная витрина" },
      ],
    });
    return;
  }

  if (req.url === "/api/status") {
    const results = await Promise.all(
      services.map(async (service) => {
        try {
          return {
            ...service,
            ok: true,
            data: await readJson(service.url),
          };
        } catch (error) {
          return {
            ...service,
            ok: false,
            error: error.message,
          };
        }
      })
    );
    sendJson(res, 200, results);
    return;
  }

  const proxyMatch = req.url.match(/^\/api\/proxy\/(practice\d+)(\/.*)$/);
  if (proxyMatch) {
    const [, serviceId, targetPath] = proxyMatch;
    const baseUrl = serviceBases[serviceId];
    if (!baseUrl) {
      sendJson(res, 404, { error: "Unknown service" });
      return;
    }

    try {
      const body = ["POST", "PUT", "PATCH", "DELETE"].includes(req.method)
        ? await readBody(req)
        : undefined;
      const response = await fetch(`${baseUrl}${targetPath}`, {
        method: req.method,
        headers: {
          "Content-Type": req.headers["content-type"] || "application/json",
          Authorization: req.headers.authorization || "",
        },
        body,
        signal: AbortSignal.timeout(3500),
      });
      const text = await response.text();
      res.writeHead(response.status, {
        "Content-Type": response.headers.get("content-type") || "application/json; charset=utf-8",
      });
      res.end(text);
    } catch (error) {
      sendJson(res, 502, { error: error.message });
    }
    return;
  }

  sendJson(res, 404, { error: "Not found" });
}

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

const server = http.createServer((req, res) => {
  if (req.url.startsWith("/api/")) {
    handleApi(req, res);
    return;
  }

  serveStatic(req, res);
});

server.listen(port, () => {
  console.log(`NovaBook store started on http://localhost:${port}`);
});
