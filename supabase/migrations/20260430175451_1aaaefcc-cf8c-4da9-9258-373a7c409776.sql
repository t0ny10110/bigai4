-- Role enum
CREATE TYPE public.user_role AS ENUM ('worker', 'poster', 'both');
CREATE TYPE public.gig_category AS ENUM ('catering', 'labor', 'delivery', 'other');
CREATE TYPE public.gig_status AS ENUM ('open', 'filled');

-- Profiles (mock-OTP: keyed by phone, no auth.users link)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  role public.user_role NOT NULL DEFAULT 'both',
  photo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Gigs
CREATE TABLE public.gigs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  poster_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category public.gig_category NOT NULL DEFAULT 'other',
  pay NUMERIC(10,2) NOT NULL CHECK (pay >= 0),
  workers_needed INT NOT NULL CHECK (workers_needed > 0),
  slots_left INT NOT NULL CHECK (slots_left >= 0),
  location_name TEXT NOT NULL,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  start_time TIMESTAMPTZ NOT NULL,
  status public.gig_status NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX gigs_status_created_idx ON public.gigs (status, created_at DESC);

-- Acceptances
CREATE TABLE public.acceptances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gig_id UUID NOT NULL REFERENCES public.gigs(id) ON DELETE CASCADE,
  worker_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (gig_id, worker_id)
);

CREATE INDEX acceptances_worker_idx ON public.acceptances (worker_id, created_at DESC);

-- RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gigs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.acceptances ENABLE ROW LEVEL SECURITY;

-- Prototype policies (mock OTP, no Supabase auth user). Public read/insert.
CREATE POLICY "profiles read all" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "profiles insert all" ON public.profiles FOR INSERT WITH CHECK (true);
CREATE POLICY "profiles update all" ON public.profiles FOR UPDATE USING (true);

CREATE POLICY "gigs read all" ON public.gigs FOR SELECT USING (true);
CREATE POLICY "gigs insert all" ON public.gigs FOR INSERT WITH CHECK (true);
CREATE POLICY "gigs update all" ON public.gigs FOR UPDATE USING (true);
CREATE POLICY "gigs delete all" ON public.gigs FOR DELETE USING (true);

CREATE POLICY "acceptances read all" ON public.acceptances FOR SELECT USING (true);
CREATE POLICY "acceptances insert all" ON public.acceptances FOR INSERT WITH CHECK (true);

-- Atomic accept function: prevents overbooking
CREATE OR REPLACE FUNCTION public.accept_gig(_gig_id UUID, _worker_id UUID)
RETURNS TABLE (success BOOLEAN, message TEXT, slots_left INT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _new_slots INT;
  _already_accepted BOOLEAN;
BEGIN
  -- Already accepted?
  SELECT EXISTS(
    SELECT 1 FROM public.acceptances WHERE gig_id = _gig_id AND worker_id = _worker_id
  ) INTO _already_accepted;
  IF _already_accepted THEN
    RETURN QUERY SELECT false, 'You already accepted this gig'::TEXT, NULL::INT;
    RETURN;
  END IF;

  -- Atomic decrement only if slots available and still open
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
$$;