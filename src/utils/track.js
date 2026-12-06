// Usage tracking: reports what happens in the app to gift (POST /track).
const TRACK_URL = "https://gift.gcc3.com/track";
const APP = "gcc3";

export function track(action, info) {
  try {
    const body = JSON.stringify({
      app: APP,
      action,
      info: { host: location.host, path: location.pathname, ...info },
    });
    if (navigator.sendBeacon && navigator.sendBeacon(TRACK_URL, body)) return;
    fetch(TRACK_URL, { method: "POST", body, keepalive: true }).catch(() => {});
  } catch {
    // Tracking never gets in the app's way.
  }
}

// Landing pages: one listener reports every click on a link or a button, so a
// page needs no tracking code of its own. A page names a control with
// data-track (and data-track-value for which one of several), since its label
// changes with the language; a link is told apart by its href.
export function trackClicks() {
  document.addEventListener("click", (event) => {
    try {
      const el = event.target.closest?.("[data-track], a, button");
      if (!el) return;
      const area = el.closest("nav, header, footer, section");
      track("click", {
        name: el.dataset.track || (el.tagName === "A" ? "link" : "button"),
        value: el.dataset.trackValue,
        href: el.getAttribute("href") || undefined,
        text: (el.innerText || el.getAttribute("aria-label") || "").trim().slice(0, 80) || undefined,
        area: area ? area.tagName.toLowerCase() : undefined,
        lang: document.documentElement.lang || undefined,
      });
    } catch {
      // Tracking never gets in the app's way.
    }
  }, true);
}
