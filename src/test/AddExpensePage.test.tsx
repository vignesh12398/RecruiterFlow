
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import expenseReducer from "../features/expenses/expenseSlice";
import AddExpensePage from "../pages/AddExpensePage";

function renderForm() {
  const store = configureStore({
    reducer: { expenses: expenseReducer },
  });

  return {
    store,
    ...render(
      <Provider store={store}>
        <MemoryRouter initialEntries={["/expenses/new"]}>
          <Routes>
            <Route path="/expenses/new" element={<AddExpensePage />} />
            <Route path="/" element={<h1>Expenses page</h1>} />
          </Routes>
        </MemoryRouter>
      </Provider>
    ),
  };
}

describe("AddExpensePage", () => {
  it("renders the expense form", () => {
    renderForm();

    expect(screen.getByRole("heading", { name: "Add Expense" }))
      .toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Save expense" }))
      .toBeInTheDocument();
  });

  it("shows validation errors for an empty description", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.clear(screen.getByLabelText("Description"));
    await user.click(screen.getByRole("button", { name: "Save expense" }));

    expect(screen.getByText("Description is required"))
      .toBeInTheDocument();
  });

  it("adds a valid expense and navigates back", async () => {
    const user = userEvent.setup();
    const { store } = renderForm();

    await user.type(screen.getByLabelText("Description"), "Test dinner");
    await user.type(screen.getByLabelText("Amount (₹)"), "100");

    await user.click(screen.getByRole("button", { name: "Save expense" }));

    expect(store.getState().expenses.expenses).toContainEqual(
      expect.objectContaining({
        description: "Test dinner",
        amount: 10000,
      })
    );

    expect(screen.getByRole("heading", { name: "Expenses page" }))
      .toBeInTheDocument();
  });
});
