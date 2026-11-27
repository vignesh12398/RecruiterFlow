import type { Expense, Member } from "../types/expense";
import { calculateShares } from "./split";

export function calculateBalances(
  members: Member[],
  expenses: Expense[],
): Record<string, number> {
  const balances: Record<string, number> = {};

  for (const member of members) {
    balances[member.id] = 0;
  }

  for (const expense of expenses) {
    balances[expense.paidBy] =
      (balances[expense.paidBy] ?? 0) + expense.amount;

    const shares = calculateShares(expense);

    for (const [memberId, share] of Object.entries(shares)) {
      balances[memberId] = (balances[memberId] ?? 0) - share;
    }
  }

  return balances;
}