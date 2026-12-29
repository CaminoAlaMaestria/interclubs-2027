# Crónicas con moderación (Interclubs 27)

## Cómo funciona
- Cualquiera con la app crea una cuenta con correo y clave (Supabase Auth,
  ya conectado al proyecto) y envía crónica + hasta 6 fotos (JPG/PNG/WebP,
  máx. 5 MB cada una) desde Más → Crónicas.
- La crónica queda en espera (`published_at = null`) en la tabla
  `chronicles` y las fotos en el bucket privado `cronicas`. Nada es
  visible para el público sin aceptación.
- Rafa (rol `admin` en `user_roles`) ve la lista «En espera de
  moderación» en la misma pantalla: puede retocar el texto, guardar sin
  publicar, aceptar (se ve en la app) o rechazar (se borra con sus fotos).
- El martes, las crónicas aceptadas y aún sin `wp_link` se pasan a
  ajedrezxativa.es (fotos WebP, vídeos WebM) y se guarda el enlace en
  `wp_link`. No hay credenciales de WordPress en la app.

## Pendiente en la base de datos (Lovable / Supabase)
La pantalla ya está construida (web y nativa comparten código), pero hay
que cerrar tres cosas en Lovable Cloud, porque las políticas actuales
dejan ver las crónicas sin publicar también al rol `player`:

1. Políticas de `chronicles`: lectura pública solo si
   `published_at is not null`; sin publicar, solo su autor o un `admin`.
   Insertar: cualquier usuario con sesión, siempre con
   `published_at = null` y `author_id = auth.uid()`. Actualizar/borrar:
   solo `admin` (y el autor no puede autopublicarse).
2. Bucket `cronicas`: subir solo a la carpeta propia (`<uid>/...`),
   leer solo el autor o un `admin`. Las fotos de crónicas publicadas se
   sirven con URLs firmadas; no abrir el bucket.
3. Datos: sembrar `teams` con los 7 equipos (A–G) si está vacía y dar el
   rol `admin` a la cuenta de Rafa en `user_roles`. Sin ese rol no verá
   la lista de moderación; sin equipos no se podrá enviar.

Texto listo para pegar en Lovable:

> En las crónicas cambia las políticas: sin publicar solo las ve su autor
> o un admin (quita al rol player de las crónicas y fotos sin publicar);
> publicadas las ve todo el mundo. Insertar exige sesión, author_id
> propio y published_at nulo. Actualizar y borrar solo admin. En el
> bucket cronicas, cada uno sube solo a su carpeta y lee solo lo suyo o
> el admin. Siembra la tabla teams con los 7 equipos A-G del club si está
> vacía. No toques el resto de la app.

## Nativa
El código es el mismo para web y Android: la pantalla entrará en la
próxima compilación y subida a Play Store. La web se actualiza al
desplegar desde GitHub.
