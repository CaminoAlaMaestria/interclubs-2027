DROP POLICY IF EXISTS "Signed-in reads own, club or published chronicle files" ON storage.objects;

CREATE POLICY "Users read own chronicle files" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'cronicas'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );

CREATE POLICY "Club members read chronicle files" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'cronicas'
    AND (
      (select public.has_role((select auth.uid()), 'player'))
      OR (select public.has_role((select auth.uid()), 'admin'))
    )
  );