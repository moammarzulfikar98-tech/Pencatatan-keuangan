import type { GiftItem } from '@/types/database';
import type { CreateGiftInput } from '@/types/schemas';
import { supabase } from './supabase';

export const giftRepository = {
  async getGifts(userId: string): Promise<GiftItem[]> {
    const { data, error } = await supabase
      .from('gift_tracker')
      .select('*')
      .eq('user_id', userId)
      .order('event_date', { ascending: true });

    if (error) {
      throw new Error(`Gagal memuat rencana hadiah: ${error.message}`);
    }
    return (data ?? []) as GiftItem[];
  },

  async createGift(userId: string, input: CreateGiftInput): Promise<GiftItem> {
    const { data, error } = await supabase
      .from('gift_tracker')
      .insert([
        {
          user_id: userId,
          gift_name: input.gift_name,
          amount: Number(input.amount),
          category: input.category,
          event_date: input.event_date,
          status: input.status,
          note: input.note ?? '',
        },
      ])
      .select()
      .single();

    if (error || !data) {
      throw new Error(`Gagal menambahkan rencana hadiah: ${error?.message}`);
    }
    return data as GiftItem;
  },

  async toggleGiftStatus(
    userId: string,
    id: string,
    nextStatus: 'Belum Dibeli' | 'Sudah Dibeli'
  ): Promise<GiftItem> {
    const { data, error } = await supabase
      .from('gift_tracker')
      .update({ status: nextStatus })
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error || !data) {
      throw new Error(`Gagal memperbarui status hadiah: ${error?.message}`);
    }
    return data as GiftItem;
  },

  async deleteGift(userId: string, id: string): Promise<void> {
    const { error } = await supabase
      .from('gift_tracker')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);
    if (error) throw new Error(`Gagal menghapus hadiah: ${error.message}`);
  },
};
