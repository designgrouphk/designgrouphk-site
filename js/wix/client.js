// Wix REST client (from Wix headless templates). WIX_CLIENT_ID is a public id that only mints
// anonymous visitor tokens, so it is safe in page source.
import { WIX_CLIENT_ID } from "./config.js";
export const WIX_API_BASE = "https://www.wixapis.com";
const TOKEN_URL = `${WIX_API_BASE}/oauth2/token`;
const STORAGE_KEY = `wix-visitor-${WIX_CLIENT_ID}`;
let memory = null;
export const browserTokenStore = {
    load() {
        if (memory)
            return memory;
        if (typeof localStorage === "undefined")
            return null;
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw)
                memory = JSON.parse(raw);
        }
        catch {
            /* disabled or corrupt storage — mint a fresh visitor */
        }
        return memory;
    },
    save(tokens) {
        memory = tokens;
        if (typeof localStorage === "undefined")
            return;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens));
        }
        catch {
            /* storage full or disabled — the session just won't survive a reload */
        }
    },
};
let store = browserTokenStore;
/** A port calls this once with its session-backed store. */
export function useTokenStore(s) {
    store = s;
}
export async function mintTokens(body, role = "visitor") {
    const res = await fetch(TOKEN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId: WIX_CLIENT_ID, ...body }),
    });
    if (!res.ok)
        throw new Error(`Wix auth failed (${res.status}).`);
    const data = await res.json();
    return { accessToken: data.access_token, refreshToken: data.refresh_token, expiresAt: Date.now() + data.expires_in * 1000, role };
}
/** The persisted token set as it is (possibly expired), or null before the first mint. */
export function loadTokens() {
    return store.load();
}
/** Adopt a token set — a member's after login. Every call from here on runs as that identity. */
export function setTokens(tokens) {
    store.save(tokens);
}
/** Drop the current identity (logout): the next call mints a fresh anonymous visitor. */
export function clearTokens() {
    store.save({ accessToken: "", refreshToken: "", expiresAt: 0 });
}
let pending = null;
/** A valid access token: cached, refreshed when expired, minted on first use. */
export async function accessToken() {
    const t = store.load();
    if (t && t.expiresAt - 60_000 > Date.now())
        return t.accessToken;
    pending ??= (async () => {
        let fresh;
        if (t?.refreshToken) {
            try {
                fresh = await mintTokens({ grantType: "refresh_token", refreshToken: t.refreshToken }, t.role ?? "visitor");
            }
            catch {
                /* fall through to a new visitor */
            }
        }
        fresh ??= await mintTokens({ grantType: "anonymous" });
        store.save(fresh);
        return fresh.accessToken;
    })().finally(() => {
        pending = null;
    });
    return pending;
}
export class WixApiError extends Error {
    status;
    code;
    /** The response's `details` as Wix sent it (applicationError, validationError) — for callers that map codes. */
    details;
    constructor(message, status, code, details) {
        super(message);
        this.status = status;
        this.code = code;
        this.details = details;
    }
}
/**
 * Every Wix call goes through here. `path` is relative to WIX_API_BASE; `query` becomes the query
 * string (an array repeats the key: fields=A&fields=B). Throws WixApiError on a non-2xx, including
 * 404 — callers that treat 404 as "not found" catch it. The header carries the RAW access token,
 * no "Bearer " prefix.
 */
export async function wixRequest(path, { method = "POST", body, query } = {}) {
    const url = new URL(path, WIX_API_BASE);
    for (const [k, v] of Object.entries(query ?? {})) {
        for (const item of Array.isArray(v) ? v : [v])
            url.searchParams.append(k, String(item));
    }
    const res = await fetch(url, {
        method,
        headers: { Authorization: await accessToken(), "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!res.ok) {
        let message = "", code, details;
        try {
            const j = await res.json();
            message = j?.message ?? "";
            code = j?.details?.applicationError?.code;
            details = j?.details;
        }
        catch {
            /* no JSON body */
        }
        throw new WixApiError(message || `${method} ${url.pathname} failed (${res.status}).`, res.status, code, details);
    }
    return (res.status === 204 ? null : await res.json());
}
