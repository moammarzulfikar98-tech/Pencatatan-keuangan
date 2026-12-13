# Arta AI v2.7.0 — Acceptance Gates

## Unified assistant and persisted consent
- [ ] One user-facing assistant: `Arta AI — Asisten Keuangan Pribadi`; no manual mode switch.
- [ ] Consent defaults false and requires explicit, informed action mentioning GroqCloud and relevant financial-summary transfer.
- [ ] Consent is persisted per authenticated account; reload/login preserves it; account switching never carries another user's consent.
- [ ] Consent read/grant/revoke uses verified `auth.uid()` and owner-only authorization.
- [ ] Server independently checks persisted consent before any financial query; client consent flags are not authoritative.
- [ ] General question without financial intent does not query financial tables.
- [ ] Financial question with consent automatically receives only relevant deterministic aggregates.
- [ ] Revocation stops later financial reads, clears active financial history/draft/context, and ignores stale responses.
- [ ] Privacy Mode temporarily suppresses financial reads/payloads, clears active financial history, and does not erase stored consent.
- [ ] No claim that revocation deletes information already sent to GroqCloud.
- [ ] Missing/invalid bearer is rejected; client user ID is ignored; logout/account change clears session state.
- [ ] AI has no mutation tools/function calling.

## Financial correctness — synthetic acceptance fixture
Use whole-rupiah integer values and `Asia/Jakarta`; fixture period `2026-12`.

| Input | Synthetic value |
|---|---:|
| Opening balance, all accounts | Rp10,000,000 |
| External income in December | Rp8,000,000 |
| External expenses in December | Rp5,000,000 |
| Internal transfer between owned accounts | Rp2,000,000 |
| Goal deposit / withdrawal movements | Rp500,000 / Rp100,000 |
| Account liability outstanding | Rp1,000,000 |
| Budget limit / eligible spend | Rp6,000,000 / Rp4,500,000 |
| Savings goal target / current balance | Rp5,000,000 / Rp2,000,000 |

Expected deterministic values (assuming the ledger classifies goal movements as internal):
- Closing assets: Rp13,000,000 (opening + external income - external expenses; internal transfers and goal movements net to zero).
- Net worth: Rp12,000,000 (closing assets - liability).
- External cashflow: +Rp3,000,000.
- December income: Rp8,000,000; expense: Rp5,000,000.
- Budget used: 75%; remaining: Rp1,500,000.
- Goal progress: 40%; remaining: Rp3,000,000.
- Internal transfer must contribute Rp0 to external income/expense.

Validate expected values against the existing ledger engine; if fixture classification differs, correct the fixture from actual ledger semantics before accepting the result.

Additional gates:
- [ ] Context uses existing ledger calculations; LLM never becomes financial source of truth.
- [ ] Current and previous month dates are explicit; timezone boundaries tested.
- [ ] Income, expense, balance, cashflow, net worth, categories, budgets, goals and upcoming bills use bounded allowlisted data.
- [ ] Internal transfers and Setor/Cairkan Goal excluded from consumer cashflow.
- [ ] Distinguish empty result from query/RLS failure; never invent numbers.
- [ ] No raw descriptions, emails, account numbers, credentials or unrestricted transaction history in provider payload.
- [ ] Cross-user fixture proves only authenticated user's records enter context.
- [ ] Read-only behavior: no financial table mutations.
- [ ] Privacy Mode/revocation prove no financial data in subsequent provider payload.

## Consent/privacy fixtures
- [ ] New user: no preference row means consent false.
- [ ] Grant → persist, reload → still granted for same user only.
- [ ] User A grant; User B default false.
- [ ] Revoke → persisted false; no subsequent financial query/payload.
- [ ] Privacy Mode on → temporary suppression and chat-context clear; off → stored consent may resume, but prior history does not return.
- [ ] General request never fetches finance, including when consent exists.
- [ ] Financial query without consent prompts consent; does not request manual re-entry of Arta data.

## Financial correctness
- [ ] Context and period are explicit (`YYYY-MM`); budget/goal/reminder summaries remain bounded.
- [ ] Empty financial tables produce truthful empty-state response.
- [ ] Query failure produces explicit sanitized error, distinct from empty data.
- [ ] Internal movements excluded consistently across all summaries.
- [ ] Provider payload contains the deterministic summary when allowed; quota reserved before provider call.
- [ ] Consent/read/preparation failures do not consume provider quota; provider uncertainty does not trigger unsafe refunds.
- [ ] Cross-user isolation, RLS, and production schema verified without modifying financial schema/policies.
- [ ] LLM output never becomes financial source of truth.

## Contract / status
Persisted consent API/table contract: **pending back-end implementation and production verification**. These criteria are acceptance targets, not evidence of completion.

## Privacy and auth
- [ ] Consent payload contains only deterministic aggregates; no raw descriptions, email, tokens, account numbers, or credentials.
- [ ] Privacy Mode prevents financial amounts from entering context/request.
- [ ] API rejects missing/invalid bearer authentication; ignores client-supplied user ID.
- [ ] Logout/account change clears session chat state.
- [ ] AI has no mutation tools/function calling.

## UI/UX
- [ ] Launcher keyboard reachable and labelled.
- [ ] Desktop panel 380–440px, no sidebar/CTA overlap; expanded/collapsed sidebar both work.
- [ ] Mobile uses full-screen/sheet layout under 1024px; safe area and 320px width work.
- [ ] Dialog semantics, focus return, Escape close, live loading/error status.
- [ ] Light/Dark tokens preserved; no purple/blue gradient.
- [ ] States: welcome, consent, loading, success, empty, unavailable, unauthorized, quota, provider error, retry, clear.
- [ ] Rendering uses safe text/simple markdown; no `dangerouslySetInnerHTML`.

## API resilience
- [ ] POST-only; bounded message/history/context.
- [ ] GROQ_API_KEY and AI_MODEL server-side only.
- [ ] Provider timeout/error/429 sanitized.
- [ ] Missing Groq config degrades AI only; main app remains available.
- [ ] Rate/quota protection is explicit; no unlimited claim.
- [ ] `/api/chat` is not rewritten to `index.html`.

## Domain, branding, and response quality
- [ ] Canonical public URL is `https://www.arta-keuangan.my.id/`; Vercel alias remains infrastructure/rollback only.
- [ ] Browser title is `Arta — Personal Wealth & Cash Flow`.
- [ ] Favicon SVG/ICO/16px/32px/apple-touch/icon assets load from production.
- [ ] Manifest and Open Graph/Twitter metadata use the canonical domain.
- [ ] Short questions receive proportionate direct answers; no unnecessary full report.
- [ ] Natural Bahasa Indonesia uses consistent `kamu`, Rupiah formatting, and no fabricated numbers.
- [ ] Savings rate 0% is not interpreted as zero balance; goals are not liabilities or bills.
- [ ] Net worth is distinguished from liquid balance; deficit is not assumed to mean debt.
- [ ] Internal transfers and goal movements are not consumer income/expense.
- [ ] Truncated provider responses are detected or safely handled without empty headings.
- [ ] Chat bubble/footer remain readable at desktop, 390px, and 320px widths with no horizontal overflow.

## Verification evidence
- [ ] `npm ci`, `npx vitest run`, `npm run build`, `npx tsc --noEmit`, `git diff --check`, `npm audit --audit-level=high`.
- [ ] Mock API tests distinguish mocked from real Groq verification.
- [ ] Frontend bundle contains no GROQ_API_KEY or secret value.
- [ ] Production/authenticated/real-Groq status reported separately from synthetic QA.
