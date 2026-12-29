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

## Pendiente en la base de datos (Lovable / Supabase)
La pantalla ya está construida (web y nativa comparten código), pero hay
que cerrar esto en Lovable Cloud antes de anunciar la función, porque
hoy `author_id` es obligatorio con clave ajena a `profiles` y las
políticas dejan ver las crónicas sin publicar también al rol `player`:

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

Texto listo para pegar en Lovable:

> Cambia las crónicas a envío anónimo sin cuenta: en chronicles haz
> author_id nullable. Insertar puede hacerlo cualquiera, también
> anónimo, siempre con published_at nulo y author_id nulo, firma en
> author_name y texto de 20 a 8000 caracteres. Lectura: publicadas las
> ve todo el mundo; sin publicar solo un admin (quita al rol player y
> a anónimos de las crónicas y fotos sin publicar). Actualizar y
> borrar solo admin. En el bucket cronicas, subida anónima solo a la
> carpeta anon/ de envío, sin lectura ni listado; lee solo el admin y
> las fotos publicadas van con URLs firmadas. Siembra la tabla teams
> con los 7 equipos A-G del club si está vacía y da rol admin a mi
> cuenta. No toques el resto de la app.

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
