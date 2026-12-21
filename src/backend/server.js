import "dotenv/config";
import express from "express";
import cors from "cors";
import { rateLimit } from "express-rate-limit";
import agentRoutes from "./agentRoutes.js";
import userRoutes, { auth } from "./userRoutes.js";
import aiAgent from "./aiAgent.js";

const app = express();
const PORT = process.env.PORT || 3001;

// Origin frontend yang boleh memanggil API (isi lewat ALLOWED_ORIGINS di .env)
const allowedOrigins = (
  process.env.ALLOWED_ORIGINS || "http://localhost:5173,http://localhost:4173"
)
  .split(",")
  .map((o) => o.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.disable("x-powered-by");
app.set("trust proxy", 1); // di belakang proxy hosting (Render, Railway, dll.)

app.use(
  cors({
    origin(origin, cb) {
      // tanpa header Origin (curl, server-ke-server) tetap boleh
      cb(null, !origin || allowedOrigins.includes(origin));
    },
    methods: ["GET", "POST", "PUT"],
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => res.json({ ok: true }));

// Batasi 60 permintaan per menit per IP
app.use(
  "/api",
  rateLimit({
    windowMs: 60_000,
    limit: 120,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Terlalu banyak permintaan, coba lagi sebentar." },
  })
);

app.use("/api/agent", auth, agentRoutes);
app.use("/api/agent", aiAgent);
app.use("/api", userRoutes);

app.use((_req, res) => res.status(404).json({ error: "Endpoint tidak ditemukan." }));

// Penangan error: tanpa ini, JSON rusak membalas halaman HTML berisi detail error
app.use((err, _req, res, _next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "JSON tidak valid." });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: "Permintaan terlalu besar." });
  }
  console.error(err);
  res.status(500).json({ error: "Terjadi kesalahan di server." });
});

app.listen(PORT, () => {
  console.log(`OTWIZE backend running on http://localhost:${PORT}`);
  console.log(`CORS diizinkan untuk: ${allowedOrigins.join(", ")}`);
});