// Pembelajaran AI staging origin.
 // This first deployment is a pinned GitHub Raw proxy. It keeps the staged
 // gateway and byte-for-byte V2 legacy app online without replacing V2.1.
 // Replace it with a Workers Static Assets bundle before production.
const SOURCE = "https://raw.githubusercontent.com/kepinbidi-boop/PROJECTS-V2-NEXUSZ/3bc29565eac0c824587a54f13a6050d651a1499e";
const ASSETS = Object.freeze({
  "/": "/public/index.html",
  "/index.html": "/public/index.html",
  "/online.css": "/public/online.css",
  "/config.js": "/public/config.js",
  "/online-core.js": "/public/online-core.js",
  "/online.js": "/public/online.js",
  "/legacy/index.html": "/public/legacy/index.html",
  "/about.html": "/public/about.html",
  "/privacy.html": "/public/privacy.html",
  "/terms.html": "/public/terms.html",
  "/editorial.html": "/public/editorial.html",
  "/legal.css": "/public/legal.css",
  "/favicon.svg": "/public/favicon.svg"
});
const TYPES = Object.freeze({
  html: "text/html; charset=utf-8",
  css: "text/css; charset=utf-8",
  js: "application/javascript; charset=utf-8",
  svg: "image/svg+xml"
});
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net https://cdn.tailwindcss.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com",
  "font-src 'self' data: https://fonts.gstatic.com https://cdnjs.cloudflare.com",
  "img-src 'self' data: blob: https:",
  "media-src 'self' data: blob: https:",
  "connect-src 'self' https: wss:",
  "frame-src 'self' https:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https:",
  "frame-ancestors 'self'"
].join("; ");

async function handle(request) {
  const url = new URL(request.url);
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method Not Allowed", {
      status: 405,
      headers: { Allow: "GET, HEAD" }
    });
  }

  const path = ASSETS[url.pathname];
  if (!path) return new Response("Not Found", { status: 404 });

  let upstream;
  try {
    upstream = await fetch(SOURCE + path, {
      cf: { cacheEverything: true, cacheTtl: 60 }
    });
  } catch {
    return new Response("Pembelajaran AI staging upstream unavailable", {
      status: 502,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store"
      }
    });
  }

  if (!upstream.ok) {
    return new Response("Pembelajaran AI staging asset unavailable", {
      status: upstream.status === 404 ? 404 : 502,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store"
      }
    });
  }

  const extension = path.split(".").pop();
  const headers = new Headers(upstream.headers);

  // GitHub Raw adds a restrictive sandbox CSP; remove it so first-party scripts
  // and styles can execute under the site's explicit policy.
  headers.delete("Content-Security-Policy");
  headers.delete("Content-Security-Policy-Report-Only");
  headers.set("Content-Type", TYPES[extension] || "application/octet-stream");
  headers.set("Cache-Control", "public, max-age=30, s-maxage=60");
  headers.set("Content-Security-Policy", CSP);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  // This workers.dev deployment is staging only; production indexing must
  // happen on the future verified custom domain, not this temporary origin.
  headers.set("X-Robots-Tag", "noindex, nofollow");
  headers.set("X-Frame-Options", "SAMEORIGIN");

  return new Response(request.method === "HEAD" ? null : upstream.body, {
    status: 200,
    headers
  });
}

addEventListener("fetch", event => event.respondWith(handle(event.request)));
