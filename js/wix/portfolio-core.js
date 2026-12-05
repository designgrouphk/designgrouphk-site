// Portfolio mapping rules (from Wix headless templates).
const id = (raw) => raw?._id ?? raw?.id ?? "";
/**
 * An image reference as either transport carries it — the SDK's bare `wix:image://` string, or
 * REST's `imageInfo` object `{ id, url, filename }` — normalized to the `wix:image://` form.
 * "" when there is no image.
 */
export function imageRef(value) {
    if (!value)
        return "";
    if (typeof value === "string")
        return value;
    const o = value;
    if (typeof o.id === "string" && o.id)
        return `wix:image://v1/${o.id}/${o.filename ?? o.id}`;
    return typeof o.url === "string" ? o.url : "";
}
/** A video as either transport carries it. */
export function toVideo(value, imgSrc, videoSrc) {
    if (typeof value === "string") {
        const v = value.startsWith("wix:video://") ? videoSrc(value) : null;
        return v ? { videoUrl: v.url, posterUrl: imgSrc(imageRef(v.thumbnail), 1200, 675) } : { videoUrl: null, posterUrl: "" };
    }
    const raw = value;
    const url = raw?.resolutions?.[0]?.url;
    return {
        videoUrl: typeof url === "string" ? url : null,
        posterUrl: imgSrc(imageRef(raw?.posters?.[0]), 1200, 675),
    };
}
export function toCollection(raw, imgSrc) {
    return {
        id: id(raw),
        slug: raw.slug ?? "",
        title: raw.title ?? "",
        description: raw.description ?? "",
        imageUrl: imgSrc(imageRef(raw.coverImage?.imageInfo), 1200, 900),
    };
}
/** coverImage is ONE-OF with coverVideo — a video-covered project falls back to its poster. */
export function projectCover(raw, imgSrc, videoSrc) {
    return imgSrc(imageRef(raw.coverImage?.imageInfo), 1200, 900) || toVideo(raw.coverVideo?.videoInfo, imgSrc, videoSrc).posterUrl;
}
export function toProject(raw, imgSrc, videoSrc) {
    return {
        id: id(raw),
        slug: raw.slug ?? "",
        title: raw.title ?? "",
        description: raw.description ?? "",
        imageUrl: projectCover(raw, imgSrc, videoSrc),
        collectionIds: raw.collectionIds ?? [],
        details: (raw.details ?? []).map(toDetailRow),
    };
}
/** A details row is a one-of: { label, text } or { label, link: { text, url, target } }. */
export function toDetailRow(raw) {
    return {
        label: raw.label ?? "",
        text: raw.link?.text ?? raw.text ?? "",
        url: raw.link?.url ?? null,
        target: raw.link?.target ?? null,
    };
}
export function toDetail(raw, imgSrc, videoSrc) {
    return { ...toProject(raw, imgSrc, videoSrc), details: (raw.details ?? []).map(toDetailRow) };
}
/** IMAGE → image item, VIDEO → video item; UNDEFINED or unresolvable media → null. */
export function toGalleryItem(raw, imgSrc, videoSrc) {
    const base = {
        id: id(raw),
        title: raw.title ?? "",
        description: raw.description ?? "",
        linkUrl: raw.link?.url ?? null,
        linkTarget: raw.link?.target ?? null,
    };
    if (raw.type === "IMAGE") {
        const imageUrl = imgSrc(imageRef(raw.image?.imageInfo), 1600, 1200);
        return imageUrl ? { ...base, kind: "image", imageUrl, videoUrl: null } : null;
    }
    if (raw.type === "VIDEO") {
        const { videoUrl, posterUrl } = toVideo(raw.video?.videoInfo, imgSrc, videoSrc);
        return videoUrl ? { ...base, kind: "video", imageUrl: posterUrl, videoUrl } : null;
    }
    return null;
}
/** Visible collections in the owner's dashboard order. */
export function visibleCollections(raws, imgSrc) {
    return raws
        .filter((c) => !c.hidden)
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
        .map((c) => toCollection(c, imgSrc));
}
/** One visible collection, or null when missing or hidden. */
export function visibleCollection(raw, imgSrc) {
    return raw && !raw.hidden ? toCollection(raw, imgSrc) : null;
}
/** Visible projects in list order, optionally only one collection's. */
export function visibleProjects(raws, collectionId, imgSrc, videoSrc) {
    return raws
        .filter((p) => !p.hidden)
        .filter((p) => !collectionId || (p.collectionIds ?? []).includes(collectionId))
        .map((p) => toProject(p, imgSrc, videoSrc));
}
/** One visible project with its details rows, or null when missing or hidden. */
export function visibleProject(raw, imgSrc, videoSrc) {
    return raw && !raw.hidden ? toDetail(raw, imgSrc, videoSrc) : null;
}
/** A project's gallery in dashboard order (item sortOrder); unresolvable items dropped. */
export function galleryItems(raws, imgSrc, videoSrc) {
    return raws
        .slice()
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
        .map((it) => toGalleryItem(it, imgSrc, videoSrc))
        .filter((g) => g !== null);
}
/** A video item is a <video> with its poster, an image item an <img>, anything else null. */
export function mediaElement(item) {
    if (item.kind === "video" && item.videoUrl) {
        return { tag: "video", attrs: { src: item.videoUrl, ...(item.imageUrl ? { poster: item.imageUrl } : {}), controls: "", playsinline: "" } };
    }
    if (item.imageUrl)
        return { tag: "img", attrs: { src: item.imageUrl, alt: item.title, loading: "lazy", decoding: "async" } };
    return null;
}
