const express = require("express");

const app = express();
const port = Number(process.env.PORT || 3000);
const serverId = process.env.SERVER_ID || "backend";

app.use(express.static("public"));

app.get("/api/backend", (req, res) => {
  res.json({
    message: "Laptop store docker backend response",
    serverId,
    port,
    service: "laptop-catalog",
    timestamp: new Date().toISOString(),
  });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok", serverId });
});

app.listen(port, "0.0.0.0", () => {
  console.log(`${serverId} started on port ${port}`);
});
