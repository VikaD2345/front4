require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { createClient } = require("redis");

const app = express();
const port = Number(process.env.PORT || 3000);

const ACCESS_SECRET = process.env.ACCESS_SECRET || "access_secret";
const REFRESH_SECRET = process.env.REFRESH_SECRET || "refresh_secret";
const USERS_CACHE_TTL = 60;
const PRODUCTS_CACHE_TTL = 600;

const users = [];
const products = [
  {
    id: "1",
    name: "Lenovo IdeaPad Slim 5",
    price: 64990,
    description: "15.6 inch laptop with Ryzen 5, 16 GB RAM and 512 GB SSD",
  },
  {
    id: "2",
    name: "ASUS Vivobook 16",
    price: 72990,
    description: "16 inch laptop with Intel Core i5, 16 GB RAM and 1 TB SSD",
  },
];
const refreshTokens = new Set();
const memoryCache = new Map();
let redisAvailable = true;

const redisClient = createClient({
  url: process.env.REDIS_URL || "redis://127.0.0.1:6379",
  socket: {
    connectTimeout: 1500,
    reconnectStrategy: false,
  },
});

redisClient.on("error", (error) => {
  console.error("Redis error:", error.message);
});

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

function publicUser(user) {
  return {
    id: user.id,
    username: user.username,
    role: user.role,
    blocked: user.blocked,
  };
}

function generateAccessToken(user) {
  return jwt.sign(
    { sub: user.id, username: user.username, role: user.role },
    ACCESS_SECRET,
    { expiresIn: "15m" }
  );
}

function generateRefreshToken(user) {
  return jwt.sign(
    { sub: user.id, username: user.username, role: user.role },
    REFRESH_SECRET,
    { expiresIn: "7d" }
  );
}

function authMiddleware(req, res, next) {
  const [scheme, token] = String(req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Missing Authorization header" });
  }

  try {
    const payload = jwt.verify(token, ACCESS_SECRET);
    const user = users.find((item) => item.id === payload.sub);
    if (!user || user.blocked) {
      return res.status(401).json({ error: "User not found or blocked" });
    }
    req.user = payload;
    next();
  } catch (error) {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

function roleMiddleware(roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Forbidden" });
    }
    next();
  };
}

function cacheMiddleware(keyBuilder, ttl) {
  return async (req, res, next) => {
    try {
      const key = keyBuilder(req);
      const cached = await cacheGet(key);
      if (cached) {
        return res.json({ source: "cache", data: JSON.parse(cached) });
      }
      req.cacheKey = key;
      req.cacheTTL = ttl;
    } catch (error) {
      console.error("Cache read error:", error.message);
    }
    next();
  };
}

async function saveToCache(key, data, ttl) {
  if (!key) return;
  await cacheSet(key, JSON.stringify(data), ttl);
}

async function cacheGet(key) {
  if (redisAvailable) {
    return redisClient.get(key);
  }

  const cached = memoryCache.get(key);
  if (!cached) return null;
  if (cached.expiresAt <= Date.now()) {
    memoryCache.delete(key);
    return null;
  }
  return cached.value;
}

async function cacheSet(key, value, ttl) {
  if (redisAvailable) {
    await redisClient.set(key, value, { EX: ttl });
    return;
  }

  memoryCache.set(key, {
    value,
    expiresAt: Date.now() + ttl * 1000,
  });
}

async function cacheDel(...keys) {
  if (redisAvailable) {
    await redisClient.del(keys);
    return;
  }

  for (const key of keys) {
    memoryCache.delete(key);
  }
}

async function invalidateUsersCache(id) {
  await cacheDel("users:all", ...(id ? [`users:${id}`] : []));
}

async function invalidateProductsCache(id) {
  await cacheDel("products:all", ...(id ? [`products:${id}`] : []));
}

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    cache: redisAvailable ? "redis" : "memory-demo",
  });
});

app.post("/api/auth/register", async (req, res) => {
  const { username, password, role = "user" } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "username and password are required" });
  }

  if (users.some((user) => user.username === username)) {
    return res.status(409).json({ error: "username already exists" });
  }

  const user = {
    id: String(users.length + 1),
    username,
    passwordHash: await bcrypt.hash(password, 10),
    role,
    blocked: false,
  };

  users.push(user);
  await invalidateUsersCache();
  res.status(201).json(publicUser(user));
});

app.post("/api/auth/login", async (req, res) => {
  const { username, password } = req.body;
  const user = users.find((item) => item.username === username);
  if (!user || user.blocked || !(await bcrypt.compare(password || "", user.passwordHash))) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  refreshTokens.add(refreshToken);
  res.json({ accessToken, refreshToken });
});

