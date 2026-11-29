// Project detail + gallery store (from Wix headless templates).
import { fetchProjectBySlug, fetchProjectGallery } from "./portfolio.js";
export function createProjectDetailStore(slug, { initialProject, initialItems } = {}) {
    let project = initialProject ?? null;
    let notFound = false;
    let items = initialItems ?? null;
    let error = null;
    let started = false;
    const listeners = new Set();
    let snapshot = null;
    const emit = () => { snapshot = null; for (const fn of listeners)
        fn(); };
    function getState() {
        return (snapshot ??= { project, notFound, items, error });
    }
    return {
        getState,
        subscribe(fn) {
            const listener = () => { try {
                fn(getState());
            }
            catch (e) {
                console.error("project-detail-store listener failed", e);
            } };
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
        start() {
            if (started)
                return;
            started = true;
            if (initialProject && initialItems)
                return;
            (async () => {
                try {
                    const proj = initialProject ?? (await fetchProjectBySlug(slug));
                    if (!started)
                        return;
                    if (!proj) {
                        notFound = true;
                        items = [];
                        emit();
                        return;
                    }
                    project = proj;
                    emit();
                    const gallery = await fetchProjectGallery(proj.id);
                    if (started) {
                        items = gallery;
                        emit();
                    }
                }
                catch (e) {
                    if (!started)
                        return;
                    items = [];
                    error = e instanceof Error ? e.message : String(e);
                    emit();
                }
            })();
        },
        stop() { started = false; },
    };
}
