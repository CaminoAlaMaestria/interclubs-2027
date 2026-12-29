ALTER TABLE public.chronicles ALTER COLUMN author_id DROP DEFAULT;
ALTER TABLE public.chronicles ALTER COLUMN author_id DROP NOT NULL;

DROP POLICY IF EXISTS "Signed-in users post own unpublished chronicles" ON public.chronicles;
DROP POLICY IF EXISTS "Signed-in reads published, own or admin chronicles" ON public.chronicles;

CREATE POLICY "Signed-in reads published or admin chronicles"
  ON public.chronicles FOR SELECT TO authenticated
  USING (
    published_at IS NOT NULL
    OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
  );

CREATE POLICY "Anyone submits anonymous unpublished chronicles"
  ON public.chronicles FOR INSERT TO anon, authenticated
  WITH CHECK (
    author_id IS NULL
    AND published_at IS NULL
    AND wp_link IS NULL
    AND char_length(btrim(author_name)) BETWEEN 2 AND 60
    AND char_length(btrim(body)) BETWEEN 20 AND 8000
    AND char_length(body) <= 8000
    AND cardinality(photo_paths) <= 6
    AND NOT EXISTS (SELECT 1 FROM unnest(photo_paths) AS p WHERE p NOT LIKE 'anon/%')
    AND (audio_path IS NULL OR audio_path LIKE 'anon/%')
  );

GRANT SELECT, INSERT ON public.chronicles TO anon;

DROP POLICY IF EXISTS "Owner or admin reads chronicle files" ON storage.objects;
DROP POLICY IF EXISTS "Users delete own chronicle files" ON storage.objects;
DROP POLICY IF EXISTS "Users upload chronicle files to own folder" ON storage.objects;

CREATE POLICY "Anyone uploads chronicle files to anon folder"
  ON storage.objects FOR INSERT TO anon, authenticated
  WITH CHECK (
    bucket_id = 'cronicas'
    AND (storage.foldername(name))[1] = 'anon'
  );

CREATE POLICY "Admins read chronicle files"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'cronicas'
    AND (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
  );

CREATE POLICY "Admins delete chronicle files"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'cronicas'
    AND (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
  );