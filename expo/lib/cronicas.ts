// Crónicas con moderación y envío anónimo: cualquiera envía sin cuenta
// (solo nombre o apodo para firmar), queda en espera
// (published_at = null) y solo el moderador (rol admin, Rafa) debe
// verla. Al aceptarla se pone published_at y ya la ve todo el mundo.
// El almacén es el Supabase que ya tiene el proyecto (tabla chronicles +
// bucket privado "cronicas"); no hay credenciales de WordPress en la app:
// el paso a ajedrezxativa.es se hace los martes desde fuera, con las
// crónicas ya aceptadas.
import { supabase } from "../integrations/supabase/client";
import { api, isBackendAvailable } from "./lovable-api";

export type Cronica = {
  id: string;
  author_id: string | null;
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
export const MAX_VIDEOS = 1;
export const MAX_VIDEO_BYTES = 20 * 1024 * 1024;
export const TIPOS_VIDEO = ["video/mp4", "video/webm", "video/quicktime"];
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

/** Pendientes: solo debe llamarlas el moderador; las políticas lo cierran al admin. */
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

function errorAuthEnEspanol(error: { message?: string }): Error {
  const m = (error.message ?? "").toLowerCase();
  if (m.includes("invalid login credentials"))
    return new Error(
      "Correo o clave incorrectos. Si aún no tienes cuenta de moderador, pulsa «Crear cuenta de moderador».",
    );
  if (m.includes("already registered") || m.includes("already exists"))
    return new Error("Ese correo ya tiene cuenta. Entra con «Entrar como moderador».");
  if (m.includes("password"))
    return new Error("La clave no vale: pon una de al menos 6 caracteres.");
  if (m.includes("email") && (m.includes("invalid") || m.includes("valid")))
    return new Error("Ese correo no parece válido. Revísalo.");
  if (m.includes("email not confirmed"))
    return new Error("Falta confirmar el correo: revisa tu bandeja de entrada y pulsa el enlace.");
  if (m.includes("rate limit") || m.includes("too many"))
    return new Error("Demasiados intentos seguidos. Espera un poco y prueba otra vez.");
  return new Error("No se ha podido. Revisa el correo y la clave e inténtalo otra vez.");
}

function validarCorreoClave(email: string, clave: string) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw new Error("Escribe un correo válido.");
  if (clave.length < 6) throw new Error("Pon una clave de al menos 6 caracteres.");
}

/** Entrar como moderador, con el error en español. */
export async function entrarModerador(email: string, clave: string): Promise<void> {
  validarCorreoClave(email, clave);
  const { error } = await supabase.auth.signInWithPassword({ email, password: clave });
  if (error) throw errorAuthEnEspanol(error);
}

/**
 * Crear la cuenta de moderador (primera vez). Devuelve el aviso en español:
 * con sesión ya abierta, o pidiendo confirmar el correo si el servidor lo exige.
 * Crear la cuenta no da el rol admin: eso se asigna aparte.
 */
