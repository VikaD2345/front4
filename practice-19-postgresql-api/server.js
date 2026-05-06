require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
const port = Number(process.env.PORT || 3000);

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    "postgres://postgres:password@localhost:5432/practice19",
});

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      first_name VARCHAR(100) NOT NULL,
      last_name VARCHAR(100) NOT NULL,
      age INTEGER NOT NULL CHECK (age >= 0),
      created_at BIGINT NOT NULL DEFAULT EXTRACT(EPOCH FROM NOW())::BIGINT,
      updated_at BIGINT NOT NULL DEFAULT EXTRACT(EPOCH FROM NOW())::BIGINT
    );
  `);
}

function validateUserPayload(body, partial = false) {
  const errors = [];
  const required = ["first_name", "last_name", "age"];

  if (!partial) {
    for (const field of required) {
      if (body[field] === undefined || body[field] === "") {
        errors.push(`${field} is required`);
      }
    }
  }

  if (body.age !== undefined) {
    const age = Number(body.age);
    if (!Number.isInteger(age) || age < 0) {
      errors.push("age must be a non-negative integer");
    }
  }

  return errors;
}

app.get("/health", (req, res) => {
  res.json({ status: "ok", database: "postgresql" });
});

app.post("/api/users", async (req, res) => {
  const errors = validateUserPayload(req.body);
  if (errors.length) return res.status(400).json({ errors });

  const { first_name, last_name } = req.body;
  const age = Number(req.body.age);

  const result = await pool.query(
    `INSERT INTO users (first_name, last_name, age)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [first_name, last_name, age]
  );

  res.status(201).json(result.rows[0]);
});

app.get("/api/users", async (req, res) => {
  const result = await pool.query("SELECT * FROM users ORDER BY id ASC");
  res.json(result.rows);
});

app.get("/api/users/:id", async (req, res) => {
  const result = await pool.query("SELECT * FROM users WHERE id = $1", [
    req.params.id,
  ]);

  if (!result.rowCount) {
    return res.status(404).json({ error: "User not found" });
  }

  res.json(result.rows[0]);
});

app.patch("/api/users/:id", async (req, res) => {
  const errors = validateUserPayload(req.body, true);
  if (errors.length) return res.status(400).json({ errors });

  const current = await pool.query("SELECT * FROM users WHERE id = $1", [
    req.params.id,
  ]);

  if (!current.rowCount) {
    return res.status(404).json({ error: "User not found" });
  }

  const next = {
    first_name: req.body.first_name ?? current.rows[0].first_name,
    last_name: req.body.last_name ?? current.rows[0].last_name,
    age: req.body.age !== undefined ? Number(req.body.age) : current.rows[0].age,
  };

  const result = await pool.query(
    `UPDATE users
     SET first_name = $1, last_name = $2, age = $3,
         updated_at = EXTRACT(EPOCH FROM NOW())::BIGINT
     WHERE id = $4
     RETURNING *`,
    [next.first_name, next.last_name, next.age, req.params.id]
  );

  res.json(result.rows[0]);
});

app.delete("/api/users/:id", async (req, res) => {
  const result = await pool.query("DELETE FROM users WHERE id = $1 RETURNING *", [
    req.params.id,
  ]);

  if (!result.rowCount) {
    return res.status(404).json({ error: "User not found" });
  }

  res.json({ message: "User deleted", user: result.rows[0] });
});

initDb()
  .then(() => {
    app.listen(port, () => {
      console.log(`Practice 19 API started on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("Failed to start application:", error);
    process.exit(1);
  });
