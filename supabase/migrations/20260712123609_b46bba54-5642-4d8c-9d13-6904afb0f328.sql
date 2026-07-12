
-- 1) Switch accept_gig to SECURITY INVOKER (fixes definer lints)
CREATE OR REPLACE FUNCTION public.accept_gig(_gig_id uuid, _worker_id uuid)
 RETURNS TABLE(success boolean, message text, slots_left integer)
 LANGUAGE plpgsql
 SECURITY INVOKER
 SET search_path TO 'public'
AS $function$
DECLARE
  _new_slots INT;
  _already_accepted BOOLEAN;
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> _worker_id THEN
    RETURN QUERY SELECT false, 'Not authorized'::TEXT, NULL::INT;
    RETURN;
  END IF;

  SELECT EXISTS(
    SELECT 1 FROM public.acceptances WHERE gig_id = _gig_id AND worker_id = _worker_id
  ) INTO _already_accepted;
  IF _already_accepted THEN
    RETURN QUERY SELECT false, 'You already accepted this gig'::TEXT, NULL::INT;
    RETURN;
  END IF;

  UPDATE public.gigs
     SET slots_left = slots_left - 1,
         status = CASE WHEN slots_left - 1 = 0 THEN 'filled'::public.gig_status ELSE status END
   WHERE id = _gig_id
     AND status = 'open'
     AND slots_left > 0
  RETURNING slots_left INTO _new_slots;

  IF _new_slots IS NULL THEN
    RETURN QUERY SELECT false, 'Gig is already filled'::TEXT, 0;
    RETURN;
  END IF;

  INSERT INTO public.acceptances (gig_id, worker_id) VALUES (_gig_id, _worker_id);
  RETURN QUERY SELECT true, 'Accepted!'::TEXT, _new_slots;
END;
$function$;

-- 2) Profiles policies
DROP POLICY IF EXISTS "profiles read all" ON public.profiles;
DROP POLICY IF EXISTS "profiles update all" ON public.profiles;
DROP POLICY IF EXISTS "profiles insert all" ON public.profiles;

CREATE POLICY "Users read own profile"
  ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users insert own profile"
  ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users update own profile"
  ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- 3) Gigs policies
DROP POLICY IF EXISTS "gigs update all" ON public.gigs;
DROP POLICY IF EXISTS "gigs delete all" ON public.gigs;
DROP POLICY IF EXISTS "gigs insert all" ON public.gigs;
DROP POLICY IF EXISTS "gigs read all" ON public.gigs;

CREATE POLICY "Anyone signed in reads gigs"
  ON public.gigs FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Poster inserts own gig"
  ON public.gigs FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = poster_id);

CREATE POLICY "Poster updates own gig or worker decrements slots"
  ON public.gigs FOR UPDATE TO authenticated
  USING (
    auth.uid() = poster_id
    OR (status = 'open' AND slots_left > 0)
  )
  WITH CHECK (
    auth.uid() = poster_id
    OR status IN ('open','filled')
  );

CREATE POLICY "Poster deletes own gig"
  ON public.gigs FOR DELETE TO authenticated
  USING (auth.uid() = poster_id);

-- 4) Acceptances policies
DROP POLICY IF EXISTS "acceptances insert all" ON public.acceptances;
DROP POLICY IF EXISTS "acceptances read all" ON public.acceptances;

CREATE POLICY "Worker inserts own acceptance"
  ON public.acceptances FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = worker_id);

CREATE POLICY "Worker or gig poster reads acceptance"
  ON public.acceptances FOR SELECT TO authenticated
  USING (
    auth.uid() = worker_id
    OR EXISTS (SELECT 1 FROM public.gigs g WHERE g.id = gig_id AND g.poster_id = auth.uid())
  );
