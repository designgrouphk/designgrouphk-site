import { guard, gh, BRANCH, readSiteJson, send, githubError } from "../lib/admin.js";

export default async function handler(req, res) {
  if (!guard(req, res, { method: "GET" })) return;
  try {
    const ref = await gh(`/git/ref/heads/${BRANCH}`);
    const { values, sha } = await readSiteJson(ref.object.sha);
    send(res, 200, { values, fileSha: sha });
  } catch (e) {
    githubError(res, e);
  }
}
