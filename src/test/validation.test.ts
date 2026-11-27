
import { describe, expect, it } from "vitest";
import { validateExpense } from "../utils/validation";
import { sampleData } from "../data/sampleData";

const validForm = {
  description: "Dinner",
  amount: "100",
  paidBy: "m1",
  date: "2026-03-12",
  category: "Food",
  split: {
    type: "equal" as const,
    memberIds: ["m1", "m2"],
  },
};

describe("validateExpense", () => {
  it("accepts valid expense data", () => {
    const errors = validateExpense(
      validForm,
      sampleData.members,
      "2026-03-15"
    );

    expect(Object.keys(errors)).toHaveLength(0);
  });

  it("rejects an empty description", () => {
    const errors = validateExpense(
      { ...validForm, description: "" },
      sampleData.members,
      "2026-03-15"
    );

    expect(errors.description).toBe("Description is required");
  });

  it("rejects an invalid amount", () => {
    const errors = validateExpense(
      { ...validForm, amount: "0" },
      sampleData.members,
      "2026-03-15"
    );

    expect(errors.amount).toBe("Amount must be more than ₹0");
  });

  it("rejects a future date", () => {
    const errors = validateExpense(
      { ...validForm, date: "2026-03-20" },
      sampleData.members,
      "2026-03-15"
    );

    expect(errors.date).toBe("Date cannot be in the future");
  });
});
