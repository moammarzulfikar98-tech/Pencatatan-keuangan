import type { Account, AccountType } from '@/types/database';
import type { CreateAccountInput, UpdateAccountInput } from '@/types/schemas';
import { supabase } from './supabase';

export type AccountPersistenceMode = 'supabase' | 'local_fallback';

const KNOWN_LEGACY_METADATA: Record<
  string,
  Partial<Omit<Account, 'id' | 'user_id' | 'name'>>
> = {
  bca: {
    account_type: 'bank',
    institution_name: 'Bank Central Asia',
    icon: 'landmark',
    color: '#1E4E8C',
    notes: 'Rekening operasional harian',
  },
  seabank: {
    account_type: 'savings',
    institution_name: 'SeaBank Indonesia',
    icon: 'sparkles',
    color: '#EA580C',
    notes: 'Tabungan bunga harian',
  },
  bibit: {
    account_type: 'investment',
    institution_name: 'Bibit Reksadana & SBN',
    icon: 'trending-up',
    color: '#15803D',
    notes: 'Portofolio Reksadana & SBN',
  },
  'e-wallet': {
    account_type: 'ewallet',
    institution_name: 'E-Wallet',
    icon: 'qr-code',
    color: '#7C3AED',
    notes: 'Saldo e-wallet & QRIS',
  },
  tunai: {
    account_type: 'cash',
    institution_name: 'Dompet Fisik',
    icon: 'banknote',
    color: '#B87333',
    notes: 'Dompet fisik & kas tunai',
  },
};

let lastPersistenceMode: AccountPersistenceMode = 'local_fallback';

function getStorageKey(userId: string) {
  return `arta_v2_accounts_${userId}`;
}

function getLocalAccounts(userId: string): Account[] {
  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalAccounts(userId: string, accounts: Account[]) {
  try {
    localStorage.setItem(getStorageKey(userId), JSON.stringify(accounts));
  } catch {
    // ignore storage quota errors
  }
}

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === 'PGRST205' ||
    error.code === '42P01' ||
    Boolean(error.message?.includes('Could not find the table'))
  );
}

async function discoverLegacyAccountNames(userId: string): Promise<string[]> {
  try {
    const [txRes, goalRes] = await Promise.all([
      supabase.from('transactions').select('account').eq('user_id', userId),
      supabase.from('goals').select('account').eq('user_id', userId),
    ]);
    const names = new Set<string>();
    (txRes.data ?? []).forEach((r: { account?: string | null }) => {
      if (r.account?.trim()) names.add(r.account.trim());
    });
    (goalRes.data ?? []).forEach((r: { account?: string | null }) => {
      if (r.account?.trim()) names.add(r.account.trim());
    });
    return [...names];
  } catch {
    return [];
  }
}

function makeAccountPayloadFromName(
  userId: string,
  name: string,
  sortOrder: number
): Omit<Account, 'id' | 'created_at' | 'updated_at'> {
  const meta = KNOWN_LEGACY_METADATA[name.trim().toLowerCase()];
  return {
    user_id: userId,
    name: name.trim(),
    account_type: (meta?.account_type as AccountType) ?? 'other',
    custom_type_label: null,
    institution_name: meta?.institution_name ?? name.trim(),
    initial_balance: 0,
    initial_balance_date: '2026-01-01',
    currency: 'IDR',
    icon: meta?.icon ?? 'wallet',
    color: meta?.color ?? '#52525B',
    notes: meta?.notes ?? 'Rekening terdeteksi dari riwayat transaksi',
    include_in_net_worth: true,
    is_liability: false,
    is_archived: false,
    sort_order: sortOrder,
  };
}

