// server.js — Express proxy for Node / VPS / Railway / Render hosting
// Usage:
//   npm install express cors node-fetch dotenv
//   Create a .env file with: ANTHROPIC_API_KEY=sk-ant-...
//   node server.js
//
// This serves your built React app AND proxies /api/chat to Anthropic.

import express from "express";
import cors from "cors";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import "dotenv/config";

const app  = express();
const PORT = process.env.PORT || 3000;
const __dirname = dirname(fileURLToPath(import.meta.url));

app.use(cors());
app.use(express.json());

// ── AI proxy ─────────────────────────────────────────────────
app.post("/api/chat", async (req, res) => {
  const { system, messages, max_tokens = 1000, model = "claude-sonnet-4-20250514" } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "messages array required" });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return res.status(500).json({ error: "ANTHROPIC_API_KEY not set in environment" });

  try {
    const payload = { model, max_tokens, messages };
    if (system) payload.system = system;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data?.error?.message || "API error" });
    return res.json(data);
  } catch (err) {
    return res.status(502).json({ error: err.message });
  }
});

// ── Serve built React app ────────────────────────────────────
app.use(express.static(join(__dirname, "dist")));
app.get("*", (_, res) => res.sendFile(join(__dirname, "dist", "index.html")));

app.listen(PORT, () => console.log(`Maatrika running on http://localhost:${PORT}`));
