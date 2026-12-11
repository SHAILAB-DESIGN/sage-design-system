type EventName = 'skill_copy_success' | 'skill_download_click' | 'theme_import_success' | 'theme_preset_saved';
type EventProperties = Record<string, string>;
type TrackerPayload = Record<string, unknown>;
type Tracker = {
    track: (buildPayload: (defaults: TrackerPayload) => TrackerPayload) => Promise<unknown>;
};

const WEBSITE_ID = 'ea692e39-47cb-4125-b07d-52d59610f03e';
let trackerReady: Promise<Tracker | undefined> | undefined;
let currentPage: { url: string; title: string } | undefined;

function loadTracker(): Promise<Tracker | undefined> {
    if (window.location.origin !== 'https://shailab-design.github.io'
        || !window.location.pathname.startsWith('/sage-design-system/')) {
        return Promise.resolve(undefined);
    }

    trackerReady ??= new Promise(resolve => {
        const script = document.createElement('script');
        script.src = 'https://cloud.umami.is/script.js';
        script.async = true;
        script.dataset.websiteId = WEBSITE_ID;
        script.dataset.domains = 'shailab-design.github.io';
        script.dataset.autoPageview = 'false';
        script.dataset.excludeSearch = 'true';
        script.dataset.doNotTrack = 'true';
        script.addEventListener('load', () => resolve((window as Window & { umami?: Tracker }).umami), { once: true });
        script.addEventListener('error', () => resolve(undefined), { once: true });
        document.head.appendChild(script);
    });
    return trackerReady;
}

function sendAnalytics(name?: EventName, data?: EventProperties): void {
    const page = currentPage;
    void loadTracker().then(tracker => tracker?.track(defaults => ({
        ...defaults,
        ...page,
        referrer: document.referrer ? new URL(document.referrer).origin : '',
        ...(name ? { name, data } : {}),
    }))).catch(() => {
        // Analytics is optional; a blocked tracker must not affect the workbench.
    });
}

export function trackPageView(view: string, title: string): void {
    const url = `/${view}`;
    if (currentPage?.url === url) return;
    currentPage = { url, title };
    sendAnalytics();
}

export function trackEvent(name: EventName, data?: EventProperties): void {
    sendAnalytics(name, data);
}
