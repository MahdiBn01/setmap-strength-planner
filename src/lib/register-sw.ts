// The only place the offline service worker is registered. It never registers in
// development, inside an iframe or on Lovable preview hosts, where a worker would
// keep serving stale pages; there it removes any worker left behind instead.

const SW_PATH = "/sw.js";
const APP_PAGES = ["/", "/plan", "/exercises", "/profile"];

function isPreviewHost(hostname: string): boolean {
  const label = hostname.split(".")[0] ?? "";
  const lovableDomain = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"].some((d) =>
    hostname.endsWith(d),
  );
  if (lovableDomain && /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(label)) return true;
  if (lovableDomain && /^project--.+-dev$/.test(label)) return true;
  return ["lovableproject.com", "lovableproject-dev.com", "beta.lovable.dev"].some(
    (d) => hostname === d || hostname.endsWith(`.${d}`),
  );
}

function shouldRefuse(): boolean {
  if (!import.meta.env.PROD) return true;
  let framed = true;
  try {
    framed = window.self !== window.top;
  } catch {
    framed = true;
  }
  if (framed) return true;
  if (isPreviewHost(window.location.hostname.toLowerCase())) return true;
  return new URLSearchParams(window.location.search).get("sw") === "off";
}

async function unregisterAppWorkers() {
  const registrations = await navigator.serviceWorker.getRegistrations();
  await Promise.all(
    registrations
      .filter((r) => {
        const url = r.active?.scriptURL ?? r.waiting?.scriptURL ?? r.installing?.scriptURL;
        return url ? new URL(url).pathname === SW_PATH : false;
      })
      .map((r) => r.unregister()),
  );
}

export async function registerServiceWorker(): Promise<void> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  try {
    if (shouldRefuse()) {
      await unregisterAppWorkers();
      return;
    }
    const registration = await navigator.serviceWorker.register(SW_PATH, { scope: "/" });
    // The worker only caches pages loaded after it takes control, so store the
    // app's own pages now: each tab then opens without a connection.
    const cache = await caches.open(`workbox-runtime-${registration.scope}`);
    await Promise.all(
      APP_PAGES.map(async (path) => {
        if (!(await cache.match(path))) await cache.add(path);
      }),
    );
  } catch {
    // Offline support is optional: the app works without it.
  }
}
