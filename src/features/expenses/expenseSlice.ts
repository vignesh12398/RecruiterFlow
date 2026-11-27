import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Expense, Member } from "../../types/expense";
import { sampleData } from "../../data/sampleData";

interface ExpenseState {
  members: Member[];
  expenses: Expense[];
}

const initialState: ExpenseState = {
  members: sampleData.members,
  expenses: sampleData.expenses,
};

const expenseSlice = createSlice({
  name: "expenses",
  initialState,
  reducers: {
    addExpense: (state, action: PayloadAction<Expense>) => {
      state.expenses.push(action.payload);
    },
    deleteExpense: (state, action: PayloadAction<string>) => {
      state.expenses = state.expenses.filter(
        (expense) => expense.id !== action.payload
      );
    },
  },
});

export const { addExpense, deleteExpense } = expenseSlice.actions;
export default expenseSlice.reducer;