CREATE OR REPLACE FUNCTION public.validate_withdrawal()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  normalized_phone TEXT;
  total_earnings INTEGER;
  total_withdrawn INTEGER;
  available_balance INTEGER;
BEGIN
  -- Validate amount
  IF NEW.amount IS NULL OR NEW.amount < 100 THEN
    RAISE EXCEPTION 'Withdrawal amount must be at least KSh 100';
  END IF;

  -- Normalize and validate Safaricom phone number
  normalized_phone := regexp_replace(NEW.phone_number, '\s|-', '', 'g');

  IF normalized_phone ~ '^0[71]\d{8}$' THEN
    normalized_phone := '254' || substring(normalized_phone from 2);
  ELSIF normalized_phone ~ '^\+254[71]\d{8}$' THEN
    normalized_phone := substring(normalized_phone from 2);
  ELSIF normalized_phone ~ '^254[71]\d{8}$' THEN
    -- already correct
    normalized_phone := normalized_phone;
  ELSE
    RAISE EXCEPTION 'Invalid Safaricom phone number. Use format 07XXXXXXXX or 01XXXXXXXX';
  END IF;

  NEW.phone_number := normalized_phone;

  -- Only run balance check on INSERT (status updates by admin shouldn't fail this)
  IF TG_OP = 'INSERT' THEN
    SELECT COALESCE(SUM(total_amount), 0) INTO total_earnings
    FROM public.bookings
    WHERE provider_id = NEW.provider_id AND status = 'completed';

    SELECT COALESCE(SUM(amount), 0) INTO total_withdrawn
    FROM public.withdrawals
    WHERE provider_id = NEW.provider_id
      AND status IN ('pending', 'processing', 'completed');

    available_balance := total_earnings - total_withdrawn;

    IF NEW.amount > available_balance THEN
      RAISE EXCEPTION 'Insufficient balance. Available: KSh %', available_balance;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS validate_withdrawal_trigger ON public.withdrawals;

CREATE TRIGGER validate_withdrawal_trigger
  BEFORE INSERT OR UPDATE OF amount, phone_number ON public.withdrawals
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_withdrawal();