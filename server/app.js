import express from "express";
import mongoose from "mongoose";
import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { terms, rank, search } from "./search.js";

const report = mongoose.model(
  "Report",
  new mongoose.Schema({
    owner: { type: String, required: true, index: true },
    idea: { type: String, required: true, maxlength: 500 },
    matches: [
      {
        name: String,
        description: String,
        url: String,
        score: Number,
        shared: [String],
      },
    ],
    createdAt: { type: Date, default: Date.now, expires: "7d" },
  }),
);
export function createApp(
  lookup = search,
  connected = () => mongoose.connection.readyState === 1,
  db = report,
) {
  const app = express();
  app.use(express.json({ limit: "8kb" }));
  app.get("/api/health", (req, res) =>
    res.json({
      app: "RelavanSee",
      status: "ok",
      database: connected() ? "connected" : "disconnected",
      timestamp: new Date(),
    }),
  );
  app.post("/api/check-idea", async (req, res) => {
    const idea = typeof req.body?.idea === "string" ? req.body.idea.trim() : "";
    const words = [...new Set(terms(idea))];
    if (idea.length < 10 || idea.length > 500 || words.length < 2)
      return res
        .status(400)
        .json({
          error:
            "Use 10–500 characters and at least two distinct English keywords.",
        });
    let projects;
    try {
      projects = await lookup(words);
    } catch {
      return res
        .status(503)
        .json({
          error: "GitHub search unavailable or rate limited. Try again later.",
        });
    }
    const matches = rank(idea, projects);
    let saved = false;
    if (req.body.save === true && connected()) {
      const owner = getOwner(req) || randomBytes(32).toString("hex");
      try {
        await db.create({ owner, idea, matches });
        res.cookie("history", owner, {
          httpOnly: true,
          sameSite: "strict",
          secure: process.env.NODE_ENV === "production",
          maxAge: 604800000,
        });
        saved = true;
      } catch {
        /* Return the analysis even if saving fails. */
      }
    }
    res.json({ idea, matches, saved, keywords: words.slice(0, 2) });
  });
  app.get("/api/history", async (req, res) => {
    res.set("Cache-Control", "no-store");
    if (!connected())
      return res
        .status(503)
        .json({ error: "History needs a MongoDB connection." });
    const owner = getOwner(req);
    res.json(
      owner
        ? await db
            .find({ owner }, "-owner")
            .sort({ createdAt: -1 })
            .limit(20)
            .lean()
        : [],
    );
  });
  app.use("/api", (req, res) =>
    res.status(404).json({ error: "Unknown API route" }),
  );
  const dist = fileURLToPath(new URL("../client/dist/", import.meta.url));
  app.use(express.static(dist));
  app.get("/{*path}", (req, res) => res.sendFile(dist + "index.html"));
  app.use((err, req, res, next) =>
    res.status(err.status || 500).json({ error: "Could not process request." }),
  );
  return app;
}
function getOwner(req) {
  return req.headers.cookie?.match(
    /(?:^|;\s*)history=([a-f0-9]{64})(?:;|$)/,
  )?.[1];
}
