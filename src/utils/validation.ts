import type { Category, Expense, Member } from "../types/expense";

export interface ExpenseFormData {
  description: string;
  amount: string;
  paidBy: string;
  date: string;
  category: string;
  split: Expense["split"];
}

export type FormErrors = Partial<Record<
  "description" | "amount" | "paidBy" | "date" | "category" | "split",
  string
>>;

export function validateExpense(
  form: ExpenseFormData,
  members: Member[],
  today: string,
): FormErrors {
  const errors: FormErrors = {};

  if (!form.description.trim()) {
    errors.description = "Description is required";
  } else if (form.description.trim().length > 60) {
    errors.description = "Description must be at most 60 characters";
  }

  const amount = Number(form.amount);

  if (!form.amount.trim() || !/^\d+(\.\d{1,2})?$/.test(form.amount.trim())) {
    errors.amount = "Enter a valid amount with up to 2 decimals";
  } else if (amount <= 0) {
    errors.amount = "Amount must be more than ₹0";
  } else if (amount > 1000000) {
    errors.amount = "Amount cannot exceed ₹10,00,000";
  }

  if (!members.some((member) => member.id === form.paidBy)) {
    errors.paidBy = "Select who paid";
  }

  if (!form.date) {
    errors.date = "Date is required";
  } else if (form.date > today) {
    errors.date = "Date cannot be in the future";
  }

  const categories: Category[] = [
    "Food",
    "Travel",
    "Stay",
    "Activities",
    "Other",
  ];

  if (!categories.includes(form.category as Category)) {
    errors.category = "Select a valid category";
  }

  const amountPaise = Math.round(amount * 100);

  if (form.split.type === "equal") {
    if (
      form.split.memberIds.length === 0 ||
      form.split.memberIds.some(
        (id) => !members.some((member) => member.id === id),
      )
    ) {
      errors.split = "Select at least one valid member";
    }
  }

  if (form.split.type === "exact") {
    const shares = Object.values(form.split.shares);
    const total = shares.reduce((sum, share) => sum + share, 0);

    if (
      shares.some((share) => !Number.isSafeInteger(share) || share < 0) ||
      total !== amountPaise ||
      Object.keys(form.split.shares).some(
        (id) => !members.some((member) => member.id === id),
      )
    ) {
      errors.split = total < amountPaise
        ? `₹${((amountPaise - total) / 100).toFixed(2)} left to assign`
        : `₹${((total - amountPaise) / 100).toFixed(2)} over assigned`;
    }
  }

  if (form.split.type === "percent") {
    const shares = Object.values(form.split.shares);
    const total = shares.reduce((sum, share) => sum + share, 0);

    if (
      shares.some(
        (share) =>
          !Number.isFinite(share) ||
          share < 0 ||
          share > 100 ||
          Math.round(share * 100) !== share * 100,
      ) ||
      Math.round(total * 100) !== 10000 ||
      Object.keys(form.split.shares).some(
        (id) => !members.some((member) => member.id === id),
      )
    ) {
      errors.split = `Percentages must total exactly 100% (currently ${total}%)`;
    }
  }

  return errors;
}