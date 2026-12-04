# API CONTRACT & REPOSITORY INTERFACES — ARTA V2

Dokumentasi kontrak TypeScript Data Access Layer antara `@back-dev` dan `@front-dev`.

---

## 1. Account Repository Contract (`IAccountRepository`)

```typescript
export interface IAccountRepository {
  getAccounts(userId: string): Promise<Account[]>;
  getAccountById(userId: string, id: string): Promise<Account | null>;
  createAccount(userId: string, payload: CreateAccountInput): Promise<Account>;
  updateAccount(userId: string, id: string, payload: UpdateAccountInput): Promise<Account>;
  archiveAccount(userId: string, id: string): Promise<void>;
  restoreAccount(userId: string, id: string): Promise<void>;
  deleteAccount(userId: string, id: string): Promise<{ success: boolean; message?: string }>;
  reorderAccounts(userId: string, orderedIds: string[]): Promise<void>;
}
```

---

## 2. Transaction Repository Contract (`ITransactionRepository`)

```typescript
export interface ITransactionRepository {
  getTransactions(userId: string, filters?: TransactionFilter): Promise<Transaction[]>;
  createTransaction(userId: string, payload: CreateTransactionInput): Promise<Transaction>;
  createTransfer(userId: string, payload: CreateTransferInput): Promise<{ expense: Transaction; income: Transaction }>;
  updateTransaction(userId: string, id: number, payload: UpdateTransactionInput): Promise<Transaction>;
  deleteTransaction(userId: string, id: number): Promise<void>;
}
```

---

## 3. Budget & Goal Repository Contracts

```typescript
export interface IBudgetRepository {
  getBudgets(userId: string, period: string): Promise<Budget[]>;
  upsertBudget(userId: string, payload: UpsertBudgetInput): Promise<Budget>;
  deleteBudget(userId: string, id: number): Promise<void>;
}

export interface IGoalRepository {
  getGoals(userId: string): Promise<Goal[]>;
  createGoal(userId: string, payload: CreateGoalInput): Promise<Goal>;
  updateGoal(userId: string, id: number, payload: UpdateGoalInput): Promise<Goal>;
  depositGoal(userId: string, goalId: number, amount: number, accountName: string): Promise<void>;
  withdrawGoal(userId: string, goalId: number, amount: number, accountName: string): Promise<void>;
  deleteGoal(userId: string, id: number): Promise<void>;
}
```

---

## 4. Reminder & Gift Repository Contracts

```typescript
export interface IReminderRepository {
  getReminders(userId: string): Promise<PaymentReminder[]>;
  createReminder(userId: string, payload: CreateReminderInput): Promise<PaymentReminder>;
  payReminder(userId: string, reminderId: string, amount: number, accountName: string, monthsPaid: number): Promise<void>;
  deleteReminder(userId: string, id: string): Promise<void>;
}

export interface IGiftRepository {
  getGifts(userId: string): Promise<GiftItem[]>;
  createGift(userId: string, payload: CreateGiftInput): Promise<GiftItem>;
  updateGift(userId: string, id: string, payload: UpdateGiftInput): Promise<GiftItem>;
  toggleGiftStatus(userId: string, id: string, newStatus: 'Belum Dibeli' | 'Sudah Dibeli'): Promise<void>;
  deleteGift(userId: string, id: string): Promise<void>;
}
```