app.post("/api/auth/refresh", (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshTokens.has(refreshToken)) {
    return res.status(401).json({ error: "Invalid refresh token" });
  }

  try {
    const payload = jwt.verify(refreshToken, REFRESH_SECRET);
    const user = users.find((item) => item.id === payload.sub);
    if (!user || user.blocked) {
      return res.status(401).json({ error: "User not found or blocked" });
    }

    refreshTokens.delete(refreshToken);
    const accessToken = generateAccessToken(user);
    const nextRefreshToken = generateRefreshToken(user);
    refreshTokens.add(nextRefreshToken);
    res.json({ accessToken, refreshToken: nextRefreshToken });
  } catch (error) {
    res.status(401).json({ error: "Invalid refresh token" });
  }
});

app.get(
  "/api/users",
  authMiddleware,
  roleMiddleware(["admin"]),
  cacheMiddleware(() => "users:all", USERS_CACHE_TTL),
  async (req, res) => {
    const data = users.map(publicUser);
    await saveToCache(req.cacheKey, data, req.cacheTTL);
    res.json({ source: "server", data });
  }
);

app.get(
  "/api/users/:id",
  authMiddleware,
  roleMiddleware(["admin"]),
  cacheMiddleware((req) => `users:${req.params.id}`, USERS_CACHE_TTL),
  async (req, res) => {
    const user = users.find((item) => item.id === req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    const data = publicUser(user);
    await saveToCache(req.cacheKey, data, req.cacheTTL);
    res.json({ source: "server", data });
  }
);

app.put("/api/users/:id", authMiddleware, roleMiddleware(["admin"]), async (req, res) => {
  const user = users.find((item) => item.id === req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });

  if (req.body.username !== undefined) user.username = req.body.username;
  if (req.body.role !== undefined) user.role = req.body.role;
  if (req.body.blocked !== undefined) user.blocked = Boolean(req.body.blocked);

  await invalidateUsersCache(user.id);
  res.json(publicUser(user));
});

app.delete("/api/users/:id", authMiddleware, roleMiddleware(["admin"]), async (req, res) => {
  const user = users.find((item) => item.id === req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });

  user.blocked = true;
  await invalidateUsersCache(user.id);
  res.json({ message: "User blocked", user: publicUser(user) });
});

app.post("/api/products", authMiddleware, roleMiddleware(["seller", "admin"]), async (req, res) => {
  const { name, price, description = "" } = req.body;
  if (!name || price === undefined) {
    return res.status(400).json({ error: "name and price are required" });
  }

  const product = {
    id: String(Math.max(0, ...products.map((item) => Number(item.id))) + 1),
    name,
    price: Number(price),
    description,
  };

  products.push(product);
  await invalidateProductsCache();
  res.status(201).json(product);
});

app.get(
  "/api/products",
  authMiddleware,
  roleMiddleware(["user", "seller", "admin"]),
  cacheMiddleware(() => "products:all", PRODUCTS_CACHE_TTL),
  async (req, res) => {
    await saveToCache(req.cacheKey, products, req.cacheTTL);
    res.json({ source: "server", data: products });
  }
);

app.get(
  "/api/products/:id",
  authMiddleware,
  roleMiddleware(["user", "seller", "admin"]),
  cacheMiddleware((req) => `products:${req.params.id}`, PRODUCTS_CACHE_TTL),
  async (req, res) => {
    const product = products.find((item) => item.id === req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });

    await saveToCache(req.cacheKey, product, req.cacheTTL);
    res.json({ source: "server", data: product });
  }
);

app.put("/api/products/:id", authMiddleware, roleMiddleware(["seller", "admin"]), async (req, res) => {
  const product = products.find((item) => item.id === req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });

  if (req.body.name !== undefined) product.name = req.body.name;
  if (req.body.price !== undefined) product.price = Number(req.body.price);
  if (req.body.description !== undefined) product.description = req.body.description;

  await invalidateProductsCache(product.id);
  res.json(product);
});

app.delete("/api/products/:id", authMiddleware, roleMiddleware(["seller", "admin"]), async (req, res) => {
  const index = products.findIndex((item) => item.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Product not found" });

  const [product] = products.splice(index, 1);
  await invalidateProductsCache(product.id);
  res.json({ message: "Product deleted", product });
});

redisClient
  .connect()
  .then(() => {
    app.listen(port, () => {
      console.log(`Practice 21 API started on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    redisAvailable = false;
    console.warn("Redis is unavailable, started in memory demo mode:", error.message);
    app.listen(port, () => {
      console.log(`Practice 21 demo site started on http://localhost:${port}`);
    });
  });
