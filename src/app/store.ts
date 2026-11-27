import { configureStore } from "@reduxjs/toolkit";
import expenseReducer from "../features/expenses/expenseSlice";
import { sampleData } from "../data/sampleData";

function loadState() {
  try {
    const saved = localStorage.getItem("trip-splitter-data");

    if (saved) {
      const parsed: unknown = JSON.parse(saved);

      if (
        typeof parsed === "object" &&
        parsed !== null &&
        "members" in parsed &&
        "expenses" in parsed &&
        Array.isArray(parsed.members) &&
        Array.isArray(parsed.expenses)
      ) {
        return parsed as { members: typeof sampleData.members; expenses: typeof sampleData.expenses };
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
      JSON.stringify(store.getState().expenses)
    );
  } catch {
    // App remains usable if browser storage is unavailable.
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;