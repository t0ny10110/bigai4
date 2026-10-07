-- Track when a worker actually finished an accepted gig.
ALTER TABLE public.acceptances ADD COLUMN completed_at timestamp with time zone;

-- Immutable identity guard: a worker may only stamp completion, never re-point an acceptance.
CREATE OR REPLACE FUNCTION public.guard_acceptance_columns()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.id IS DISTINCT FROM OLD.id
     OR NEW.gig_id IS DISTINCT FROM OLD.gig_id
     OR NEW.worker_id IS DISTINCT FROM OLD.worker_id
     OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Acceptance identity columns are immutable';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER acceptances_guard_columns
BEFORE UPDATE ON public.acceptances
FOR EACH ROW EXECUTE FUNCTION public.guard_acceptance_columns();

-- Worker may mark their own acceptance done (or undo it).
CREATE POLICY "Worker marks own acceptance done"
ON public.acceptances FOR UPDATE
TO authenticated
USING (auth.uid() = worker_id)
WITH CHECK (auth.uid() = worker_id);

-- Editable incentive ladder: 5/10/20/40/80 gigs.
CREATE TABLE public.bonus_tiers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gigs_needed integer NOT NULL,
  bonus_amount numeric NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT SELECT ON public.bonus_tiers TO authenticated;
GRANT ALL ON public.bonus_tiers TO service_role;

ALTER TABLE public.bonus_tiers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Signed-in users read bonus tiers"
ON public.bonus_tiers FOR SELECT
TO authenticated
USING (true);