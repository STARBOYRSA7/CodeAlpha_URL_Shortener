const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const { nanoid } = require("nanoid");

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, "db.json");

// ─── Database (JSON file) ───────────────────────────────────────────────────
function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ urls: {} }, null, 2));
  }
  return JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
}

function saveDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// ─── Middleware ─────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ─── POST /api/shorten ──────────────────────────────────────────────────────
// Body: { url: "https://example.com/some/very/long/path" }
// Returns: { shortCode, shortUrl, originalUrl, createdAt }
app.post("/api/shorten", (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: "url is required" });
  }

  // Basic URL validation
  try {
    new URL(url);
  } catch {
    return res.status(400).json({ error: "Invalid URL format. Include http:// or https://" });
  }

  const db = loadDB();

  // Check if this URL already has a short code
  const existing = Object.entries(db.urls).find(([, entry]) => entry.originalUrl === url);
  if (existing) {
    const [shortCode, entry] = existing;
    const shortUrl = `${req.protocol}://${req.get("host")}/${shortCode}`;
    return res.json({ shortCode, shortUrl, originalUrl: entry.originalUrl, createdAt: entry.createdAt });
  }

  // Generate unique short code
  let shortCode;
  do {
    shortCode = nanoid(6);
  } while (db.urls[shortCode]);

  const entry = {
    originalUrl: url,
    shortCode,
    createdAt: new Date().toISOString(),
    clicks: 0,
  };

  db.urls[shortCode] = entry;
  saveDB(db);

  const shortUrl = `${req.protocol}://${req.get("host")}/${shortCode}`;
  res.status(201).json({ shortCode, shortUrl, originalUrl: url, createdAt: entry.createdAt });
});

// ─── GET /api/stats ─────────────────────────────────────────────────────────
// Returns list of all shortened URLs with click stats
app.get("/api/stats", (req, res) => {
  const db = loadDB();
  const list = Object.values(db.urls).sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
  res.json(list);
});

// ─── GET /:shortCode ────────────────────────────────────────────────────────
// Redirects to the original URL
app.get("/:shortCode", (req, res) => {
  const { shortCode } = req.params;

  // Skip favicon and other static requests
  if (shortCode === "favicon.ico") return res.status(404).end();

  const db = loadDB();
  const entry = db.urls[shortCode];

  if (!entry) {
    return res.status(404).json({ error: `Short code '${shortCode}' not found` });
  }

  // Increment click counter
  db.urls[shortCode].clicks += 1;
  saveDB(db);

  res.redirect(302, entry.originalUrl);
});

// ─── Start ──────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`URL Shortener running at http://localhost:${PORT}`);
});

module.exports = app;
