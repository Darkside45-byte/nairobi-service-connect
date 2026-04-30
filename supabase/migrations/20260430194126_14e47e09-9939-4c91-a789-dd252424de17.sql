-- Auto-assign provider on booking insert
CREATE OR REPLACE FUNCTION public.auto_assign_provider()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  chosen_provider_id uuid;
BEGIN
  IF NEW.provider_id IS NOT NULL THEN
    RETURN NEW;
  END IF;

  SELECT p.id INTO chosen_provider_id
  FROM public.providers p
  WHERE p.service_category_id = NEW.service_category_id
    AND p.verification_status = 'approved'
    AND p.is_available = true
  ORDER BY COALESCE(p.total_jobs, 0) ASC, p.created_at ASC
  LIMIT 1;

  IF chosen_provider_id IS NOT NULL THEN
    NEW.provider_id := chosen_provider_id;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS auto_assign_provider_trigger ON public.bookings;
CREATE TRIGGER auto_assign_provider_trigger
BEFORE INSERT ON public.bookings
FOR EACH ROW
EXECUTE FUNCTION public.auto_assign_provider();

-- Admin manual assignment RPC
CREATE OR REPLACE FUNCTION public.admin_assign_provider(_booking_id uuid, _provider_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Only admins can assign providers';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.providers
    WHERE id = _provider_id AND verification_status = 'approved'
  ) THEN
    RAISE EXCEPTION 'Provider must be approved before assignment';
  END IF;

  UPDATE public.bookings
  SET provider_id = _provider_id, updated_at = now()
  WHERE id = _booking_id;
END;
$$;

-- Backfill: assign providers to existing unassigned bookings
UPDATE public.bookings b
SET provider_id = sub.provider_id
FROM (
  SELECT DISTINCT ON (b2.id) b2.id AS booking_id, p.id AS provider_id
  FROM public.bookings b2
  JOIN public.providers p
    ON p.service_category_id = b2.service_category_id
   AND p.verification_status = 'approved'
   AND p.is_available = true
  WHERE b2.provider_id IS NULL
  ORDER BY b2.id, COALESCE(p.total_jobs, 0) ASC, p.created_at ASC
) sub
WHERE b.id = sub.booking_id;