// Disable WebAssembly to prevent memory errors
process.env.WASM_BINARY_FILE = "";

import "dotenv/config";
import express from "express";
import { handler as ssrHandler } from "./dist/server/entry.mjs";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, "public/uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure Multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "public/uploads/");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({ storage: storage });

// Serve static files
app.use(express.static("dist/client/"));
app.use("/uploads", express.static("public/uploads"));

// API Routes
import { getDB } from "./db.js";

app.post("/api/upload", upload.single("file"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  try {
    const pool = await getDB();
    if (pool) {
      await pool.query(
        "INSERT INTO gallery (filename, original_name, path, size) VALUES (?, ?, ?, ?)",
        [
          req.file.filename,
          req.file.originalname,
          `/uploads/${req.file.filename}`,
          req.file.size,
        ]
      );
    }
  } catch (err) {
    console.error("DB Insert Error:", err);
    // Continue even if DB fails, but log it.
  }

  res.json({
    url: `/uploads/${req.file.filename}`,
    filename: req.file.filename,
    originalName: req.file.originalname,
    size: req.file.size,
  });
});

// Astro SSR Middleware
app.use((req, res, next) => {
  ssrHandler(req, res, next);
});

const port = 3001;
const server = app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});

server.on("error", (e) => {
  if (e.code === "EADDRINUSE") {
    console.error(
      `Port ${port} is already in use. Please free up the port or use a different one.`
    );
  } else {
    console.error("Server error:", e);
  }
});

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
});
