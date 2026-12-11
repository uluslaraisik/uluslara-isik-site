// Lütuf Üzerine Lütuf (/sukur) and Yolumdaki Işık (/yol): anonymous participation.
// Every entry waits for approval (s=0) and is public only after an admin approves it (s=1). s=2 = hidden.
// Stored: text, date/week, status, candle count, created time. No names, no e-mail, no IP addresses.
import { check as baseCheck } from "./filter.js";

export const SUKUR_START = "2026-12-26", YOL_START = "2026-12-28";
const SUK_MAX = 90, YOL_MAX = 200, DAILY_CAP = 400, MIN_MS = 2500;

const json = (o, status = 200, extra = {}) =>
  new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra } });
export const todayTR = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date());
// Monday (Turkey time) of the week that contains the given YYYY-MM-DD.
export function mondayOf(d) {
  const t = new Date(d + "T12:00:00Z"); const wd = (t.getUTCDay() + 6) % 7;
  t.setUTCDate(t.getUTCDate() - wd); return t.toISOString().slice(0, 10);
}

let ready = false;
async function db(env) {
  if (!ready) {
    await env.DB.batch([
      env.DB.prepare("CREATE TABLE IF NOT EXISTS sukur (id INTEGER PRIMARY KEY AUTOINCREMENT, d TEXT NOT NULL, t TEXT NOT NULL, s INTEGER NOT NULL DEFAULT 0, c INTEGER NOT NULL)"),
      env.DB.prepare("CREATE INDEX IF NOT EXISTS sukur_s ON sukur(s, id)"),
      env.DB.prepare("CREATE TABLE IF NOT EXISTS yol (id INTEGER PRIMARY KEY AUTOINCREMENT, w TEXT NOT NULL, t TEXT NOT NULL, s INTEGER NOT NULL DEFAULT 0, m INTEGER NOT NULL DEFAULT 0, c INTEGER NOT NULL)"),
      env.DB.prepare("CREATE INDEX IF NOT EXISTS yol_ws ON yol(w, s, id)"),
    ]);
    ready = true;
  }
  return env.DB;
}

const body = async req => { try { const t = await req.text(); return t.length > 3000 ? null : JSON.parse(t); } catch { return null; } };
const isId = v => Number.isInteger(v) && v > 0;
const sameOrigin = (req, u) => { const o = req.headers.get("origin"); return !o || o === u.origin; };

// Short-lived abuse limit through Cloudflare's rate-limit binding. The key is a hash, never stored.
async function limited(env, binding, req, tag) {
  const rl = env[binding]; if (!rl || !rl.limit) return false;
  const ip = req.headers.get("cf-connecting-ip") || "x";
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(tag + ip + (env.ADMIN_KEY || "")));
  const key = btoa(String.fromCharCode(...new Uint8Array(h).slice(0, 12)));
  try { const { success } = await rl.limit({ key }); return !success; } catch { return false; }
}

function bot(b) { return !b || (typeof b.hp === "string" && b.hp.trim() !== "") || !(Number(b.ms) >= MIN_MS); }

async function admin(req, env, u, D) {
  const key = (req.headers.get("authorization") || "").replace(/^Bearer /, "");
  if (!env.ADMIN_KEY) return json({ err: "ADMIN_KEY ayarlanmamış" }, 503);
  const a = new TextEncoder().encode(key), b = new TextEncoder().encode(env.ADMIN_KEY);
  if (a.length !== b.length || !crypto.subtle.timingSafeEqual(a, b)) return json({ err: "auth" }, 401);
  const k = u.searchParams.get("k") === "yol" ? "yol" : "sukur";
  if (req.method === "GET") {
    const s = Math.max(0, Math.min(2, Number(u.searchParams.get("s")) || 0));
    const cols = k === "yol" ? "id,w,t,s,m,c" : "id,d,t,s,c";
    const { results } = await D.prepare(`SELECT ${cols} FROM ${k} WHERE s=? ORDER BY id DESC LIMIT 500`).bind(s).all();
    const counts = {};
    for (const t of ["sukur", "yol"]) {
      const { results: r } = await D.prepare(`SELECT s, COUNT(*) AS n FROM ${t} GROUP BY s`).all();
      counts[t] = [0, 0, 0]; for (const x of r) counts[t][x.s] = x.n;
    }
    return json({ rows: results, counts });
  }
  const p = await body(req);
  if (!p || !isId(p.id)) return json({ err: "bad" }, 400);
  if (p.del) await D.prepare(`DELETE FROM ${k} WHERE id=?`).bind(p.id).run();
  else await D.prepare(`UPDATE ${k} SET s=? WHERE id=?`).bind([0, 1, 2].includes(p.s) ? p.s : 2, p.id).run();
  return json({ ok: true });
}

