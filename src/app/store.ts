
import { configureStore } from "@reduxjs/toolkit";
import expenseReducer from "../features/expenses/expenseSlice";
import { sampleData } from "../data/sampleData";
import type { Category, Expense, Member, RootData } from "../types/expense";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isMember(value: unknown): value is Member {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string"
  );
}

function isCategory(value: unknown): value is Category {
  const categories: Category[] = [
    "Food",
    "Travel",
    "Stay",
    "Activities",
    "Other",
  ];

  return categories.some((category) => category === value);
}

function isExpense(value: unknown, memberIds: Set<string>): value is Expense {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.description !== "string" ||
    typeof value.amount !== "number" ||
    !Number.isSafeInteger(value.amount) ||
    value.amount <= 0 ||
    typeof value.paidBy !== "string" ||
    !memberIds.has(value.paidBy) ||
    typeof value.date !== "string" ||
    !isCategory(value.category) ||
    !isRecord(value.split)
  ) {
    return false;
  }

  const split = value.split;

  if (split.type === "equal") {
    return (
      Array.isArray(split.memberIds) &&
      split.memberIds.length > 0 &&
      split.memberIds.every(
        (id) => typeof id === "string" && memberIds.has(id),
      )
    );
  }

  if (split.type === "exact" || split.type === "percent") {
    if (!isRecord(split.shares)) {
      return false;
    }

    const entries = Object.entries(split.shares);

    if (
      entries.length === 0 ||
      !entries.every(([id, share]) => {
        if (!memberIds.has(id) || typeof share !== "number") {
          return false;
        }

        if (split.type === "exact") {
          return Number.isSafeInteger(share) && share >= 0;
        }

        return (
          Number.isFinite(share) &&
          share >= 0 &&
          share <= 100 &&
          Math.round(share * 100) === share * 100
        );
      })
    ) {
      return false;
    }

    if (split.type === "exact") {
      return entries.reduce((sum, [, share]) => sum + Number(share), 0) === value.amount;
    }

    return entries.reduce((sum, [, share]) => sum + Number(share), 0) === 100;
  }

  return false;
}

function isRootData(value: unknown): value is RootData {
  if (
    !isRecord(value) ||
    !Array.isArray(value.members) ||
    !Array.isArray(value.expenses) ||
    !value.members.every(isMember)
  ) {
    return false;
  }

  const memberIds = new Set(value.members.map((member) => member.id));

  return value.expenses.every((expense) => isExpense(expense, memberIds));
}

function loadState(): RootData {
  try {
    const saved = localStorage.getItem("trip-splitter-data");

    if (saved) {
      const parsed: unknown = JSON.parse(saved);

      if (isRootData(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Use sample data if saved data cannot be read.
  }

  return sampleData;
}

export const store = configureStore({
  reducer: {
    expenses: expenseReducer,
  },
  preloadedState: {
    expenses: loadState(),
  },
});

store.subscribe(() => {
  try {
    localStorage.setItem(
      "trip-splitter-data",
      JSON.stringify(store.getState().expenses),
    );
  } catch {
    // App remains usable if browser storage is unavailable.
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
