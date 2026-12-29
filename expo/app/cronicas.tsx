import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Image, Pressable, TextInput, View } from "react-native";

import { PushedScreen, SectionTitle } from "@/components/blocks";
import { Text } from "@/components/ui/Text";
import {
  MAX_FOTOS,
  MAX_VIDEOS,
  esVideo,
  aceptarCronica,
  crearCuentaModerador,
  enviarCronica,
  entrarModerador,
  guardarTexto,
  listarEquipos,
  listarPendientes,
  listarPublicadas,
  rechazarCronica,
  soyModerador,
  urlsFotos,
  urlsFotosPublicadas,
  type Cronica,
  type EquipoDb,
  type FotoParaSubir,
  type VideoParaSubir,
} from "@/lib/cronicas";
import { openLink } from "@/lib/open";
import { signOut, useSession } from "@/lib/supabase-auth";
import { useThemeColors } from "@/lib/theme";

function Boton({
  titulo,
  onPress,
  secundario,
  deshabilitado,
}: {
  titulo: string;
  onPress: () => void;
  secundario?: boolean;
  deshabilitado?: boolean;
}) {
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={titulo}
      disabled={deshabilitado}
      onPress={onPress}
      className="min-h-[48px] items-center justify-center rounded-control px-inset py-item"
      style={{
        backgroundColor: secundario ? c.secondary : c.primary,
        opacity: deshabilitado ? 0.5 : 1,
      }}
    >
      <Text
        className="text-[16px] font-semibold"
        style={{ color: secundario ? c.foreground : c.primaryForeground }}
      >
        {titulo}
      </Text>
    </Pressable>
  );
}

function Campo(props: React.ComponentProps<typeof TextInput>) {
  const c = useThemeColors();
  return (
    <TextInput
      placeholderTextColor={c.mutedForeground}
      className="min-h-[48px] rounded-control bg-secondary px-inset py-item text-[16px]"
      style={{ color: c.foreground }}
      {...props}
    />
  );
}

function Fotos({ paths, urls }: { paths: string[]; urls: Record<string, string> }) {
  const visibles = paths.filter((p) => urls[p]);
  if (!visibles.length) return null;
  return (
    <View className="gap-item">
      <View className="flex-row flex-wrap gap-item">
        {visibles
          .filter((p) => !esVideo(p))
          .map((p) => (
            <Image
              key={p}
              source={{ uri: urls[p] }}
              style={{ width: 104, height: 104, borderRadius: 10 }}
              accessibilityLabel="Foto de la crónica"
            />
          ))}
      </View>
      {visibles
        .filter((p) => esVideo(p))
        .map((p) => (
          <Boton key={p} titulo="Ver vídeo de la crónica" secundario onPress={() => openLink(urls[p]!)} />
        ))}
    </View>
  );
}

