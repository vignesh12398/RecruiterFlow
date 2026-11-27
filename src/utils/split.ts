import type { Expense } from "../types/expense";

export function calculateShares(expense: Expense): Record<string, number> {
  const { amount, split } = expense;

  if (split.type === "exact") {
    return { ...split.shares };
  }

  if (split.type === "equal") {
    const members = split.memberIds;
    const base = Math.floor(amount / members.length);
    const remainder = amount % members.length;

    return Object.fromEntries(
      members.map((id, index) => [
        id,
        base + (index < remainder ? 1 : 0),
      ]),
    );
  }

  const entries = Object.entries(split.shares).map(([id, percent]) => {
    const basisPoints = Math.round(percent * 100);
    const numerator = amount * basisPoints;

    return {
      id,
      amount: Math.floor(numerator / 10000),
      remainder: numerator % 10000,
    };
  });

  const allocated = entries.reduce((sum, entry) => sum + entry.amount, 0);
  let remaining = amount - allocated;

  const ordered = [...entries].sort(
    (a, b) => b.remainder - a.remainder || a.id.localeCompare(b.id),
  );

  const extraPaise = new Set<string>();

  for (const entry of ordered) {
    if (remaining <= 0) break;
    extraPaise.add(entry.id);
    remaining--;
  }

  return Object.fromEntries(
    entries.map((entry) => [
      entry.id,
      entry.amount + (extraPaise.has(entry.id) ? 1 : 0),
    ]),
  );
}