export async function crearCuentaModerador(email: string, clave: string): Promise<string> {
  validarCorreoClave(email, clave);
  const { data, error } = await supabase.auth.signUp({ email, password: clave });
  if (error) throw errorAuthEnEspanol(error);
  if (data.user && (data.user.identities?.length ?? 0) === 0)
    return "Ese correo ya tenía cuenta. Entra con «Entrar como moderador».";
  if (!data.session)
    return "Cuenta creada. Revisa tu correo y pulsa el enlace de confirmación; después entra como moderador.";
  return "Cuenta de moderador creada y sesión abierta. Falta que te den el rol de moderador para ver las crónicas en espera.";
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
export type VideoParaSubir = FotoParaSubir;

/** ¿La ruta guardada es un vídeo? Fotos y vídeos comparten photo_paths. */
export function esVideo(path: string): boolean {
  return /\.(mp4|webm|mov)$/i.test(path);
}

export function validarFoto(f: FotoParaSubir): string | null {
  if (f.mimeType && !TIPOS_FOTO.includes(f.mimeType))
    return "Solo se aceptan fotos JPG, PNG o WebP.";
  if (f.fileSize && f.fileSize > MAX_FOTO_BYTES)
    return "Cada foto puede pesar como máximo 5 MB.";
  return null;
}

export function validarVideo(f: VideoParaSubir): string | null {
  if (f.mimeType && !TIPOS_VIDEO.includes(f.mimeType))
    return "Solo se acepta un vídeo MP4, WebM o MOV.";
  if (f.fileSize && f.fileSize > MAX_VIDEO_BYTES)
    return "El vídeo puede pesar como máximo 20 MB. Recórtalo o baja su calidad.";
  return null;
}

async function subirMedia(carpeta: string, fotos: FotoParaSubir[], videos: VideoParaSubir[]): Promise<string[]> {
  const paths: string[] = [];
  const todos = [
    ...fotos.map((f) => ({ ...f, video: false })),
    ...videos.map((f) => ({ ...f, video: true })),
  ];
  for (let i = 0; i < todos.length; i++) {
    const f = todos[i]!;
    const ext = f.video
      ? f.mimeType === "video/webm"
        ? "webm"
        : f.mimeType === "video/quicktime"
          ? "mov"
          : "mp4"
      : f.mimeType === "image/png"
        ? "png"
        : f.mimeType === "image/webp"
          ? "webp"
          : "jpg";
    const path = `${carpeta}/${Date.now()}-${i}.${ext}`;
    const blob = await (await fetch(f.uri)).blob();
    if (!f.video && blob.size > MAX_FOTO_BYTES) throw new Error("Cada foto puede pesar como máximo 5 MB.");
    if (f.video && blob.size > MAX_VIDEO_BYTES)
      throw new Error("El vídeo puede pesar como máximo 20 MB. Recórtalo o baja su calidad.");
    const { error } = await supabase.storage
      .from("cronicas")
      .upload(path, blob, { contentType: f.mimeType ?? (f.video ? "video/mp4" : "image/jpeg"), upsert: false });
    if (error)
      throw new Error(
        f.video
          ? "No se ha podido subir el vídeo. Prueba con uno más corto (máx. 20 MB) o envía la crónica sin vídeo."
          : "No se ha podido subir una foto. Inténtalo otra vez.",
      );
    paths.push(path);
  }
  return paths;
}

export async function enviarCronica(args: {
  authorName: string;
  teamId: string;
  round: number;
  body: string;
  fotos: FotoParaSubir[];
  videos?: VideoParaSubir[];
  /** Nombre del equipo, para encabezar la crónica del encuentro. */
  equipo?: string;
  rival?: string;
  /** Resultado del encuentro, opcional: si no se pone, se sincronizará con la FACV cuando esté. */
  resultado?: string;
}): Promise<void> {
  const texto = args.body.trim();
  const resultado = (args.resultado ?? "").trim().slice(0, 30);
  const rival = (args.rival ?? "").trim().slice(0, 80);
  const cabecera = [
    args.equipo ? `Encuentro: ${args.equipo}${rival ? ` contra ${rival}` : ""}` : "",
    resultado ? `Resultado: ${resultado}` : "",
  ]
    .filter(Boolean)
    .join("\n");
  const body = cabecera ? `${cabecera}\n\n${texto}` : texto;
  const firma = args.authorName.trim().slice(0, 60);
  if (firma.length < 2) throw new Error("Pon tu nombre o un apodo para firmar la crónica.");
  if (texto.length < 20) throw new Error("La crónica es demasiado corta.");
  // Anti-spam básico: las crónicas de un encuentro no necesitan enlaces.
  if ((body.match(/https?:\/\//gi) ?? []).length > 2)
    throw new Error("La crónica lleva demasiados enlaces.");
  if (body.length > MAX_TEXTO) throw new Error(`La crónica puede tener como máximo ${MAX_TEXTO} caracteres.`);
  if (args.fotos.length > MAX_FOTOS) throw new Error(`Como máximo ${MAX_FOTOS} fotos.`);
  const videos = args.videos ?? [];
  if (videos.length > MAX_VIDEOS) throw new Error("Como máximo un vídeo corto por crónica.");
  for (const v of videos) {
    const problema = validarVideo(v);
    if (problema) throw new Error(problema);
  }
  for (const f of args.fotos) {
    const problema = validarFoto(f);
    if (problema) throw new Error(problema);
  }
  // Carpeta anónima de envío: sin cuenta, un identificador aleatorio por envío.
  const carpeta = `anon/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  const photo_paths = await subirMedia(carpeta, args.fotos, videos);
  const { error } = await supabase.from("chronicles").insert({
    // Sin cuenta: author_id nulo (la base de datos debe permitirlo, ver
    // docs-cronicas.md). La firma va en author_name.
    author_id: null,
    author_name: firma,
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

/** URLs temporales de las fotos en espera. Solo funcionan para el moderador. */
export async function urlsFotos(paths: string[]): Promise<Record<string, string>> {
  if (!paths.length) return {};
  const { data, error } = await supabase.storage.from("cronicas").createSignedUrls(paths, 3600);
  if (error || !data) return {};
  const out: Record<string, string> = {};
  for (const item of data) if (item.path && item.signedUrl) out[item.path] = item.signedUrl;
  return out;
}

/**
 * URLs temporales de las fotos de crónicas PUBLICADAS, para todo el mundo.
 * Las firma en servidor la dirección pública del proyecto
 * "/api/public/cronicas-fotos-publicadas" (creada en Lovable el
 * 2026-12-29; este proyecto no admite funciones Edge): comprueba que
 * cada foto pertenece a una crónica publicada antes de firmarla. El
 * bucket sigue privado y ninguna clave de servidor va en la app. Si el
 * servidor no responde, se intenta la firma directa (solo funcionará
 * para el moderador).
 */
export async function urlsFotosPublicadas(paths: string[]): Promise<Record<string, string>> {
  if (!paths.length) return {};
  if (isBackendAvailable()) {
    try {
      const data = await api.post<{ urls?: Record<string, string> }>(
        "/api/public/cronicas-fotos-publicadas",
        { paths },
      );
      if (data?.urls && Object.keys(data.urls).length) return data.urls;
    } catch {
      // Servidor sin la ruta o sin conexión: cae a la firma directa.
    }
  }
  return urlsFotos(paths);
}
