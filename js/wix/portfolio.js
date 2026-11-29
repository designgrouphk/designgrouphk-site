// Portfolio reads over REST (from Wix headless templates). Every call is a public read.
import { wixRequest } from "./client.js";
import { imgSrc } from "./media.js";
import { galleryItems, visibleCollection, visibleCollections, visibleProject, visibleProjects, } from "./portfolio-core.js";
const videoSrc = () => null;
/** Visible collections in dashboard order.  GET /portfolio/v1/collections?paging.limit=N → { collections } */
export async function fetchCollections({ limit = 100 } = {}) {
    const res = await wixRequest("/portfolio/v1/collections", { method: "GET", query: { "paging.limit": String(limit) } });
    return visibleCollections((res?.collections ?? []), imgSrc);
}
/**
 * One visible collection by URL slug; null when missing or hidden → a real 404.
 * POST /portfolio/v1/collections/query  { query: { filter: { slug }, cursorPaging: { limit: 1 } } } → { collections }
 */
export async function fetchCollectionBySlug(slug) {
    const res = await wixRequest("/portfolio/v1/collections/query", {
        body: { query: { filter: { slug }, cursorPaging: { limit: 1 } } },
    });
    return visibleCollection(res?.collections?.[0], imgSrc);
}
/** Visible projects in list order, optionally one collection's.  GET /portfolio/v1/projects?paging.limit=N → { projects } */
export async function fetchProjects({ collectionId, limit = 100, } = {}) {
    const res = await wixRequest("/portfolio/v1/projects", { method: "GET", query: { "paging.limit": String(limit) } });
    return visibleProjects((res?.projects ?? []), collectionId, imgSrc, videoSrc);
}
/**
 * One visible project with its details rows by URL slug; null when missing or hidden.
 * POST /portfolio/v1/projects/query  { query: { filter: { slug }, cursorPaging: { limit: 1 } } } → { projects }
 */
export async function fetchProjectBySlug(slug) {
    const res = await wixRequest("/portfolio/v1/projects/query", {
        body: { query: { filter: { slug }, cursorPaging: { limit: 1 } } },
    });
    return visibleProject(res?.projects?.[0], imgSrc, videoSrc);
}
/**
 * A project's gallery in dashboard order; IMAGE and VIDEO items only.
 * GET /portfolio/v1/projectItems/{projectId}/items?paging.limit=100 → { items }
 */
export async function fetchProjectGallery(projectId) {
    const res = await wixRequest(`/portfolio/v1/projectItems/${encodeURIComponent(projectId)}/items`, {
        method: "GET",
        query: { "paging.limit": "100" },
    });
    return galleryItems((res?.items ?? []), imgSrc, videoSrc);
}
