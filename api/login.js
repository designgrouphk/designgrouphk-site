import { config, safeEqual, makeSession, sessionCookie, SESSION_MAX_AGE, send, readBody, SETUP_MESSAGE } from "../lib/admin.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "method" });
  const c = config();
  if (!c.ok) return send(res, 500, { error: "setup", message: SETUP_MESSAGE });
  if (req.headers["x-requested-with"] !== "hk-admin") return send(res, 403, { error: "forbidden" });
  let body;
  try { body = await readBody(req, 10000); } catch { return send(res, 400, { error: "bad" }); }
  if (!safeEqual(body.password || "", c.pw)) {
    await new Promise((r) => setTimeout(r, 1000));
    return send(res, 401, { error: "password", message: "비밀번호가 맞지 않아요." });
  }
  res.setHeader("Set-Cookie", sessionCookie(makeSession(), SESSION_MAX_AGE));
  send(res, 200, { ok: true });
}
