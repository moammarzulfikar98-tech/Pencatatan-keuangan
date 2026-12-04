-- Migration: Create public.accounts for Arta V2 Dynamic Accounts & Wallets
-- Status: READY FOR REVIEW (Do NOT execute automatically on production without user approval)

CREATE TABLE IF NOT EXISTS public.accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    account_type TEXT NOT NULL DEFAULT 'bank',
    custom_type_label TEXT,
    institution_name TEXT,
    initial_balance NUMERIC NOT NULL DEFAULT 0,
    initial_balance_date DATE NOT NULL DEFAULT CURRENT_DATE,
    currency TEXT NOT NULL DEFAULT 'IDR',
    icon TEXT NOT NULL DEFAULT 'landmark',
    color TEXT NOT NULL DEFAULT '#0F766E',
    notes TEXT,
    include_in_net_worth BOOLEAN NOT NULL DEFAULT true,
    is_liability BOOLEAN NOT NULL DEFAULT false,
    is_archived BOOLEAN NOT NULL DEFAULT false,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT accounts_user_name_unique UNIQUE(user_id, name)
);

CREATE INDEX IF NOT EXISTS idx_accounts_user_id ON public.accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_accounts_sort_order ON public.accounts(user_id, sort_order);

ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage their own accounts" ON public.accounts;
CREATE POLICY "Users can manage their own accounts"
    ON public.accounts
    FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Atomic rename function preserving historical transactions & goals integrity
CREATE OR REPLACE FUNCTION public.rename_user_account(
    p_account_id UUID,
    p_new_name TEXT
)
RETURNS public.accounts
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = pg_catalog, public
AS $$
DECLARE
    v_uid UUID := auth.uid();
    v_old_name TEXT;
    v_trimmed TEXT := NULLIF(TRIM(p_new_name), '');
    v_updated public.accounts;
BEGIN
    IF v_uid IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;
    IF v_trimmed IS NULL THEN
        RAISE EXCEPTION 'Account name cannot be empty';
    END IF;

    SELECT name INTO v_old_name
    FROM public.accounts
    WHERE id = p_account_id AND user_id = v_uid
    FOR UPDATE;

    IF v_old_name IS NULL THEN
        RAISE EXCEPTION 'Account not found';
    END IF;

    UPDATE public.accounts
    SET name = v_trimmed, updated_at = now()
    WHERE id = p_account_id AND user_id = v_uid
    RETURNING * INTO v_updated;

    IF v_old_name <> v_trimmed THEN
        UPDATE public.transactions
        SET account = v_trimmed
        WHERE user_id = v_uid AND account = v_old_name;

        UPDATE public.goals
        SET account = v_trimmed
        WHERE user_id = v_uid AND account = v_old_name;
    END IF;

    RETURN v_updated;
END;
$$;

REVOKE ALL ON FUNCTION public.rename_user_account(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.rename_user_account(UUID, TEXT) TO authenticated;
