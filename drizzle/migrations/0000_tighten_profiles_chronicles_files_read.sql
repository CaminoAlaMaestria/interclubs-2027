DROP POLICY IF EXISTS "Signed-in users read profiles" ON public.profiles;
CREATE POLICY "Own profile or admin read profiles" ON public.profiles
  FOR SELECT TO authenticated
  USING (
    id = (select auth.uid())
    OR (select public.has_role((select auth.uid()), 'admin'))
  );

DROP POLICY IF EXISTS "Anon reads chronicles" ON public.chronicles;
DROP POLICY IF EXISTS "Signed-in reads chronicles" ON public.chronicles;
CREATE POLICY "Anon reads published chronicles" ON public.chronicles
  FOR SELECT TO anon
  USING (published_at IS NOT NULL);
CREATE POLICY "Signed-in reads published, own or club chronicles" ON public.chronicles
  FOR SELECT TO authenticated
  USING (
    published_at IS NOT NULL
    OR author_id = (select auth.uid())
    OR (select public.has_role((select auth.uid()), 'player'))
    OR (select public.has_role((select auth.uid()), 'admin'))
  );

DROP POLICY IF EXISTS "Anyone reads chronicle files" ON storage.objects;
CREATE POLICY "Signed-in reads own, club or published chronicle files" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'cronicas'
    AND (
      (storage.foldername(name))[1] = (select auth.uid())::text
      OR (select public.has_role((select auth.uid()), 'player'))
      OR (select public.has_role((select auth.uid()), 'admin'))
      OR EXISTS (
        SELECT 1 FROM public.chronicles c
        WHERE c.published_at IS NOT NULL
          AND (objects.name = ANY (c.photo_paths) OR objects.name = c.audio_path)
      )
    )
  );