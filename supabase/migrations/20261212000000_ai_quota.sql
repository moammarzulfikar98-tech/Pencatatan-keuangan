-- Arta AI durable quota. Additive only. Asia/Jakarta reset boundary.
-- Apply in isolated/staging PostgreSQL first. Migration fails on object collision.

DO $collision$
BEGIN
  IF to_regclass('public.ai_quota_daily') IS NOT NULL
    OR to_regclass('public.ai_quota_global_daily') IS NOT NULL
    OR to_regclass('public.ai_quota_user_rpm') IS NOT NULL
    OR to_regclass('public.ai_quota_global_rpm') IS NOT NULL
  THEN RAISE EXCEPTION 'AI quota table collision; inspect existing objects'; END IF;
  IF to_regprocedure('public.consume_ai_quota(integer,integer)') IS NOT NULL THEN
    RAISE EXCEPTION 'AI quota function collision; inspect existing routine';
  END IF;
END
$collision$;

create table public.ai_quota_daily (
  user_id uuid not null references auth.users (id) on delete cascade,
  quota_date date not null,
  request_count integer not null default 0 check (request_count >= 0),
  input_tokens integer not null default 0 check (input_tokens >= 0),
  output_tokens integer not null default 0 check (output_tokens >= 0),
  primary key (user_id, quota_date)
);

create table public.ai_quota_global_daily (
  quota_date date primary key,
  request_count integer not null default 0 check (request_count >= 0),
  input_tokens integer not null default 0 check (input_tokens >= 0),
  output_tokens integer not null default 0 check (output_tokens >= 0)
);

create table public.ai_quota_user_rpm (
  user_id uuid not null references auth.users (id) on delete cascade,
  minute_bucket timestamptz not null,
  request_count integer not null default 0 check (request_count >= 0 and request_count <= 10),
  input_tokens integer not null default 0 check (input_tokens >= 0),
  output_tokens integer not null default 0 check (output_tokens >= 0),
  primary key (user_id, minute_bucket)
);

create table public.ai_quota_global_rpm (
  minute_bucket timestamptz primary key,
  request_count integer not null default 0 check (request_count >= 0),
  input_tokens integer not null default 0 check (input_tokens >= 0),
  output_tokens integer not null default 0 check (output_tokens >= 0)
);

alter table public.ai_quota_daily enable row level security;
alter table public.ai_quota_global_daily enable row level security;
alter table public.ai_quota_user_rpm enable row level security;
alter table public.ai_quota_global_rpm enable row level security;

-- Owners may inspect their own daily usage. No client write policies exist.
-- Policy creation intentionally fails if a conflicting policy already exists.
create policy "AI quota owner read"
  on public.ai_quota_daily for select to authenticated
  using ((select auth.uid()) = user_id);

-- Global counters and RPM counters have no client-visible policies.

revoke all on table public.ai_quota_daily from public, anon, authenticated;
revoke all on table public.ai_quota_global_daily from public, anon, authenticated;
revoke all on table public.ai_quota_user_rpm from public, anon, authenticated;
revoke all on table public.ai_quota_global_rpm from public, anon, authenticated;
grant select on table public.ai_quota_daily to authenticated;

