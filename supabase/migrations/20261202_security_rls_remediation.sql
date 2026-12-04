-- Security Remediation Migration (REVIEW-ONLY — DO NOT EXECUTE WITHOUT EXPLICIT APPROVAL)
-- Purpose: Remove overly permissive {public}/{anon} RLS policies on public.transactions and public.budgets
-- while preserving authenticated per-user ownership policies (auth.uid() = user_id) and service_role bot access.

-- 1. Remediate public.transactions (CRITICAL: currently exposes all rows to anon & allows public write/delete)
DROP POLICY IF EXISTS "Allow public select" ON public.transactions;
DROP POLICY IF EXISTS "Allow public insert" ON public.transactions;
DROP POLICY IF EXISTS "Allow public update" ON public.transactions;
DROP POLICY IF EXISTS "Allow public delete" ON public.transactions;

-- Ensure strict owner-only policy exists with (select auth.uid()) optimization
DROP POLICY IF EXISTS "Users manage own transactions" ON public.transactions;
CREATE POLICY "Users manage own transactions"
    ON public.transactions
    FOR ALL
    TO authenticated
    USING ((select auth.uid()) = user_id)
    WITH CHECK ((select auth.uid()) = user_id);

-- 2. Remediate public.budgets (CRITICAL: currently allows anon/public read, insert, update, delete)
DROP POLICY IF EXISTS "Allow public select budgets" ON public.budgets;
DROP POLICY IF EXISTS "Anyone can read budgets" ON public.budgets;
DROP POLICY IF EXISTS "Anyone can insert budgets" ON public.budgets;
DROP POLICY IF EXISTS "Anyone can update budgets" ON public.budgets;
DROP POLICY IF EXISTS "Anyone can delete budgets" ON public.budgets;

DROP POLICY IF EXISTS "Users manage own budgets" ON public.budgets;
CREATE POLICY "Users manage own budgets"
    ON public.budgets
    FOR ALL
    TO authenticated
    USING ((select auth.uid()) = user_id)
    WITH CHECK ((select auth.uid()) = user_id);

-- 3. Optional owner read policy on public.bot_users (service_role bypasses RLS for WhatsApp bot)
-- Left commented unless frontend needs to display linked WhatsApp number:
-- CREATE POLICY "Users view own bot link"
--     ON public.bot_users
--     FOR SELECT
--     TO authenticated
--     USING ((select auth.uid()) = user_id);
