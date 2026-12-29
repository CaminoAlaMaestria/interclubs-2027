/**
 * After `expo export --platform web`: make the build an offline PWA.
 * - Injects the precache list (every built file) into dist/sw.js, so the
 *   first visit with coverage stores the whole app for offline use.
 * - Points the manifest icon at the hashed icon asset of this build.
 * - Adds manifest/theme/service-worker tags to dist/index.html.
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const dist = join(process.cwd(), "dist");

// Stockfish WASM (GPL-3.0, npm "stockfish", lite-single): served unmodified
// from /stockfish/ and precached below, so analysis works offline. Copied
// from node_modules at build time; the app checks jsDelivr for a newer
// release at runtime and self-updates when one appears (lib/stockfish.ts).
const engineSrc = join(process.cwd(), "node_modules", "stockfish");
if (existsSync(engineSrc)) {
  const out = join(dist, "stockfish");
  mkdirSync(out, { recursive: true });
  for (const name of readdirSync(join(engineSrc, "bin"))) {
    if (/^stockfish-\d+-lite-single\.(js|wasm)$/.test(name)) copyFileSync(join(engineSrc, "bin", name), join(out, name));
  }
  copyFileSync(join(engineSrc, "Copying.txt"), join(out, "Copying.txt"));
}

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else out.push("/" + relative(dist, full).split("\\").join("/"));
  }
  return out;
}

const files = walk(dist).filter((f) => f !== "/sw.js" && f !== "/metadata.json");
if (!files.includes("/index.html")) files.push("/index.html");
files.push("/");

const swPath = join(dist, "sw.js");
const sw = readFileSync(swPath, "utf8").replaceAll("__PRECACHE__", JSON.stringify([...new Set(files)]));
writeFileSync(swPath, sw);

const icon = files.find((f) => /\/icon\.[a-f0-9]+\.png$/.test(f));
if (icon) {
  const manifestPath = join(dist, "manifest.webmanifest");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  if (!Array.isArray(manifest.icons) || manifest.icons.length === 0) {
    manifest.icons = [{ src: icon, sizes: "1024x1024", type: "image/png", purpose: "any" }];
    writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  }
}

const indexPath = join(dist, "index.html");
let html = readFileSync(indexPath, "utf8");
// Team names go as the FACV writes them (Els Voltors, L'Olleria…): declare the
// page Spanish and notranslate so the browser never auto-translates the names.
html = html.replace(/<html[^>]*>/, '<html lang="es" translate="no" class="notranslate">');
if (!html.includes('name="google"')) {
  html = html.replace("</head>", '<meta name="google" content="notranslate" />\n</head>');
}
if (!html.includes("manifest.webmanifest")) {
  html = html.replace(
    "</head>",
    [
      '<link rel="manifest" href="/manifest.webmanifest" />',
      '<meta name="theme-color" content="#03104a" />',
      '<meta name="mobile-web-app-capable" content="yes" />',
      '<meta name="apple-mobile-web-app-capable" content="yes" />',
      '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />',
      '<meta name="apple-mobile-web-app-title" content="Interclubs 27" />',
      icon ? `<link rel="apple-touch-icon" href="${icon}" />` : "",
      "</head>",
    ].join("\n"),
  );
}
if (!html.includes("serviceWorker")) {
  html = html.replace(
    "</body>",
    `<script>if("serviceWorker" in navigator){window.addEventListener("load",function(){navigator.serviceWorker.register("/sw.js").catch(function(){})})}</script>\n</body>`,
  );
}
writeFileSync(indexPath, html);
console.log(`postbuild: precache ${files.length} files, icon ${icon ?? "none"}`);
