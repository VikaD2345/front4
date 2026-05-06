const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const required = [
  "practice-19-postgresql-api",
  "practice-20-mongodb-api",
  "practice-21-redis-cache",
  "practice-22-load-balancing",
  "practice-23-docker-compose-balancing",
  "practice-24-control-work-4",
];

let ok = true;

for (const dir of required) {
  const fullPath = path.join(root, dir);
  const exists = fs.existsSync(fullPath);
  const hasFrontend =
    fs.existsSync(path.join(fullPath, "public", "index.html")) ||
    fs.existsSync(path.join(fullPath, "backend", "public", "index.html"));
  console.log(`${exists && hasFrontend ? "OK" : "MISSING"} ${dir}`);
  ok = ok && exists && hasFrontend;
}

process.exit(ok ? 0 : 1);
