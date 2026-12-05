import { guard, gh, BRANCH, readSiteJson, readBody, send, githubError } from "../lib/admin.js";

const IMAGE_PATH = /^\/images\/uploads\/[\w.-]+\.(jpg|png|webp)$/;

export default async function handler(req, res) {
  if (!guard(req, res, { method: "POST" })) return;
  let body;
  try { body = await readBody(req, 1024 * 1024); } catch { return send(res, 400, { error: "bad" }); }
  const incoming = body.values;
  if (!incoming || typeof incoming !== "object" || Array.isArray(incoming)) return send(res, 400, { error: "bad", message: "저장할 내용이 없어요." });
  try {
    const ref = await gh(`/git/ref/heads/${BRANCH}`);
    const head = ref.object.sha;
    const current = await readSiteJson(head);
    if (body.fileSha && body.fileSha !== current.sha) {
      return send(res, 409, { error: "conflict", message: "다른 곳에서 먼저 저장한 내용이 있어요. 새로고침한 뒤 다시 고쳐 주세요." });
    }
    const next = { ...current.values };
    for (const [k, v] of Object.entries(incoming)) {
      if (!(k in current.values)) continue; // 모르는 항목은 무시
      if (typeof v !== "string" || v.length > 5000) return send(res, 400, { error: "bad", message: `"${k}" 칸 내용이 너무 길어요.` });
      next[k] = v.replace(/\r\n/g, "\n");
    }
    const used = new Set(Object.values(next));
    const images = (Array.isArray(body.blobs) ? body.blobs : [])
      .filter((b) => b && IMAGE_PATH.test(b.path) && /^[0-9a-f]{40}$/.test(b.sha) && used.has(b.path))
      .map((b) => ({ path: b.path.slice(1), mode: "100644", type: "blob", sha: b.sha }));
    const sorted = Object.fromEntries(Object.keys(next).sort().map((k) => [k, next[k]]));
    const jsonBlob = await gh("/git/blobs", { method: "POST", body: { content: JSON.stringify(sorted, null, 2) + "\n", encoding: "utf-8" } });
    const commit = await gh(`/git/commits/${head}`);
    const tree = await gh("/git/trees", {
      method: "POST",
      body: { base_tree: commit.tree.sha, tree: [{ path: "content/site.json", mode: "100644", type: "blob", sha: jsonBlob.sha }, ...images] },
    });
    const newCommit = await gh("/git/commits", {
      method: "POST",
      body: { message: "관리자 페이지에서 홈페이지 내용 수정" + (images.length ? ` (사진 ${images.length}장)` : ""), tree: tree.sha, parents: [head] },
    });
    try {
      await gh(`/git/refs/heads/${BRANCH}`, { method: "PATCH", body: { sha: newCommit.sha, force: false } });
    } catch (e) {
      if (e.status === 422) return send(res, 409, { error: "conflict", message: "다른 곳에서 먼저 저장한 내용이 있어요. 새로고침한 뒤 다시 고쳐 주세요." });
      throw e;
    }
    send(res, 200, { ok: true, fileSha: jsonBlob.sha, commit: newCommit.sha, images: images.length });
  } catch (e) {
    githubError(res, e);
  }
}
