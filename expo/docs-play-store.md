# Publicar en Play Store (Android)

El motor Stockfish va empaquetado en la app: el plugin
`plugins/with-stockfish-android.js` copia Stockfish WASM (GPL-3.0, con su
licencia) a los assets Android durante el prebuild, y la WebView oculta de
`lib/stockfish-host.tsx` lo ejecuta sin conexión.

Pasos con EAS (cuenta Expo gratuita; la compilación en la nube puede tener
cola en el plan gratuito):

1. `bun install`
2. `bunx eas login` (cuenta de Rafa)
3. `bunx eas build --platform android --profile production`
   Genera el `.aab` firmado (EAS guarda la clave de firma; no perderla).
4. Subir el `.aab` a Play Console (cuenta de desarrollador de Rafa) o
   `bunx eas submit --platform android --profile production`.
5. Ficha: textos en `store.config.json`; política de privacidad y términos
   en shadow-codes-estudio.vercel.app (ficha Interclubs Xàtiva 2027).

Antes de publicar, probar en un móvil real el perfil `preview` (APK):
tablero de análisis analizando sin conexión.
