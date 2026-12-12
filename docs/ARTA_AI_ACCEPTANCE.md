# Arta AI v2.7.0 — Acceptance Gates

## Privacy and auth
- [ ] Default request is General Assistant; payload omits financial context.
- [ ] Financial context is absent until explicit consent.
- [ ] Consent payload contains only deterministic aggregates; no raw descriptions, email, tokens, account numbers, or credentials.
- [ ] Privacy Mode prevents hidden amounts from entering context/request.
- [ ] API rejects missing/invalid bearer authentication; ignores client-supplied user ID.
- [ ] Logout/account change clears session chat state.
- [ ] AI has no mutation tools/function calling.

## Financial correctness
- [ ] Context uses existing ledger calculations.
- [ ] Internal transfers and Setor/Cairkan Goal excluded from consumptive cashflow.
- [ ] Period is explicit (`YYYY-MM`); budget/goal/reminder summaries remain bounded.
- [ ] LLM output never becomes financial source of truth.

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

## Verification evidence
- [ ] `npm ci`, `npx vitest run`, `npm run build`, `npx tsc --noEmit`, `git diff --check`, `npm audit --audit-level=high`.
- [ ] Mock API tests distinguish mocked from real Groq verification.
- [ ] Frontend bundle contains no GROQ_API_KEY or secret value.
- [ ] Production/authenticated/real-Groq status reported separately from synthetic QA.
