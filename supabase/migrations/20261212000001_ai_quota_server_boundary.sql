-- Arta AI quota server boundary. Additive follow-up; does not replace prior RPC.
-- API verifies the bearer JWT, then calls this routine with the verified user ID.

DO $collision$
BEGIN
  IF to_regprocedure('public.consume_ai_quota(uuid,integer,integer)') IS NOT NULL THEN
    RAISE EXCEPTION 'AI server quota function collision; inspect existing routine';
  END IF;
END
$collision$;

REVOKE EXECUTE ON FUNCTION public.consume_ai_quota(integer, integer) FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.consume_ai_quota(
  p_user_id uuid,
  p_input_tokens integer,
  p_output_tokens integer
)
RETURNS TABLE (
  allowed boolean,
  reason text,
  user_daily_remaining integer,
  global_daily_remaining integer,
  retry_after_seconds integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE
  caller_role text := (SELECT auth.role());
  caller_id uuid := p_user_id;
  jakarta_now timestamp := (statement_timestamp() AT TIME ZONE 'Asia/Jakarta');
  quota_day date := jakarta_now::date;
  minute_start timestamptz := date_trunc('minute', jakarta_now) AT TIME ZONE 'Asia/Jakarta';
  user_daily_count integer;
  global_daily_count integer;
  user_rpm_count integer;
  global_rpm_count integer;
  global_daily_input_tokens bigint;
  global_daily_output_tokens bigint;
  global_rpm_input_tokens bigint;
  global_rpm_output_tokens bigint;
  user_daily_limit constant integer := 10;
  global_daily_limit constant integer := 100;
  user_rpm_limit constant integer := 10;
  global_rpm_limit constant integer := 10;
  max_input_tokens constant integer := 4000;
  max_output_tokens constant integer := 512;
  global_tpm_limit constant integer := 7000;
  global_tpd_limit constant integer := 180000;
  requested_tokens bigint := p_input_tokens + p_output_tokens;
BEGIN
  IF caller_role IS DISTINCT FROM 'service_role' THEN
    RAISE EXCEPTION USING errcode = '42501', message = 'server quota boundary required';
  END IF;
  IF caller_id IS NULL THEN
    RAISE EXCEPTION USING errcode = '22023', message = 'verified user required';
  END IF;
  IF p_input_tokens IS NULL OR p_output_tokens IS NULL OR p_input_tokens < 0 OR p_output_tokens < 0 OR p_input_tokens > max_input_tokens OR p_output_tokens > max_output_tokens THEN
    RAISE EXCEPTION USING errcode = '22023', message = 'invalid AI token reservation';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended('ai-quota:user-day:' || caller_id || ':' || quota_day, 0));
  PERFORM pg_advisory_xact_lock(hashtextextended('ai-quota:global-day:' || quota_day, 0));
  PERFORM pg_advisory_xact_lock(hashtextextended('ai-quota:user-minute:' || caller_id || ':' || minute_start, 0));
  PERFORM pg_advisory_xact_lock(hashtextextended('ai-quota:global-minute:' || minute_start, 0));

  SELECT request_count INTO user_daily_count FROM public.ai_quota_daily WHERE user_id = caller_id AND quota_date = quota_day;
  SELECT request_count, input_tokens, output_tokens INTO global_daily_count, global_daily_input_tokens, global_daily_output_tokens FROM public.ai_quota_global_daily WHERE quota_date = quota_day;
  SELECT request_count INTO user_rpm_count FROM public.ai_quota_user_rpm WHERE user_id = caller_id AND minute_bucket = minute_start;
  SELECT request_count, input_tokens, output_tokens INTO global_rpm_count, global_rpm_input_tokens, global_rpm_output_tokens FROM public.ai_quota_global_rpm WHERE minute_bucket = minute_start;

  user_daily_count := coalesce(user_daily_count, 0);
  global_daily_count := coalesce(global_daily_count, 0);
  user_rpm_count := coalesce(user_rpm_count, 0);
  global_rpm_count := coalesce(global_rpm_count, 0);
  global_daily_input_tokens := coalesce(global_daily_input_tokens, 0);
  global_daily_output_tokens := coalesce(global_daily_output_tokens, 0);
  global_rpm_input_tokens := coalesce(global_rpm_input_tokens, 0);
  global_rpm_output_tokens := coalesce(global_rpm_output_tokens, 0);

  IF user_daily_count >= user_daily_limit THEN
    RETURN QUERY SELECT false, 'user_daily_limit'::text, 0, greatest(global_daily_limit - global_daily_count, 0), null::integer; RETURN;
  END IF;
  IF global_daily_count >= global_daily_limit THEN
    RETURN QUERY SELECT false, 'global_daily_limit'::text, user_daily_limit - user_daily_count, 0, null::integer; RETURN;
  END IF;
  IF user_rpm_count >= user_rpm_limit THEN
    RETURN QUERY SELECT false, 'user_rpm_limit'::text, user_daily_limit - user_daily_count, global_daily_limit - global_daily_count, 60 - extract(second from statement_timestamp())::integer; RETURN;
  END IF;
  IF global_rpm_count >= global_rpm_limit THEN
    RETURN QUERY SELECT false, 'global_rpm_limit'::text, user_daily_limit - user_daily_count, global_daily_limit - global_daily_count, 60 - extract(second from statement_timestamp())::integer; RETURN;
  END IF;
  IF global_rpm_input_tokens + global_rpm_output_tokens + requested_tokens > global_tpm_limit THEN
    RETURN QUERY SELECT false, 'global_tpm_limit'::text, user_daily_limit - user_daily_count, global_daily_limit - global_daily_count, 60 - extract(second from statement_timestamp())::integer; RETURN;
  END IF;
  IF global_daily_input_tokens + global_daily_output_tokens + requested_tokens > global_tpd_limit THEN
    RETURN QUERY SELECT false, 'global_tpd_limit'::text, user_daily_limit - user_daily_count, global_daily_limit - global_daily_count, null::integer; RETURN;
  END IF;

  INSERT INTO public.ai_quota_daily(user_id, quota_date, request_count, input_tokens, output_tokens)
    VALUES (caller_id, quota_day, 1, p_input_tokens, p_output_tokens)
    ON CONFLICT (user_id, quota_date) DO UPDATE SET request_count = public.ai_quota_daily.request_count + 1, input_tokens = public.ai_quota_daily.input_tokens + p_input_tokens, output_tokens = public.ai_quota_daily.output_tokens + p_output_tokens;
  INSERT INTO public.ai_quota_global_daily(quota_date, request_count, input_tokens, output_tokens)
    VALUES (quota_day, 1, p_input_tokens, p_output_tokens)
    ON CONFLICT (quota_date) DO UPDATE SET request_count = public.ai_quota_global_daily.request_count + 1, input_tokens = public.ai_quota_global_daily.input_tokens + p_input_tokens, output_tokens = public.ai_quota_global_daily.output_tokens + p_output_tokens;
  INSERT INTO public.ai_quota_user_rpm(user_id, minute_bucket, request_count, input_tokens, output_tokens)
    VALUES (caller_id, minute_start, 1, p_input_tokens, p_output_tokens)
    ON CONFLICT (user_id, minute_bucket) DO UPDATE SET request_count = public.ai_quota_user_rpm.request_count + 1, input_tokens = public.ai_quota_user_rpm.input_tokens + p_input_tokens, output_tokens = public.ai_quota_user_rpm.output_tokens + p_output_tokens;
  INSERT INTO public.ai_quota_global_rpm(minute_bucket, request_count, input_tokens, output_tokens)
    VALUES (minute_start, 1, p_input_tokens, p_output_tokens)
    ON CONFLICT (minute_bucket) DO UPDATE SET request_count = public.ai_quota_global_rpm.request_count + 1, input_tokens = public.ai_quota_global_rpm.input_tokens + p_input_tokens, output_tokens = public.ai_quota_global_rpm.output_tokens + p_output_tokens;

  RETURN QUERY SELECT true, 'allowed'::text, user_daily_limit - user_daily_count - 1, global_daily_limit - global_daily_count - 1, null::integer;
END;
$function$;

REVOKE ALL ON FUNCTION public.consume_ai_quota(uuid, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_ai_quota(uuid, integer, integer) TO service_role;

COMMENT ON FUNCTION public.consume_ai_quota(uuid, integer, integer) IS
  'Server-only atomic AI quota reservation. API must verify bearer identity before passing p_user_id.';
