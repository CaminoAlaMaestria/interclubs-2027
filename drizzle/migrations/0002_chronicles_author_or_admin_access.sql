DROP POLICY IF EXISTS "Signed-in reads published, own or club chronicles" ON public.chronicles;
DROP POLICY IF EXISTS "Club players post chronicles" ON public.chronicles;
DROP POLICY IF EXISTS "Authors and admins delete chronicles" ON public.chronicles;

GRANT SELECT ON public.chronicles TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.chronicles TO authenticated;

CREATE POLICY "Signed-in reads published, own or admin chronicles" ON public.chronicles
  FOR SELECT TO authenticated
  USING (
    published_at IS NOT NULL
    OR author_id = (SELECT auth.uid())
    OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
  );

CREATE POLICY "Signed-in users post own unpublished chronicles" ON public.chronicles
  FOR INSERT TO authenticated
  WITH CHECK (author_id = (SELECT auth.uid()) AND published_at IS NULL);

CREATE POLICY "Admins update chronicles" ON public.chronicles
  FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

CREATE POLICY "Admins delete chronicles" ON public.chronicles
  FOR DELETE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

DROP POLICY IF EXISTS "Club members read chronicle files" ON storage.objects;
DROP POLICY IF EXISTS "Users read own chronicle files" ON storage.objects;

CREATE POLICY "Owner or admin reads chronicle files" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'cronicas'
    AND (
      (storage.foldername(name))[1] = ((SELECT auth.uid()))::text
      OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
    )
  );