export const accountRepository = {
  getPersistenceMode(): AccountPersistenceMode {
    return lastPersistenceMode;
  },

  async getAccounts(userId: string): Promise<Account[]> {
    // 1. Query authoritative Supabase public.accounts table
    const { data, error } = await supabase
      .from('accounts')
      .select('*')
      .eq('user_id', userId)
      .order('sort_order', { ascending: true });

    if (!error && Array.isArray(data)) {
      lastPersistenceMode = 'supabase';
      let cloudAccounts = data as Account[];
      const existingLower = new Set(cloudAccounts.map((a) => a.name.trim().toLowerCase()));

      // Reconcile any legacy account names from transactions/goals & custom localStorage accounts
      const discovered = await discoverLegacyAccountNames(userId);
      const localCached = getLocalAccounts(userId);
      const toInsert: Array<Omit<Account, 'id' | 'created_at' | 'updated_at'>> = [];
      let nextOrder = cloudAccounts.length + 1;

      for (const localAcc of localCached) {
        const key = localAcc.name.trim().toLowerCase();
        if (!key || existingLower.has(key)) continue;
        const isSyntheticSeed = localAcc.id.startsWith('acc_seed_');
        const hasHistoryOrCustomBalance =
          Number(localAcc.initial_balance) !== 0 ||
          discovered.some((d) => d.trim().toLowerCase() === key);

        if (!isSyntheticSeed || hasHistoryOrCustomBalance) {
          existingLower.add(key);
          toInsert.push({
            user_id: userId,
            name: localAcc.name.trim(),
            account_type: localAcc.account_type,
            custom_type_label: localAcc.custom_type_label ?? null,
            institution_name: localAcc.institution_name ?? null,
            initial_balance: Number(localAcc.initial_balance) || 0,
            initial_balance_date: localAcc.initial_balance_date || '2026-01-01',
            currency: localAcc.currency || 'IDR',
            icon: localAcc.icon || 'landmark',
            color: localAcc.color || '#141414',
            notes: localAcc.notes ?? null,
            include_in_net_worth: localAcc.include_in_net_worth ?? true,
            is_liability: localAcc.is_liability ?? false,
            is_archived: localAcc.is_archived ?? false,
            sort_order: nextOrder++,
          });
        }
      }

      for (const legacyName of discovered) {
        const key = legacyName.trim().toLowerCase();
        if (!key || existingLower.has(key)) continue;
        existingLower.add(key);
        toInsert.push(makeAccountPayloadFromName(userId, legacyName, nextOrder++));
      }

      if (toInsert.length > 0) {
        const { data: reconciled, error: recErr } = await supabase
          .from('accounts')
          .upsert(toInsert, { onConflict: 'user_id,name', ignoreDuplicates: true })
          .select();

        if (!recErr) {
          const { data: refreshed } = await supabase
            .from('accounts')
            .select('*')
            .eq('user_id', userId)
            .order('sort_order', { ascending: true });
          if (Array.isArray(refreshed)) {
            cloudAccounts = refreshed as Account[];
          } else if (Array.isArray(reconciled)) {
            cloudAccounts = [...cloudAccounts, ...(reconciled as Account[])];
          }
        }
      }

      saveLocalAccounts(userId, cloudAccounts);
      return cloudAccounts;
    }

    if (!isMissingTableError(error)) {
      const cached = getLocalAccounts(userId);
      if (cached.length > 0) {
        lastPersistenceMode = 'local_fallback';
        return cached;
      }
      throw new Error(`Gagal memuat rekening: ${error?.message ?? 'Unknown error'}`);
    }

    // 2. Fallback mode when public.accounts table does not exist
    lastPersistenceMode = 'local_fallback';
    const cached = getLocalAccounts(userId);
    const discovered = await discoverLegacyAccountNames(userId);
    const existingNames = new Set(cached.map((a) => a.name.toLowerCase()));
    let nextOrder = cached.length + 1;
    let changed = false;

    for (const name of discovered) {
      if (!existingNames.has(name.toLowerCase())) {
        existingNames.add(name.toLowerCase());
        cached.push({
          ...makeAccountPayloadFromName(userId, name, nextOrder++),
          id: `acc_legacy_${Date.now()}_${nextOrder}`,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
        changed = true;
      }
    }
    if (changed) saveLocalAccounts(userId, cached);
    return cached;
  },

  async createAccount(userId: string, input: CreateAccountInput): Promise<Account> {
    const trimmedName = input.name.trim();
    const payload = {
      user_id: userId,
      name: trimmedName,
      account_type: input.account_type as AccountType,
      custom_type_label: input.custom_type_label ?? null,
      institution_name: input.institution_name ?? null,
      initial_balance: Number(input.initial_balance) || 0,
      initial_balance_date: input.initial_balance_date,
      currency: input.currency || 'IDR',
      icon: input.icon || 'landmark',
      color: input.color || '#141414',
      notes: input.notes ?? null,
      include_in_net_worth: input.include_in_net_worth ?? true,
      is_liability: input.is_liability ?? false,
      is_archived: false,
      sort_order: getLocalAccounts(userId).length + 1,
    };

    const { data, error } = await supabase
      .from('accounts')
      .insert([payload])
      .select()
      .single();

    if (!error && data) {
      lastPersistenceMode = 'supabase';
      const created = data as Account;
      const current = getLocalAccounts(userId).filter((a) => a.id !== created.id);
      saveLocalAccounts(userId, [...current, created]);
      return created;
    }

    if (!isMissingTableError(error)) {
      if (error?.code === '23505') {
        throw new Error(`Rekening "${trimmedName}" sudah ada`);
      }
      throw new Error(`Gagal membuat rekening: ${error?.message ?? 'Unknown error'}`);
    }

    lastPersistenceMode = 'local_fallback';
    const current = getLocalAccounts(userId);
    if (current.some((a) => a.name.toLowerCase() === trimmedName.toLowerCase())) {
      throw new Error(`Rekening "${trimmedName}" sudah ada`);
    }
    const localAcc: Account = {
      ...payload,
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `acc_${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    saveLocalAccounts(userId, [...current, localAcc]);
    return localAcc;
  },

  async updateAccount(userId: string, id: string, input: UpdateAccountInput): Promise<Account> {
    const current = getLocalAccounts(userId);
    const existing = current.find((a) => a.id === id);
    const oldName = existing?.name;
    const newName = input.name?.trim();
    const isRename = Boolean(newName && oldName && newName !== oldName);

    if (isRename && newName) {
      const { error: rpcErr } = await supabase.rpc('rename_user_account', {
        p_account_id: id,
        p_new_name: newName,
      });

      if (rpcErr && !isMissingTableError(rpcErr)) {
        if (rpcErr.code === '23505') {
          throw new Error(`Nama rekening "${newName}" sudah digunakan`);
        }
      }
    }

    const updateFields: Record<string, unknown> = {
      ...input,
      ...(newName ? { name: newName } : {}),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('accounts')
      .update(updateFields)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (!error && data) {
      lastPersistenceMode = 'supabase';
      const updated = data as Account;
      const nextList = current.some((a) => a.id === id)
        ? current.map((a) => (a.id === id ? updated : a))
        : [...current, updated];
      saveLocalAccounts(userId, nextList);
      return updated;
    }

    if (!isMissingTableError(error)) {
      if (error?.code === '23505') {
        throw new Error(`Nama rekening "${newName}" sudah digunakan`);
      }
      throw new Error(`Gagal memperbarui rekening: ${error?.message ?? 'Unknown error'}`);
    }

    lastPersistenceMode = 'local_fallback';
    if (!existing) {
      throw new Error('Rekening tidak ditemukan');
    }
    if (newName && oldName && newName.toLowerCase() !== oldName.toLowerCase()) {
      const duplicate = current.some(
        (a) => a.id !== id && a.name.toLowerCase() === newName.toLowerCase()
      );
      if (duplicate) {
        throw new Error(`Nama rekening "${newName}" sudah digunakan`);
      }
    }

    const updatedAccount: Account = {
      ...existing,
      ...input,
      ...(newName ? { name: newName } : {}),
      updated_at: new Date().toISOString(),
    };

    if (isRename && oldName && newName) {
      await Promise.all([
        supabase
          .from('transactions')
          .update({ account: newName })
          .eq('user_id', userId)
          .eq('account', oldName),
        supabase
          .from('goals')
          .update({ account: newName })
          .eq('user_id', userId)
          .eq('account', oldName),
      ]);
    }

    const nextList = current.map((a) => (a.id === id ? updatedAccount : a));
    saveLocalAccounts(userId, nextList);
    return updatedAccount;
  },

  async archiveAccount(userId: string, id: string): Promise<void> {
    await this.updateAccount(userId, id, { is_archived: true });
  },

  async restoreAccount(userId: string, id: string): Promise<void> {
    await this.updateAccount(userId, id, { is_archived: false });
  },

  async deleteAccount(userId: string, id: string): Promise<{ success: boolean; message?: string }> {
    const current = getLocalAccounts(userId);
    const target = current.find((a) => a.id === id);

    if (target) {
      try {
        const [txCheck, goalCheck] = await Promise.all([
          supabase
            .from('transactions')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', userId)
            .eq('account', target.name),
          supabase
            .from('goals')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', userId)
            .eq('account', target.name),
        ]);

        if ((txCheck.count ?? 0) > 0 || (goalCheck.count ?? 0) > 0) {
          return {
            success: false,
            message: `Rekening "${target.name}" memiliki riwayat transaksi atau goal. Gunakan Arsipkan agar riwayat tetap aman.`,
          };
        }
      } catch {
        // proceed carefully if check unavailable
      }
    }

    try {
      await supabase.from('accounts').delete().eq('id', id).eq('user_id', userId);
    } catch {
      // ignore
    }

    const filtered = current.filter((a) => a.id !== id);
    saveLocalAccounts(userId, filtered);
    return { success: true };
  },

  async reorderAccounts(userId: string, orderedIds: string[]): Promise<void> {
    const current = getLocalAccounts(userId);
    const reordered = orderedIds
      .map((id, index) => {
        const item = current.find((a) => a.id === id);
        return item ? { ...item, sort_order: index + 1 } : null;
      })
      .filter((a): a is Account => a !== null);

    saveLocalAccounts(userId, reordered);

    try {
      for (const item of reordered) {
        await supabase
          .from('accounts')
          .update({ sort_order: item.sort_order })
          .eq('id', item.id)
          .eq('user_id', userId);
      }
    } catch {
      // ignore
    }
  },
};
