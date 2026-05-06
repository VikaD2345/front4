require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
const port = Number(process.env.PORT || 3000);
let useMemoryStore = false;
const memoryUsers = [];
let nextMemoryId = 1;

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const userSchema = new mongoose.Schema(
  {
    first_name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    last_name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    age: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
    versionKey: false,
  }
);

userSchema.set("toJSON", {
  transform(doc, ret) {
    ret.id = ret._id.toString();
    delete ret._id;
    ret.created_at = Math.floor(new Date(ret.created_at).getTime() / 1000);
    ret.updated_at = Math.floor(new Date(ret.updated_at).getTime() / 1000);
    return ret;
  },
});

const User = mongoose.model("User", userSchema);

function unixNow() {
  return Math.floor(Date.now() / 1000);
}

function createMemoryUser(payload) {
  const now = unixNow();
  const user = {
    id: String(nextMemoryId++),
    first_name: String(payload.first_name || "").trim(),
    last_name: String(payload.last_name || "").trim(),
    age: Number(payload.age),
    created_at: now,
    updated_at: now,
  };

  if (!user.first_name || !user.last_name || !Number.isFinite(user.age) || user.age < 0) {
    throw new Error("first_name, last_name and non-negative age are required");
  }

  memoryUsers.push(user);
  return user;
}

function updateMemoryUser(id, payload) {
  const user = memoryUsers.find((item) => item.id === id);
  if (!user) return null;

  if (payload.first_name !== undefined) user.first_name = String(payload.first_name).trim();
  if (payload.last_name !== undefined) user.last_name = String(payload.last_name).trim();
  if (payload.age !== undefined) user.age = Number(payload.age);

  if (!user.first_name || !user.last_name || !Number.isFinite(user.age) || user.age < 0) {
    throw new Error("first_name, last_name and non-negative age are required");
  }

  user.updated_at = unixNow();
  return user;
}

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    database: useMemoryStore ? "memory-demo" : "mongodb",
  });
});

app.post("/api/users", async (req, res) => {
  try {
    if (useMemoryStore) {
      return res.status(201).json(createMemoryUser(req.body));
    }

    const user = await User.create(req.body);
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get("/api/users", async (req, res) => {
  if (useMemoryStore) {
    return res.json(memoryUsers);
  }

  const users = await User.find().sort({ created_at: 1 });
  res.json(users);
});

app.get("/api/users/:id", async (req, res) => {
  if (useMemoryStore) {
    const user = memoryUsers.find((item) => item.id === req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    return res.json(user);
  }

  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: "Invalid user id" });
  }

  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });

  res.json(user);
});

app.patch("/api/users/:id", async (req, res) => {
  if (useMemoryStore) {
    try {
      const user = updateMemoryUser(req.params.id, req.body);
      if (!user) return res.status(404).json({ error: "User not found" });
      return res.json(user);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  }

  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: "Invalid user id" });
  }

  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete("/api/users/:id", async (req, res) => {
  if (useMemoryStore) {
    const index = memoryUsers.findIndex((item) => item.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: "User not found" });
    const [user] = memoryUsers.splice(index, 1);
    return res.json({ message: "User deleted", user });
  }

  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: "Invalid user id" });
  }

  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });

  res.json({ message: "User deleted", user });
});

mongoose
  .connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/practice20")
  .then(() => {
    app.listen(port, () => {
      console.log(`Practice 20 API started on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    useMemoryStore = true;
    console.warn("MongoDB is unavailable, started in memory demo mode:", error.message);
    app.listen(port, () => {
      console.log(`Practice 20 demo site started on http://localhost:${port}`);
    });
  });