export default function CronicasScreen() {
  const params = useLocalSearchParams<{ equipo?: string; jornada?: string; rival?: string }>();
  const { session, loading } = useSession();
  const [equipos, setEquipos] = useState<EquipoDb[]>([]);
  const [publicadas, setPublicadas] = useState<Cronica[]>([]);
  const [pendientes, setPendientes] = useState<Cronica[]>([]);
  const [moderador, setModerador] = useState(false);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [aviso, setAviso] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);

  const [email, setEmail] = useState("");
  const [clave, setClave] = useState("");
  const [nombre, setNombre] = useState("");
  const [equipoId, setEquipoId] = useState<string | null>(null);
  const [jornada, setJornada] = useState(params.jornada ?? "1");
  const [rival, setRival] = useState(params.rival ?? "");
  const [resultado, setResultado] = useState("");
  const [texto, setTexto] = useState("");
  const [fotos, setFotos] = useState<FotoParaSubir[]>([]);
  const [videos, setVideos] = useState<VideoParaSubir[]>([]);
  const [ediciones, setEdiciones] = useState<Record<string, string>>({});

  const nombreEquipo = useCallback(
    (id: string) => equipos.find((e) => e.id === id)?.name ?? "Equipo",
    [equipos],
  );

  const cargar = useCallback(async () => {
    try {
      const [eq, pub] = await Promise.all([listarEquipos(), listarPublicadas()]);
      setEquipos(eq);
      setPublicadas(pub);
      if (!equipoId && eq.length) {
        const buscado = (params.equipo ?? "").toLowerCase();
        const letra = buscado.trim().slice(-1);
        const encontrado =
          eq.find((e) => e.name.toLowerCase() === buscado) ??
          eq.find((e) => buscado && e.name.toLowerCase().includes(buscado)) ??
          eq.find((e) => buscado && buscado.includes(e.name.toLowerCase())) ??
          eq.find((e) => letra && e.name.trim().toLowerCase().endsWith(` ${letra}`));
        setEquipoId((encontrado ?? eq[0]!).id);
      }
      let pend: Cronica[] = [];
      if (session?.user && (await soyModerador(session.user.id))) {
        setModerador(true);
        pend = await listarPendientes();
      } else {
        setModerador(false);
      }
      setPendientes(pend);
      // Publicadas: URLs firmadas en servidor para todo el mundo.
      // En espera: firma directa, solo le funciona al moderador.
      const [urlsPub, urlsPend] = await Promise.all([
        urlsFotosPublicadas(pub.flatMap((c) => c.photo_paths)),
        urlsFotos(pend.flatMap((c) => c.photo_paths)),
      ]);
      setUrls({ ...urlsPub, ...urlsPend });
    } catch {
      setAviso("No se han podido cargar las crónicas. Revisa tu conexión e inténtalo otra vez.");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  async function accion(fn: () => Promise<void>, ok?: string) {
    setOcupado(true);
    setAviso(null);
    try {
      await fn();
      if (ok) setAviso(ok);
      await cargar();
    } catch (e) {
      setAviso(e instanceof Error ? e.message : "Algo ha fallado. Inténtalo otra vez.");
    } finally {
      setOcupado(false);
    }
  }

  async function elegirFotos() {
    const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permiso.granted) {
      setAviso("Sin permiso para ver tus fotos no se pueden adjuntar.");
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      selectionLimit: MAX_FOTOS,
      quality: 0.8,
    });
    if (!res.canceled) {
      setFotos(
        res.assets.slice(0, MAX_FOTOS).map((a) => ({
          uri: a.uri,
          mimeType: a.mimeType,
          fileSize: a.fileSize,
        })),
      );
    }
  }

  async function elegirVideo() {
    const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permiso.granted) {
      setAviso("Sin permiso para ver tus vídeos no se puede adjuntar.");
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["videos"],
      allowsMultipleSelection: false,
      quality: 0.7,
    });
    if (!res.canceled) {
      setVideos(
        res.assets.slice(0, MAX_VIDEOS).map((a) => ({
          uri: a.uri,
          mimeType: a.mimeType,
          fileSize: a.fileSize,
        })),
      );
    }
  }

  return (
    <PushedScreen>
      <Text className="text-[15px] leading-[21px] text-muted-foreground">
        Cualquiera puede enviar la crónica de un encuentro con fotos y un vídeo corto, sin cuenta: solo tu nombre o
        un apodo para firmar. Queda en espera y solo la ve el moderador; si la acepta, aparece aquí
        y pasa a la web del club.
      </Text>
      {aviso ? (
        <View className="mt-inset rounded-card bg-card p-inset">
          <Text className="text-[15px] leading-[21px]">{aviso}</Text>
        </View>
      ) : null}

      <SectionTitle>Enviar una crónica</SectionTitle>
      <View className="gap-item rounded-card bg-card p-inset">
        <Campo value={nombre} onChangeText={setNombre} placeholder="Tu nombre o apodo" autoCapitalize="words" />
        <Text className="text-[15px] font-semibold">Equipo</Text>
        <View className="flex-row flex-wrap gap-item">
          {equipos.map((e) => (
            <Pressable
              key={e.id}
              accessibilityRole="button"
              accessibilityLabel={e.name}
              onPress={() => setEquipoId(e.id)}
              className="rounded-control px-inset py-item"
              style={{
                backgroundColor: equipoId === e.id ? "#1a2aa0" : "#e6e9f7",
              }}
            >
              <Text style={{ color: equipoId === e.id ? "#ffffff" : "#0a1033" }} className="text-[15px] font-semibold">
                {e.name}
              </Text>
            </Pressable>
          ))}
        </View>
        <Campo value={jornada} onChangeText={setJornada} placeholder="Jornada (1-11)" keyboardType="number-pad" />
        <Campo value={rival} onChangeText={setRival} placeholder="Rival (si ya se sabe)" autoCapitalize="words" />
        <Campo value={resultado} onChangeText={setResultado} placeholder="Resultado, ej. 5 - 3 (opcional)" />
        <Text className="text-[13px] leading-[18px] text-muted-foreground">
          El resultado es opcional: si no lo pones, se sincronizará con la FACV cuando esté
          publicado. Todo queda en espera hasta que el moderador lo acepte.
        </Text>
        <Campo
          value={texto}
          onChangeText={setTexto}
          placeholder="Cuenta cómo fue el encuentro…"
          multiline
          style={{ minHeight: 140, textAlignVertical: "top" }}
        />
        <Boton
          titulo={fotos.length ? `Fotos elegidas: ${fotos.length} (cambiar)` : "Añadir fotos (máx. 6)"}
          secundario
          deshabilitado={ocupado}
          onPress={() => void elegirFotos()}
        />
        <Boton
          titulo={videos.length ? "Vídeo elegido (cambiar)" : "Añadir un vídeo corto (máx. 20 MB)"}
          secundario
          deshabilitado={ocupado}
          onPress={() => void elegirVideo()}
        />
        <Boton
          titulo="Enviar a revisión"
          deshabilitado={ocupado || !equipoId}
          onPress={() =>
            void accion(async () => {
              const ronda = Number.parseInt(jornada, 10);
              if (!equipoId || Number.isNaN(ronda) || ronda < 1 || ronda > 11)
                throw new Error("Elige equipo y una jornada entre 1 y 11.");
              await enviarCronica({
                authorName: nombre,
                teamId: equipoId,
                round: ronda,
                body: texto,
                fotos,
                videos,
                equipo: nombreEquipo(equipoId),
                rival,
                resultado,
              });
              setTexto("");
              setFotos([]);
              setVideos([]);
              setResultado("");
            }, "Crónica enviada. Queda en espera hasta que el moderador la acepte.")
          }
        />
      </View>

      {!loading && !session ? (
        <>
          <SectionTitle>Moderador</SectionTitle>
          <View className="gap-item rounded-card bg-card p-inset">
            <Text className="text-[15px] leading-[21px] text-muted-foreground">
              Solo para el moderador del club. Si es la primera vez, crea tu cuenta; después entra
              para ver las crónicas en espera.
            </Text>
            <Campo value={email} onChangeText={setEmail} placeholder="Correo del moderador" autoCapitalize="none" keyboardType="email-address" />
            <Campo value={clave} onChangeText={setClave} placeholder="Clave (mín. 6 caracteres)" secureTextEntry />
            <Boton
              titulo="Crear cuenta de moderador"
              deshabilitado={ocupado}
              onPress={() =>
                void accion(async () => {
                  const avisoCreada = await crearCuentaModerador(email.trim(), clave);
                  setAviso(avisoCreada);
                })
              }
            />
            <Boton titulo="Entrar como moderador" secundario deshabilitado={ocupado} onPress={() => void accion(() => entrarModerador(email.trim(), clave))} />
          </View>
        </>
      ) : null}

      {session ? (
        <View className="mt-inset gap-item">
          {!moderador ? (
            <View className="rounded-card bg-card p-inset">
              <Text className="text-[15px] leading-[21px]">
                Sesión abierta con {session.user.email}. Todavía no tienes el rol de moderador:
                cuando te lo den, aquí verás las crónicas en espera.
              </Text>
            </View>
          ) : null}
          <Boton titulo="Salir de mi cuenta" secundario deshabilitado={ocupado} onPress={() => void accion(() => signOut())} />
        </View>
      ) : null}

      {session && pendientes.length ? (
        <>
          <SectionTitle>"En espera de moderación"</SectionTitle>
          <View className="gap-item">
            {pendientes.map((c) => (
              <View key={c.id} className="gap-item rounded-card bg-card p-inset">
                <Text className="text-[17px] font-semibold">
                  {nombreEquipo(c.team_id)} · Jornada {c.round_number}
                </Text>
                <Text className="text-[13px] text-muted-foreground">Por {c.author_name}</Text>
                <Fotos paths={c.photo_paths} urls={urls} />
                {moderador ? (
                  <>
                    <Campo
                      value={ediciones[c.id] ?? c.body}
                      onChangeText={(t) => setEdiciones((prev) => ({ ...prev, [c.id]: t }))}
                      multiline
                      style={{ minHeight: 120, textAlignVertical: "top" }}
                    />
                    <Boton
                      titulo="Aceptar y publicar en la app"
                      deshabilitado={ocupado}
                      onPress={() => void accion(() => aceptarCronica(c.id, ediciones[c.id] ?? c.body), "Crónica aceptada. Ya se ve en la app.")}
                    />
                    <Boton
                      titulo="Guardar cambios sin publicar"
                      secundario
                      deshabilitado={ocupado}
                      onPress={() => void accion(() => guardarTexto(c.id, ediciones[c.id] ?? c.body), "Cambios guardados. Sigue en espera.")}
                    />
                    <Boton
                      titulo="Rechazar y borrar"
                      secundario
                      deshabilitado={ocupado}
                      onPress={() => void accion(() => rechazarCronica(c), "Crónica rechazada y borrada.")}
                    />
                  </>
                ) : (
                  <Text className="text-[15px] leading-[21px]">{c.body}</Text>
                )}
              </View>
            ))}
          </View>
        </>
      ) : null}

      <SectionTitle>Crónicas publicadas</SectionTitle>
      {publicadas.length === 0 ? (
        <View className="rounded-card bg-card p-inset">
          <Text className="text-[15px] leading-[21px] text-muted-foreground">
            Todavía no hay crónicas publicadas. La primera puede ser la tuya.
          </Text>
        </View>
      ) : (
        <View className="gap-item">
          {publicadas.map((c) => (
            <View key={c.id} className="gap-item rounded-card bg-card p-inset">
              <Text className="text-[17px] font-semibold">
                {nombreEquipo(c.team_id)} · Jornada {c.round_number}
              </Text>
              <Text className="text-[13px] text-muted-foreground">Por {c.author_name}</Text>
              <Text className="text-[15px] leading-[21px]">{c.body}</Text>
              <Fotos paths={c.photo_paths} urls={urls} />
              <Boton
                titulo="Denunciar"
                secundario
                onPress={() => {
                  const asunto = encodeURIComponent(
                    `Denuncia de crónica en Interclubs Xàtiva 2027 (${nombreEquipo(c.team_id)}, jornada ${c.round_number})`,
                  );
                  const cuerpo = encodeURIComponent(
                    `Quiero denunciar esta crónica publicada en Interclubs Xàtiva 2027.\n\nEquipo: ${nombreEquipo(c.team_id)}\nJornada: ${c.round_number}\nAutor: ${c.author_name}\nReferencia: ${c.id}\n\nMotivo de la denuncia:\n`,
                  );
                  openLink(`mailto:shadow.codes.estudio@gmail.com?subject=${asunto}&body=${cuerpo}`);
                }}
              />
            </View>
          ))}
        </View>
      )}
    </PushedScreen>
  );
}
