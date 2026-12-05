// 관리자 페이지 서버 공통 기능: 로그인 확인, GitHub 저장소 읽기/쓰기.
// 필요한 Vercel 환경 변수: ADMIN_PASSWORD (관리자 비밀번호), GITHUB_TOKEN (저장소 쓰기 토큰)
import crypto from "node:crypto";

export const REPO = process.env.GITHUB_REPO || "designgrouphk/designgrouphk-site";
export const BRANCH = process.env.GITHUB_BRANCH || "main";
const API = process.env.GITHUB_API_BASE || "https://api.github.com";
const SESSION_HOURS = 8;

export function config() {
  const pw = process.env.ADMIN_PASSWORD || "";
  const token = process.env.GITHUB_TOKEN || "";
  return { pw, token, ok: Boolean(pw && token) };
}

function signingKey() {
  return crypto.createHash("sha256").update("hk-admin|" + process.env.ADMIN_PASSWORD + "|" + process.env.GITHUB_TOKEN).digest();
}

export function safeEqual(a, b) {
  const ha = crypto.createHash("sha256").update(String(a)).digest();
  const hb = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function makeSession() {
  const exp = String(Date.now() + SESSION_HOURS * 3600 * 1000);
  const sig = crypto.createHmac("sha256", signingKey()).update(exp).digest("base64url");
  return exp + "." + sig;
}

export function sessionCookie(value, maxAge) {
  return `hk_admin=${value}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}
export const SESSION_MAX_AGE = SESSION_HOURS * 3600;

function validSession(token) {
  if (!token) return false;
  const [exp, sig] = String(token).split(".");
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < Date.now()) return false;
  const good = crypto.createHmac("sha256", signingKey()).update(exp).digest("base64url");
  return safeEqual(sig, good);
}

function cookie(req, name) {
  const raw = req.headers.cookie || "";
  for (const part of raw.split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return "";
}

export function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(obj));
}

export const SETUP_MESSAGE = "Vercel 환경 변수(ADMIN_PASSWORD, GITHUB_TOKEN)가 아직 설정되지 않았어요.";

// 로그인·요청 확인. 통과하면 true.
export function guard(req, res, { method = "GET" } = {}) {
  if (!config().ok) { send(res, 500, { error: "setup", message: SETUP_MESSAGE }); return false; }
  if (req.method !== method) { send(res, 405, { error: "method" }); return false; }
  if (method !== "GET" && req.headers["x-requested-with"] !== "hk-admin") { send(res, 403, { error: "forbidden" }); return false; }
  if (!validSession(cookie(req, "hk_admin"))) { send(res, 401, { error: "login", message: "다시 로그인해 주세요." }); return false; }
  return true;
}

export async function readBody(req, limit = 6 * 1024 * 1024) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body || "{}");
  if (Buffer.isBuffer(req.body)) return JSON.parse(req.body.toString("utf8") || "{}");
  return await new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (c) => { size += c.length; if (size > limit) { reject(new Error("too large")); req.destroy(); } else chunks.push(c); });
    req.on("end", () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}")); } catch (e) { reject(e); } });
    req.on("error", reject);
  });
}

export async function gh(path, { method = "GET", body } = {}) {
  const r = await fetch(`${API}/repos/${REPO}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "designgrouphk-admin",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  let data;
  try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }
  if (!r.ok) {
    const err = new Error(`GitHub ${r.status}: ${data.message || text}`);
    err.status = r.status;
    throw err;
  }
  return data;
}

export async function readSiteJson(ref) {
  const file = await gh(`/contents/content/site.json?ref=${encodeURIComponent(ref)}`);
  const values = JSON.parse(Buffer.from(file.content || "", "base64").toString("utf8"));
  return { values, sha: file.sha };
}

export function githubError(res, e) {
  const status = e.status === 401 || e.status === 403 ? 502 : 500;
  const message = e.status === 401 || e.status === 403
    ? "GitHub 토큰이 맞지 않거나 권한이 부족해요. Vercel 의 GITHUB_TOKEN 을 확인해 주세요."
    : e.status === 404 ? "GitHub 저장소나 content/site.json 파일을 찾지 못했어요."
    : "저장소와 통신하다 문제가 생겼어요. 잠시 후 다시 해 주세요.";
  send(res, status, { error: "github", message, detail: String(e.message || e).slice(0, 300) });
}
