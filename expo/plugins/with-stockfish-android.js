const fs = require("fs");
const path = require("path");
const { withDangerousMod } = require("expo/config-plugins");

/**
 * Empaqueta Stockfish (GPL-3.0, paquete npm "stockfish", build lite-single
 * WASM) dentro de la app Android: copia el motor a
 * android/app/src/main/assets/stockfish/ junto a engine.html, la página que
 * la WebView oculta (lib/stockfish-host.tsx) carga sin conexión y que hace
 * de puente UCI con React Native.
 */
const ENGINE_HTML = `<!doctype html><meta charset="utf-8"><script>
var worker = new Worker('stockfish-19-lite-single.js');
worker.onmessage = function (e) { window.ReactNativeWebView.postMessage(String(e.data)); };
worker.onerror = function (e) { window.ReactNativeWebView.postMessage('engine-error ' + (e.message || 'worker')); };
window.__uci = function (cmd) { worker.postMessage(cmd); };
</script>`;

module.exports = function withStockfishAndroid(config) {
  return withDangerousMod(config, [
    "android",
    async (cfg) => {
      const projectRoot = cfg.modRequest.projectRoot;
      const srcDir = path.join(projectRoot, "node_modules", "stockfish", "bin");
      const destDir = path.join(
        cfg.modRequest.platformProjectRoot,
        "app", "src", "main", "assets", "stockfish",
      );
      fs.mkdirSync(destDir, { recursive: true });
      for (const file of ["stockfish-19-lite-single.js", "stockfish-19-lite-single.wasm"]) {
        fs.copyFileSync(path.join(srcDir, file), path.join(destDir, file));
      }
      const license = path.join(projectRoot, "node_modules", "stockfish", "Copying.txt");
      if (fs.existsSync(license)) fs.copyFileSync(license, path.join(destDir, "Copying.txt"));
      fs.writeFileSync(path.join(destDir, "engine.html"), ENGINE_HTML);
      return cfg;
    },
  ]);
};
