# Crónicas con moderación y envío anónimo (Interclubs 27)

## Cómo funciona
- Cualquiera con la app envía crónica + hasta 6 fotos (JPG/PNG/WebP,
  máx. 5 MB cada una) desde Más → Crónicas **sin cuenta**: solo nombre o
  apodo para firmar (`author_name`), equipo, jornada y texto. Sin correo
  ni clave, así en Play Console no hay creación de cuentas ni enlace de
  eliminación de cuenta.
- La crónica queda en espera (`published_at = null`, `author_id = null`)
  en la tabla `chronicles` y las fotos en el bucket privado `cronicas`,
  en una carpeta anónima de envío (`anon/<aleatorio>/...`). Nada es
  visible para el público sin aceptación.
- Rafa (rol `admin` en `user_roles`, él sí entra con su cuenta de
  moderador en la misma pantalla) ve la lista «En espera de
  moderación»: puede retocar el texto, guardar sin publicar, aceptar
  (se ve en la app) o rechazar (se borra con sus fotos). Nadie más ve
  las crónicas en espera.
- El martes, las crónicas aceptadas y aún sin `wp_link` se pasan a
  ajedrezxativa.es (fotos WebP, vídeos WebM) y se guarda el enlace en
  `wp_link`. No hay credenciales de WordPress en la app.
- Anti-spam básico en la app: firma obligatoria, texto de 20 a 8.000
  caracteres, máximo 2 enlaces, máximo 6 fotos de 5 MB y tipos
  JPG/PNG/WebP. Riesgo asumido del envío anónimo: puede llegar spam o
  fotos inadecuadas a la cola, pero nada se publica sin el sí de Rafa;
  rechazar borra crónica y fotos. Si hubiera abuso, tocaría añadir
  límite por IP/tiempo en servidor o captcha.

## Base de datos (Lovable / Supabase)
El envío anónimo ya lo aplicó Lovable el 2026-12-29. Las fotos de
crónicas publicadas las firma en servidor la dirección pública
`/api/public/cronicas-fotos-publicadas`, creada en Lovable ese mismo
día (este proyecto no admite funciones Edge): POST `{ "paths": [...] }`
sin sesión, CORS abierto, máximo 300 rutas, respuesta
`{ "urls": { ruta: url } }` con enlaces de 1 hora, solo si la ruta
figura en una crónica publicada. Lovable lo probó en su vista previa
con una crónica publicada y otra sin publicar (borradas después): la
publicada volvió firmada y la sin publicar se descartó. La app llama
a esa dirección desde `urlsFotosPublicadas` en `lib/cronicas.ts`.
Ojo: el proyecto de Lovable no está publicado, así que la ruta solo
existirá en la dirección del servidor cuando se publique el proyecto
o en la compilación que la incluya; en la web de Vercel esa dirección
no existe (405) y se cae a la firma directa del moderador.

Lo que ya quedó aplicado el 2026-12-29:

1. `chronicles.author_id` debe admitir nulo (envío anónimo sin cuenta).
2. Políticas de `chronicles`: lectura pública solo si
   `published_at is not null`; sin publicar, solo un `admin` (ni el
   rol `player` ni anónimos). Insertar: cualquiera, también anónimo,
   siempre con `published_at = null` y `author_id = null`, texto y
   firma dentro de los límites. Actualizar/borrar: solo `admin`.
3. Bucket `cronicas`: subida anónima solo a la carpeta de envío
   (`anon/...`), sin poder leer ni listar; lectura solo `admin`, y las
   fotos de crónicas publicadas se sirven con URLs firmadas. No abrir
   el bucket.
4. Datos: sembrar `teams` con los 7 equipos (A–G) si está vacía y dar
   el rol `admin` a la cuenta de Rafa en `user_roles`. Sin ese rol no
   verá la lista de moderación; sin equipos no se podrá enviar.

## Play Console (Seguridad de los datos)
- Creación de cuentas: **no** («Mi aplicación no permite que los
  usuarios creen una cuenta»); sin enlace de eliminación de cuenta.
- Se recogen datos enviados por el usuario: texto de la crónica,
  nombre/apodo de firma y fotos. No se comparte con terceros.
- Cifrado en tránsito: sí.

## Nativa
El código es el mismo para web y Android: la pantalla entrará en la
próxima compilación y subida a Play Store. La web se actualiza al
desplegar desde GitHub.

## Desde el encuentro, con resultado y vídeo (2026-12-29)
- Pulsar un encuentro en «Próxima jornada» abre Más → Crónicas con
  equipo y jornada ya rellenados (rival cuando conste). El formulario
  pide también el resultado, opcional: si no se pone, se sincronizará
  con la FACV cuando esté publicado. Encuentro, rival y resultado van
  encabezando el texto, en espera con la crónica para moderación de
  Rafa antes de verse.
- Vídeo: un vídeo corto por crónica, MP4/WebM/MOV, máx. 20 MB, subido
  a la misma carpeta anónima `anon/...` y guardado en `photo_paths`
  junto a las fotos; se ve con botón «Ver vídeo» mediante URL firmada
  igual que las fotos. Si el bucket rechaza el tipo de vídeo, la app
  avisa y se puede enviar sin vídeo. Texto para Lovable si hiciera
  falta: «En el bucket cronicas permite subir también vídeos MP4, WebM
  y MOV de hasta 20 MB a la carpeta anon/, sin lectura ni listado
  anónimo; el resto igual».