create function public.consume_ai_quota(p_input_tokens integer, p_output_tokens integer)
returns table (
  allowed boolean,
  reason text,
  user_daily_remaining integer,
  global_daily_remaining integer,
  retry_after_seconds integer
)
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  caller_id uuid := (select auth.uid());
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
begin
  if caller_id is null then
    raise exception using errcode = '28000', message = 'authenticated user required';
  end if;
  if p_input_tokens is null or p_output_tokens is null or p_input_tokens < 0 or p_output_tokens < 0 or p_input_tokens > max_input_tokens or p_output_tokens > max_output_tokens then
    raise exception using errcode = '22023', message = 'invalid AI token reservation';
  end if;

  -- Serialize all checks and increments for this request's four counters.
  perform pg_advisory_xact_lock(hashtextextended('ai-quota:user-day:' || caller_id || ':' || quota_day, 0));
  perform pg_advisory_xact_lock(hashtextextended('ai-quota:global-day:' || quota_day, 0));
  perform pg_advisory_xact_lock(hashtextextended('ai-quota:user-minute:' || caller_id || ':' || minute_start, 0));
  perform pg_advisory_xact_lock(hashtextextended('ai-quota:global-minute:' || minute_start, 0));

  select request_count into user_daily_count
    from public.ai_quota_daily where user_id = caller_id and quota_date = quota_day;
  select request_count, input_tokens, output_tokens into global_daily_count, global_daily_input_tokens, global_daily_output_tokens
    from public.ai_quota_global_daily where quota_date = quota_day;
  select request_count into user_rpm_count
    from public.ai_quota_user_rpm where user_id = caller_id and minute_bucket = minute_start;
  select request_count, input_tokens, output_tokens into global_rpm_count, global_rpm_input_tokens, global_rpm_output_tokens
    from public.ai_quota_global_rpm where minute_bucket = minute_start;

  user_daily_count := coalesce(user_daily_count, 0);
  global_daily_count := coalesce(global_daily_count, 0);
  user_rpm_count := coalesce(user_rpm_count, 0);
  global_rpm_count := coalesce(global_rpm_count, 0);
  global_daily_input_tokens := coalesce(global_daily_input_tokens, 0);
  global_daily_output_tokens := coalesce(global_daily_output_tokens, 0);
  global_rpm_input_tokens := coalesce(global_rpm_input_tokens, 0);
  global_rpm_output_tokens := coalesce(global_rpm_output_tokens, 0);

  if user_daily_count >= user_daily_limit then
    return query select false, 'user_daily_limit'::text, 0, greatest(global_daily_limit - global_daily_count, 0), null::integer;
    return;
  end if;
  if global_daily_count >= global_daily_limit then
    return query select false, 'global_daily_limit'::text, user_daily_limit - user_daily_count, 0, null::integer;
    return;
  end if;
  if user_rpm_count >= user_rpm_limit then
    return query select false, 'user_rpm_limit'::text, user_daily_limit - user_daily_count, global_daily_limit - global_daily_count, 60 - extract(second from statement_timestamp())::integer;
    return;
  end if;
  if global_rpm_count >= global_rpm_limit then
    return query select false, 'global_rpm_limit'::text, user_daily_limit - user_daily_count, global_daily_limit - global_daily_count, 60 - extract(second from statement_timestamp())::integer;
    return;
  end if;
  if global_rpm_input_tokens + global_rpm_output_tokens + requested_tokens > global_tpm_limit then
    return query select false, 'global_tpm_limit'::text, user_daily_limit - user_daily_count, global_daily_limit - global_daily_count, 60 - extract(second from statement_timestamp())::integer;
    return;
  end if;
  if global_daily_input_tokens + global_daily_output_tokens + requested_tokens > global_tpd_limit then
    return query select false, 'global_tpd_limit'::text, user_daily_limit - user_daily_count, global_daily_limit - global_daily_count, null::integer;
    return;
  end if;

  insert into public.ai_quota_daily(user_id, quota_date, request_count, input_tokens, output_tokens)
    values (caller_id, quota_day, 1, p_input_tokens, p_output_tokens)
    on conflict (user_id, quota_date) do update set request_count = public.ai_quota_daily.request_count + 1, input_tokens = public.ai_quota_daily.input_tokens + p_input_tokens, output_tokens = public.ai_quota_daily.output_tokens + p_output_tokens;
  insert into public.ai_quota_global_daily(quota_date, request_count, input_tokens, output_tokens)
    values (quota_day, 1, p_input_tokens, p_output_tokens)
    on conflict (quota_date) do update set request_count = public.ai_quota_global_daily.request_count + 1, input_tokens = public.ai_quota_global_daily.input_tokens + p_input_tokens, output_tokens = public.ai_quota_global_daily.output_tokens + p_output_tokens;
  insert into public.ai_quota_user_rpm(user_id, minute_bucket, request_count, input_tokens, output_tokens)
    values (caller_id, minute_start, 1, p_input_tokens, p_output_tokens)
    on conflict (user_id, minute_bucket) do update set request_count = public.ai_quota_user_rpm.request_count + 1, input_tokens = public.ai_quota_user_rpm.input_tokens + p_input_tokens, output_tokens = public.ai_quota_user_rpm.output_tokens + p_output_tokens;
  insert into public.ai_quota_global_rpm(minute_bucket, request_count, input_tokens, output_tokens)
    values (minute_start, 1, p_input_tokens, p_output_tokens)
    on conflict (minute_bucket) do update set request_count = public.ai_quota_global_rpm.request_count + 1, input_tokens = public.ai_quota_global_rpm.input_tokens + p_input_tokens, output_tokens = public.ai_quota_global_rpm.output_tokens + p_output_tokens;

  return query select true, 'allowed'::text, user_daily_limit - user_daily_count - 1, global_daily_limit - global_daily_count - 1, null::integer;
end;
$function$;

revoke all on function public.consume_ai_quota(integer, integer) from public, anon, authenticated;
grant execute on function public.consume_ai_quota(integer, integer) to authenticated;

comment on function public.consume_ai_quota(integer, integer) is
  'Atomically consumes one AI request using auth.uid(), database time, trusted limits; raises on unauthenticated or storage failure.';
