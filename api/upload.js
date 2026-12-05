import crypto from "node:crypto";
import { guard, gh, readBody, send, githubError } from "../lib/admin.js";

const TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_BYTES = 3 * 1024 * 1024;

function looksLike(type, buf) {
  if (type === "image/jpeg") return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (type === "image/png") return buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (type === "image/webp") return buf.slice(0, 4).toString() === "RIFF" && buf.slice(8, 12).toString() === "WEBP";
  return false;
}

// 사진을 저장소에 올려 두기만 해요(blob). 실제 반영은 "저장"할 때 한 번에 해요.
export default async function handler(req, res) {
  if (!guard(req, res, { method: "POST" })) return;
  let body;
  try { body = await readBody(req); } catch { return send(res, 413, { error: "size", message: "사진이 너무 커요." }); }
  const ext = TYPES[body.type];
  if (!ext || typeof body.data !== "string") return send(res, 400, { error: "type", message: "JPG, PNG, WEBP 사진만 올릴 수 있어요." });
  const buf = Buffer.from(body.data, "base64");
  if (!buf.length || buf.length > MAX_BYTES) return send(res, 413, { error: "size", message: "사진이 너무 커요. 3MB 이하로 올려 주세요." });
  if (!looksLike(body.type, buf)) return send(res, 400, { error: "type", message: "사진 파일이 아니에요." });
  const d = new Date(Date.now() + 9 * 3600 * 1000).toISOString().replace(/[-:T]/g, "").slice(0, 14);
  const name = `images/uploads/${d}-${crypto.randomBytes(3).toString("hex")}.${ext}`;
  try {
    const blob = await gh("/git/blobs", { method: "POST", body: { content: buf.toString("base64"), encoding: "base64" } });
    send(res, 200, { path: "/" + name, blob: blob.sha });
  } catch (e) {
    githubError(res, e);
  }
}