export async function katilim(req, env, u) {
  if (!env.DB) return json({ err: "db" }, 503);
  const D = await db(env), p = u.pathname.replace(/\/$/, ""), m = req.method, today = todayTR();
  if (p === "/api/katilim/admin") return admin(req, env, u, D);
  if (m === "POST" && !sameOrigin(req, u)) return json({ err: "origin" }, 403);

  // ---------- Lütuf Üzerine Lütuf ----------
  if (p === "/api/sukur" && m === "GET") {
    const wk = mondayOf(today);
    const r = await D.prepare("SELECT SUM(d=?) AS a, SUM(d>=?) AS b, COUNT(*) AS c FROM sukur WHERE s=1").bind(today, wk).first();
    const { results } = await D.prepare("SELECT id,d,t FROM sukur WHERE s=1 ORDER BY id DESC LIMIT 80").all();
    return json({ today: r.a || 0, week: r.b || 0, all: r.c || 0, s: results.map(x => [x.id, x.d, x.t]) }, 200, { "cache-control": "public, max-age=30" });
  }
  if (p === "/api/sukur" && m === "POST") {
    if (today < SUKUR_START) return json({ err: "Henüz açılmadı." }, 422);
    const b = await body(req); if (bot(b)) return json({ ok: true, id: 0 });
    if (await limited(env, "RL_POST", req, "p")) return json({ err: "Biraz bekleyip tekrar dene." }, 429);
    const c = baseCheck(b.t, SUK_MAX); if (c.err) return json({ err: c.err }, 422);
    const n = await D.prepare("SELECT COUNT(*) AS n FROM sukur WHERE c>?").bind(Date.now() - 864e5).first("n");
    if (n >= DAILY_CAP) return json({ err: "Şu anda çok yoğun. Biraz sonra tekrar dene." }, 429);
    const r = await D.prepare("INSERT INTO sukur (d,t,c) VALUES (?,?,?)").bind(today, c.t, Date.now()).run();
    return json({ ok: true, id: r.meta.last_row_id });
  }

  // ---------- Yolumdaki Işık ----------
  if (p === "/api/yol" && m === "GET") {
    let w = u.searchParams.get("w") || mondayOf(today);
    if (!/^\d{4}-\d\d-\d\d$/.test(w)) return json({ err: "bad" }, 400);
    const { results } = await D.prepare("SELECT id,t,m FROM yol WHERE w=? AND s=1 ORDER BY id DESC LIMIT 300").bind(w).all();
    const { results: arc } = await D.prepare("SELECT w, COUNT(*) AS n FROM yol WHERE s=1 GROUP BY w ORDER BY w DESC LIMIT 60").all();
    return json({ w, s: results.map(x => [x.id, x.t, x.m]), arc: arc.map(x => [x.w, x.n]) }, 200, { "cache-control": "public, max-age=20" });
  }
  if (p === "/api/yol" && m === "POST") {
    const b = await body(req); if (bot(b)) return json({ ok: true, id: 0 });
    const w = mondayOf(today);
    if (today < YOL_START || b.w !== w) return json({ err: "Bu haftanın sorusu henüz açılmadı ya da kapandı." }, 422);
    if (await limited(env, "RL_POST", req, "p")) return json({ err: "Biraz bekleyip tekrar dene." }, 429);
    const c = baseCheck(b.t, YOL_MAX); if (c.err) return json({ err: c.err }, 422);
    const n = await D.prepare("SELECT COUNT(*) AS n FROM yol WHERE c>?").bind(Date.now() - 864e5).first("n");
    if (n >= DAILY_CAP) return json({ err: "Şu anda çok yoğun. Biraz sonra tekrar dene." }, 429);
    const r = await D.prepare("INSERT INTO yol (w,t,c) VALUES (?,?,?)").bind(w, c.t, Date.now()).run();
    return json({ ok: true, id: r.meta.last_row_id });
  }
  if (p === "/api/yol/mum" && m === "POST") {
    const b = await body(req); if (!b || !isId(b.id)) return json({ err: "bad" }, 400);
    if (await limited(env, "RL_MUM", req, "m")) return json({ err: "Biraz bekle." }, 429);
    await D.prepare("UPDATE yol SET m=MAX(0,m+?) WHERE id=? AND s=1").bind(b.on ? 1 : -1, b.id).run();
    return json({ ok: true });
  }
  return json({ err: "notfound" }, 404);
}
