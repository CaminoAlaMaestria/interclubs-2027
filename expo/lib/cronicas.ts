// Crónicas con moderación: cualquiera con cuenta envía, queda en espera
// (published_at = null) y solo el autor y el moderador (rol admin) deben
// verla. Al aceptarla se pone published_at y ya la ve todo el mundo.
// El almacén es el Supabase que ya tiene el proyecto (tabla chronicles +
// bucket privado "cronicas"); no hay credenciales de WordPress en la app:
// el paso a ajedrezxativa.es se hace los martes desde fuera, con las
// crónicas ya aceptadas.
import { supabase } from "../integrations/supabase/client";

export type Cronica = {
  id: string;
  author_id: string;
  author_name: string;
  body: string;
  photo_paths: string[];
  published_at: string | null;
  round_number: number;
  team_id: string;
  created_at: string;
  wp_link: string | null;
};

export type EquipoDb = { id: string; name: string };

export const MAX_FOTOS = 6;
export const MAX_FOTO_BYTES = 5 * 1024 * 1024;
export const MAX_TEXTO = 8000;
export const TIPOS_FOTO = ["image/jpeg", "image/png", "image/webp"];

const COLS =
  "id,author_id,author_name,body,photo_paths,published_at,round_number,team_id,created_at,wp_link";

export async function listarEquipos(): Promise<EquipoDb[]> {
  const { data, error } = await supabase
    .from("teams")
    .select("id,name")
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as EquipoDb[];
}

export async function listarPublicadas(): Promise<Cronica[]> {
  const { data, error } = await supabase
    .from("chronicles")
    .select(COLS)
    .not("published_at", "is", null)
    .order("published_at", { ascending: false })
    .limit(50);
  if (error) throw error;
  return (data ?? []) as Cronica[];
}

/** Pendientes visibles para quien llama: las suyas, o todas si es moderador. */
export async function listarPendientes(): Promise<Cronica[]> {
  const { data, error } = await supabase
    .from("chronicles")
    .select(COLS)
    .is("published_at", null)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;
  return (data ?? []) as Cronica[];
}

export async function soyModerador(userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error) return false;
  return Boolean(data);
}

export type FotoParaSubir = { uri: string; mimeType?: string | null; fileSize?: number | null };

export function validarFoto(f: FotoParaSubir): string | null {
  if (f.mimeType && !TIPOS_FOTO.includes(f.mimeType))
    return "Solo se aceptan fotos JPG, PNG o WebP.";
  if (f.fileSize && f.fileSize > MAX_FOTO_BYTES)
    return "Cada foto puede pesar como máximo 5 MB.";
  return null;
}

async function subirFotos(userId: string, fotos: FotoParaSubir[]): Promise<string[]> {
  const paths: string[] = [];
  for (let i = 0; i < fotos.length; i++) {
    const f = fotos[i]!;
    const ext = f.mimeType === "image/png" ? "png" : f.mimeType === "image/webp" ? "webp" : "jpg";
    const path = `${userId}/${Date.now()}-${i}.${ext}`;
    const blob = await (await fetch(f.uri)).blob();
    if (blob.size > MAX_FOTO_BYTES) throw new Error("Cada foto puede pesar como máximo 5 MB.");
    const { error } = await supabase.storage
      .from("cronicas")
      .upload(path, blob, { contentType: f.mimeType ?? "image/jpeg", upsert: false });
    if (error) throw error;
    paths.push(path);
  }
  return paths;
}

export async function enviarCronica(args: {
  userId: string;
  authorName: string;
  teamId: string;
  round: number;
  body: string;
  fotos: FotoParaSubir[];
}): Promise<void> {
  const body = args.body.trim();
  if (body.length < 20) throw new Error("La crónica es demasiado corta.");
  if (body.length > MAX_TEXTO) throw new Error(`La crónica puede tener como máximo ${MAX_TEXTO} caracteres.`);
  if (args.fotos.length > MAX_FOTOS) throw new Error(`Como máximo ${MAX_FOTOS} fotos.`);
  for (const f of args.fotos) {
    const problema = validarFoto(f);
    if (problema) throw new Error(problema);
  }
  const photo_paths = await subirFotos(args.userId, args.fotos);
  const { error } = await supabase.from("chronicles").insert({
    author_id: args.userId,
    author_name: args.authorName.trim().slice(0, 60) || "Sin nombre",
    team_id: args.teamId,
    round_number: args.round,
    body,
    photo_paths,
    published_at: null, // en espera de moderación: no la ve nadie más
  });
  if (error) {
    if (photo_paths.length) await supabase.storage.from("cronicas").remove(photo_paths);
    throw error;
  }
}

/** Moderador: guardar el texto retocado sin publicar todavía. */
export async function guardarTexto(id: string, body: string): Promise<void> {
  const { error } = await supabase
    .from("chronicles")
    .update({ body: body.trim().slice(0, MAX_TEXTO) })
    .eq("id", id);
  if (error) throw error;
}

/** Moderador: aceptar. A partir de aquí la ve todo el mundo en la app. */
export async function aceptarCronica(id: string, body: string): Promise<void> {
  const { error } = await supabase
    .from("chronicles")
    .update({ body: body.trim().slice(0, MAX_TEXTO), published_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}

/** Moderador: rechazar. Se borra la crónica y sus fotos. */
export async function rechazarCronica(c: Cronica): Promise<void> {
  const { error } = await supabase.from("chronicles").delete().eq("id", c.id);
  if (error) throw error;
  if (c.photo_paths.length) await supabase.storage.from("cronicas").remove(c.photo_paths);
}

/** URLs temporales de las fotos. El bucket sigue privado. */
export async function urlsFotos(paths: string[]): Promise<Record<string, string>> {
  if (!paths.length) return {};
  const { data, error } = await supabase.storage.from("cronicas").createSignedUrls(paths, 3600);
  if (error || !data) return {};
  const out: Record<string, string> = {};
  for (const item of data) if (item.path && item.signedUrl) out[item.path] = item.signedUrl;
  return out;
}
