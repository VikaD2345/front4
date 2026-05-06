const express = require("express");

const app = express();
const port = Number(process.env.PORT || 3000);
const serverId = process.env.SERVER_ID || `backend-${port}`;

app.use(express.static("public"));

app.get("/api/backend", (req, res) => {
  res.json({
    message: "Laptop store backend response",
    serverId,
    port,
    service: "laptop-catalog",
    timestamp: new Date().toISOString(),
  });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok", serverId, port });
});

app.listen(port, () => {
  console.log(`${serverId} started on http://localhost:${port}`);
});
