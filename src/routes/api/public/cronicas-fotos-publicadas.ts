// URLs firmadas (1 hora) de las fotos de crónicas PUBLICADAS.
// Pública: la llama cualquiera, también sin sesión, desde la app o la web.
// El almacén "cronicas" sigue privado: aquí solo se firma una ruta si figura
// en photo_paths de una crónica con published_at no nulo; el resto se
// descarta sin firmar. La clave de servicio solo se lee en el servidor.
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

const BUCKET = "cronicas";
const MAX_PATHS = 300;
const EXPIRES_SECONDS = 3600;
const CHUNK = 50;
// Solo rutas simples: así no pueden alterar el filtro de la consulta.
const SAFE_PATH = /^[A-Za-z0-9._\-/]{1,300}$/;

const Body = z.object({ paths: z.array(z.unknown()).max(MAX_PATHS) });

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, apikey, x-client-info, API-Version, App-Version, App-Platform, App-Env",
  "Access-Control-Max-Age": "86400",
};

function json(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: { ...corsHeaders, "Cache-Control": "no-store" } });
}

function isSafePath(p: unknown): p is string {
  return typeof p === "string" && SAFE_PATH.test(p) && !p.includes("..") && !p.startsWith("/");
}

export const Route = createFileRoute("/api/public/cronicas-fotos-publicadas")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: corsHeaders }),
      POST: async ({ request }) => {
        let raw: unknown;
        try {
          raw = await request.json();
        } catch {
          return json({ error: "JSON no válido" }, 400);
        }
        const parsed = Body.safeParse(raw);
        if (!parsed.success) {
          return json({ error: `Envía { "paths": [...] } con un máximo de ${MAX_PATHS} rutas` }, 400);
        }
        const requested = [...new Set(parsed.data.paths.filter(isSafePath))];
        if (!requested.length) return json({ urls: {} });

        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

          // Rutas que de verdad pertenecen a una crónica publicada.
          const published = new Set<string>();
          for (let i = 0; i < requested.length; i += CHUNK) {
            const { data, error } = await supabaseAdmin
              .from("chronicles")
              .select("photo_paths")
              .not("published_at", "is", null)
              .overlaps("photo_paths", requested.slice(i, i + CHUNK));
            if (error) throw error;
            for (const row of data ?? []) for (const p of row.photo_paths) published.add(p);
          }

          const allowed = requested.filter((p) => published.has(p));
          if (!allowed.length) return json({ urls: {} });

          const { data: signed, error: signError } = await supabaseAdmin.storage
            .from(BUCKET)
            .createSignedUrls(allowed, EXPIRES_SECONDS);
          if (signError) throw signError;

          // Los enlaces que abre el navegador o el móvil usan la dirección pública del almacén.
          const serverBase = process.env["SUPABASE_URL"];
          const publicBase = process.env["VITE_SUPABASE_URL"] ?? import.meta.env["VITE_SUPABASE_URL"];
          const urls: Record<string, string> = {};
          for (const item of signed ?? []) {
            if (!item.path || !item.signedUrl || item.error) continue;
            urls[item.path] =
              serverBase && publicBase && item.signedUrl.startsWith(serverBase)
                ? publicBase + item.signedUrl.slice(serverBase.length)
                : item.signedUrl;
          }
          return json({ urls });
        } catch (e) {
          console.error("cronicas-fotos-publicadas:", e instanceof Error ? e.message : e);
          return json({ error: "No se pudieron preparar las fotos" }, 500);
        }
      },
    },
  },
});
