
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAppSelector, useAppDispatch } from "../app/hooks";
import { deleteExpense } from "../features/expenses/expenseSlice";
import { calculateBalances } from "../utils/balance";
import { calculateShares } from "../utils/split";
import { formatMoney } from "../utils/money";
import type { Category } from "../types/expense";
import BalanceCard from "../components/BalanceCard";

const categories: Category[] = [
  "Food",
  "Travel",
  "Stay",
  "Activities",
  "Other",
];

function getSuccessMessage(state: unknown): string {
  if (
    typeof state === "object" &&
    state !== null &&
    "message" in state &&
    typeof state.message === "string"
  ) {
    return state.message;
  }

  return "";
}

export default function ExpensesPage() {
  const { members, expenses } = useAppSelector((state) => state.expenses);
  const dispatch = useAppDispatch();
  const location = useLocation();

  const [filter, setFilter] = useState("All");
  const [message, setMessage] = useState(() =>
    getSuccessMessage(location.state),
  );

  useEffect(() => {
    if (message) {
      const timer = window.setTimeout(() => setMessage(""), 3000);
      window.history.replaceState({}, document.title);

      return () => window.clearTimeout(timer);
    }
  }, [message]);

  const balances = calculateBalances(members, expenses);

  const filteredExpenses = expenses
    .filter((expense) => filter === "All" || expense.category === filter)
    .sort((a, b) => b.date.localeCompare(a.date));

  const total = filteredExpenses.reduce(
    (sum, expense) => sum + expense.amount,
    0,
  );

  function handleDelete(id: string) {
    if (window.confirm("Are you sure you want to delete this expense?")) {
      dispatch(deleteExpense(id));
    }
  }

  return (
    <main className="page">
      <h1>Trip Expenses</h1>

      {message && <p role="status">{message}</p>}

      <section>
        <h2>Member Balances</h2>
        <div className="balance-grid">
          {members.map((member) => (
            <BalanceCard
              key={member.id}
              member={member}
              balance={balances[member.id] ?? 0}
            />
          ))}
        </div>
      </section>

      <section>
        <div className="section-heading">
          <h2>All Expenses</h2>
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label="Filter by category"
          >
            <option value="All">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <p>Total shown: {formatMoney(total)}</p>

        {filteredExpenses.length === 0 ? (
          <p>No expenses found.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Paid by</th>
                  <th>Amount</th>
                  <th>Split</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.map((expense) => {
                  const payer = members.find(
                    (member) => member.id === expense.paidBy,
                  );
                  const shares = calculateShares(expense);
                  const splitCount = Object.keys(shares).length;

                  const splitText =
                    expense.split.type === "equal"
                      ? `Equally, ${splitCount} people`
                      : expense.split.type === "exact"
                        ? `Exact amounts, ${splitCount} people`
                        : `Percentage, ${splitCount} people`;

                  return (
                    <tr key={expense.id}>
                      <td>{expense.date}</td>
                      <td>{expense.description}</td>
                      <td>{expense.category}</td>
                      <td>{payer?.name ?? "Unknown"}</td>
                      <td>{formatMoney(expense.amount)}</td>
                      <td>{splitText}</td>
                      <td>
                        <button onClick={() => handleDelete(expense.id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
