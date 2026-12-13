import { describe, expect, it } from 'vitest';
import { buildFinancialContext, canSubmitChat, createAssistantRequestPayload, createChatPayload, quotaFromResponse, quotaIsExhausted, type ChatMessage } from './aiChat';
import { calculateMonthlyCashflow } from '@/services/ledgerEngine';

const context = buildFinancialContext({ period: '2026-12', netWorth: { totalAssets: 10, totalLiabilities: 2, netWorth: 8, totalLiquidBalance: 9 }, cashflow: { period: '2026-12', income: 4, expense: 1, netCashflow: 3, savingsRate: 75 }, balances: {}, budgetStatuses: [] });
const conversation: ChatMessage[] = [{ id: 'u1', role: 'user', content: 'hello' }];

describe('Arta AI request contract', () => {
  it('maps bounded session messages to the backend schema', () => {
    const messages = Array.from({ length: 25 }, (_, index) => ({ id: String(index), role: index % 2 ? 'assistant' : 'user', content: `message ${index}` })) as ChatMessage[];
    expect(createChatPayload(messages, false, context)).toEqual({
      messages: messages.slice(-20).map(({ role, content }) => ({ role, content })),
    });
  });

  it('stringifies approved financial context only', () => {
    expect(createChatPayload(conversation, true, context)).toEqual({
      messages: [{ role: 'user', content: 'hello' }],
      context: JSON.stringify(context),
    });
  });

  it('omits context without consent and excludes mode', () => {
    const payload = createChatPayload(conversation, false, context);
    expect(payload).toEqual({ messages: [{ role: 'user', content: 'hello' }] });
    expect(payload).not.toHaveProperty('mode');
    expect(payload).not.toHaveProperty('message');
  });

  it('sends general mode without financial context when privacy mode is on', () => {
    expect(createAssistantRequestPayload(conversation, true, true, '2026-12')).toEqual({
      messages: [{ role: 'user', content: 'hello' }],
      contextMode: 'general',
      consent: false,
      privacyMode: true,
      period: '2026-12',
    });
  });

  it('sends financial mode only with consent, period, and privacy off', () => {
    expect(createAssistantRequestPayload(conversation, true, false, '2026-12')).toEqual({
      messages: [{ role: 'user', content: 'hello' }],
      contextMode: 'financial',
      consent: true,
      privacyMode: false,
      period: '2026-12',
    });
  });

  it('blocks submission and labels exhausted quota locally', () => {
    expect(canSubmitChat('same', false, 0)).toBe(false);
    expect(canSubmitChat('same', false, 1)).toBe(true);
    expect(quotaIsExhausted(0)).toBe(true);
    expect(quotaIsExhausted(null)).toBe(false);
    expect(quotaIsExhausted(-1)).toBe(true);
    expect(quotaFromResponse(429, { remaining: 0 })).toBe(0);
    expect(quotaFromResponse(429, { remaining: -2 })).toBe(0);
    expect(quotaFromResponse(500, { remaining: 0 })).toBe(null);
  });

  it('keeps duplicate submissions out of payload contract', () => {
    expect(canSubmitChat('same', true)).toBe(false);
    expect(canSubmitChat('same', false)).toBe(true);
  });

  it('excludes internal ledger moves from cashflow', () => {
    const result = calculateMonthlyCashflow([
      { id: 1, user_id: 'u', type: 'expense', description: 'Transfer', amount: 50, account: 'A', category: 'Transfer', transaction_date: '2026-12-02', created_at: '' },
      { id: 2, user_id: 'u', type: 'expense', description: 'Lunch', amount: 10, account: 'A', category: 'Food', transaction_date: '2026-12-02', created_at: '' },
    ], '2026-12');
    expect(result.expense).toBe(10);
  });
});
