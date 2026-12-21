import express from "express";
import crypto from "node:crypto";
import { promisify } from "node:util";
import { pool, transaction } from "./db.js";

const router = express.Router();
const scrypt = promisify(crypto.scrypt);
const SECRET = process.env.TOKEN_SECRET;
if (!SECRET) throw new Error("TOKEN_SECRET belum diisi di .env");

const sign = (data) => crypto.createHmac("sha256", SECRET).update(data).digest("base64url");
const makeToken = (id) => {
  const data = `${id}.${Date.now() + 7 * 864e5}`;
  return `${data}.${sign(data)}`;
};

export function auth(req, res, next) {
  const [id, exp, sig] = (req.get("authorization") || "").replace("Bearer ", "").split(".");
  const good = Buffer.from(sign(`${id}.${exp}`));
  const given = Buffer.from(sig || "");
  if (given.length !== good.length || !crypto.timingSafeEqual(given, good) || Date.now() > Number(exp)) {
    return res.status(401).json({ error: "Silakan login ulang." });
  }
  req.userId = Number(id);
  next();
}

router.post("/auth/register", async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name?.trim() || !email?.includes("@") || typeof password !== "string" || password.length < 8) {
    return res.status(400).json({ error: "Isi nama, email, dan password minimal 8 karakter." });
  }
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = (await scrypt(password, salt, 64)).toString("hex");
  try {
    const [r] = await pool.execute(
      "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
      [name.trim().slice(0, 100), email.trim().toLowerCase(), `${salt}:${hash}`]
    );
    res.status(201).json({ token: makeToken(r.insertId) });
  } catch (err) {
    if (err.code !== "ER_DUP_ENTRY") throw err;
    res.status(409).json({ error: "Email sudah terdaftar." });
  }
});

router.post("/auth/login", async (req, res) => {
  const { email, password } = req.body || {};
  const [[user]] = await pool.execute("SELECT id, password_hash FROM users WHERE email = ?", [
    String(email || "").trim().toLowerCase(),
  ]);
  const [salt, hash] = user ? user.password_hash.split(":") : [];
  const ok = user && crypto.timingSafeEqual(await scrypt(String(password), salt, 64), Buffer.from(hash, "hex"));
  if (!ok) return res.status(401).json({ error: "Email atau password salah." });
  res.json({ token: makeToken(user.id) });
});

router.get("/data", auth, async (req, res) => {
  const id = [req.userId];
  const [[user]] = await pool.execute("SELECT name, email, avatar, avatar_style, badges FROM users WHERE id = ?", id);
  if (!user) return res.status(401).json({ error: "Akun tidak ditemukan." });
  const [tasks] = await pool.execute("SELECT * FROM tasks WHERE user_id = ? ORDER BY id", id);
  const [logs] = await pool.execute("SELECT log_date, minutes FROM focus_logs WHERE user_id = ?", id);
  const parse = (v) => {
    try { return JSON.parse(v); } catch { return null; }
  };
  res.json({
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    avatarStyle: parse(user.avatar_style),
    badges: parse(user.badges) || {},
    tasks: tasks.map((t) => ({
      id: t.id, title: t.title, time: t.time_range, tag: t.tag,
      deadline: t.deadline || "", done: Boolean(t.done), doneAt: t.done_at,
      focusMinutes: t.focus_minutes, repeat: t.repeat_type, subtasks: JSON.parse(t.subtasks || "[]"),
    })),
    focusLog: Object.fromEntries(logs.map((l) => [l.log_date, l.minutes])),
  });
});

// Simpan seluruh data milik user (yang terakhir menyimpan yang dipakai)
router.put("/data", auth, async (req, res) => {
  const { name, avatar, avatarStyle, badges, tasks, focusLog } = req.body || {};
  if (!Array.isArray(tasks) || tasks.length > 1000) {
    return res.status(400).json({ error: "Data tugas tidak valid." });
  }
  const uid = req.userId;
  const asJson = (v, max) => {
    const text = v && typeof v === "object" && !Array.isArray(v) ? JSON.stringify(v) : null;
    return text && text.length <= max ? text : null;
  };
  await transaction(async (db) => {
    await db.execute("UPDATE users SET name = COALESCE(NULLIF(?, ''), name), avatar = ?, avatar_style = ?, badges = ? WHERE id = ?", [
      String(name || "").slice(0, 100), avatar || null, asJson(avatarStyle, 200), asJson(badges, 2000), uid,
    ]);
    await db.execute("DELETE FROM tasks WHERE user_id = ?", [uid]);
    for (const t of tasks) {
      await db.execute("INSERT INTO tasks (user_id, id, title, time_range, tag, deadline, done, done_at, focus_minutes, subtasks, repeat_type) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", [
        uid, t.id, String(t.title).slice(0, 200), t.time, t.tag,
        t.deadline || null, t.done ? 1 : 0, t.doneAt || null,
        t.focusMinutes || 0, JSON.stringify(t.subtasks || []), t.repeat || "none",
      ]);
    }
    await db.execute("DELETE FROM focus_logs WHERE user_id = ?", [uid]);
    for (const [date, minutes] of Object.entries(focusLog || {})) {
      await db.execute("INSERT INTO focus_logs VALUES (?, ?, ?)", [uid, date, minutes]);
    }
  });
  res.json({ ok: true });
});

export default router;
