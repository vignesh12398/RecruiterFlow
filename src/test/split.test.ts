
import { describe, expect, it } from "vitest";
import { calculateShares } from "../utils/split";
import type { Expense } from "../types/expense";

describe("calculateShares", () => {
  it("distributes equal splits including remainder paise", () => {
    const expense: Expense = {
      id: "e1",
      description: "Dinner",
      amount: 10000,
      paidBy: "m1",
      date: "2026-03-12",
      category: "Food",
      split: {
        type: "equal",
        memberIds: ["m1", "m2", "m3"],
      },
    };

    expect(calculateShares(expense)).toEqual({
      m1: 3334,
      m2: 3333,
      m3: 3333,
    });
  });

  it("calculates exact splits", () => {
    const expense: Expense = {
      id: "e2",
      description: "Scuba diving",
      amount: 1050000,
      paidBy: "m3",
      date: "2026-03-13",
      category: "Activities",
      split: {
        type: "exact",
        shares: {
          m3: 350000,
          m4: 350000,
          m5: 350000,
        },
      },
    };

    expect(calculateShares(expense)).toEqual({
      m3: 350000,
      m4: 350000,
      m5: 350000,
    });
  });

  it("calculates percentage splits", () => {
    const expense: Expense = {
      id: "e3",
      description: "Scooter rental",
      amount: 20000,
      paidBy: "m5",
      date: "2026-03-13",
      category: "Travel",
      split: {
        type: "percent",
        shares: {
          m5: 50,
          m1: 25,
          m2: 25,
        },
      },
    };

    expect(calculateShares(expense)).toEqual({
      m5: 10000,
      m1: 5000,
      m2: 5000,
    });
  });
});
