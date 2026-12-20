import { useEffect, useRef } from "react";
import { Platform, View } from "react-native";
import { WebView as RNWebView } from "react-native-webview";

// Tipos de react-native-webview no encajan con esta versión de RN; se usa sin tipar.
const WebView = RNWebView as unknown as React.ComponentType<Record<string, unknown>>;

import { registerNativeStockfish } from "@/lib/stockfish";

/**
 * Motor Stockfish nativo: WebView oculta que carga engine.html desde los
 * assets empaquetados en la app Android (file:///android_asset/stockfish/),
 * donde el plugin with-stockfish-android copia el Stockfish WASM. Puente UCI:
 * comandos por injectJavaScript -> window.__uci(cmd); respuestas del motor
 * por ReactNativeWebView.postMessage. Funciona sin conexión.
 * En iOS se carga la misma página desde el CDN (respaldo; el objetivo de
 * publicación es Play Store/Android).
 */
const IOS_HTML = `<!doctype html><meta charset="utf-8"><script>
var queue=[];var worker=null;
function send(m){window.ReactNativeWebView.postMessage(String(m));}
fetch('https://cdn.jsdelivr.net/npm/stockfish@19.0.2/bin/stockfish-19-lite-single.wasm')
 .then(function(r){return r.arrayBuffer();})
 .then(function(buf){
   var prelude='var queue=[];onmessage=function(e){queue.push(e.data);};self.Module={wasmBinary:null};';
   // El wasm se pasa por hash no es viable; se usa el worker directo del CDN vía blob.
   var code="importScripts('https://cdn.jsdelivr.net/npm/stockfish@19.0.2/bin/stockfish-19-lite-single.js');";
   worker=new Worker(URL.createObjectURL(new Blob([code],{type:'text/javascript'})));
   worker.onmessage=function(e){send(e.data);};
   queue.forEach(function(c){worker.postMessage(c);});queue=[];
 })
 .catch(function(e){send('engine-error '+e);});
window.__uci=function(cmd){ if(worker) worker.postMessage(cmd); else queue.push(cmd); };
</script>`;

export function StockfishHost() {
  const ref = useRef<{ injectJavaScript: (js: string) => void }>(null);
  const handler = useRef<(line: string) => void>(() => {});

  useEffect(() => {
    registerNativeStockfish({
      post: (cmd) => {
        ref.current?.injectJavaScript(
          `window.__uci && window.__uci(${JSON.stringify(cmd)}); true;`,
        );
      },
      setHandler: (fn) => {
        handler.current = fn;
      },
    });
  }, []);

  if (Platform.OS === "web") return null;
  return (
    <View style={{ width: 1, height: 1, opacity: 0, position: "absolute" }} pointerEvents="none">
      <WebView
        ref={ref}
        originWhitelist={["*"]}
        javaScriptEnabled
        domStorageEnabled
        allowFileAccess
        allowFileAccessFromFileURLs
        allowUniversalAccessFromFileURLs
        source={
          Platform.OS === "android"
            ? { uri: "file:///android_asset/stockfish/engine.html" }
            : { html: IOS_HTML }
        }
        onMessage={(e: { nativeEvent: { data: string } }) => handler.current(e.nativeEvent.data)}
        onError={() => handler.current("engine-error webview")}
      />
    </View>
  );
}
