import { sessionCookie, send } from "../lib/admin.js";

export default function handler(req, res) {
  res.setHeader("Set-Cookie", sessionCookie("", 0));
  send(res, 200, { ok: true });
}
