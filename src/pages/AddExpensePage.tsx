
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { addExpense } from "../features/expenses/expenseSlice";
import { parseMoney } from "../utils/money";
import { validateExpense } from "../utils/validation";
import type { Category, Split } from "../types/expense";

const categories: Category[] = [
  "Food",
  "Travel",
  "Stay",
  "Activities",
  "Other",
];

function isCategory(value: string): value is Category {
  return categories.some((item) => item === value);
}

function isSplitType(value: string): value is Split["type"] {
  return ["equal", "exact", "percent"].some((item) => item === value);
}

export default function AddExpensePage() {
  const { members } = useAppSelector((state) => state.expenses);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState(members[0]?.id ?? "");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [category, setCategory] = useState<Category>("Food");
  const [splitType, setSplitType] = useState<Split["type"]>("equal");
  const [selectedMembers, setSelectedMembers] = useState<string[]>(
    members.map((member) => member.id),
  );
  const [shares, setShares] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const amountPaise = parseMoney(amount) ?? 0;

  function toggleMember(id: string) {
    setSelectedMembers((current) =>
      current.includes(id)
        ? current.filter((memberId) => memberId !== id)
        : [...current, id],
    );
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    let split: Split;

    if (splitType === "equal") {
      split = { type: "equal", memberIds: selectedMembers };
    } else if (splitType === "exact") {
      split = {
        type: "exact",
        shares: Object.fromEntries(
          Object.entries(shares).map(([id, value]) => [
            id,
            parseMoney(value) ?? 0,
          ]),
        ),
      };
    } else {
      split = {
        type: "percent",
        shares: Object.fromEntries(
          Object.entries(shares).map(([id, value]) => [
            id,
            value.trim() === "" ? 0 : Number(value),
          ]),
        ),
      };
    }

    const formData = {
      description,
      amount,
      paidBy,
      date,
      category,
      split,
    };

    const today = new Date().toISOString().slice(0, 10);
    const validationErrors = validateExpense(formData, members, today);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const expense = {
      id: crypto.randomUUID(),
      description: description.trim(),
      amount: amountPaise,
      paidBy,
      date,
      category,
      split,
    };

    dispatch(addExpense(expense));
    navigate("/", { state: { message: "Expense added successfully!" } });
  }

  return (
    <main className="page">
      <h1>Add Expense</h1>

      <form onSubmit={handleSubmit} className="expense-form">
        <label>
          Description
          <input
            value={description}
            maxLength={60}
            onChange={(event) => setDescription(event.target.value)}
          />
          {errors.description && <small>{errors.description}</small>}
        </label>

        <label>
          Amount (₹)
          <input
            type="number"
            min="0.01"
            max="1000000"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
          {errors.amount && <small>{errors.amount}</small>}
        </label>

        <label>
          Paid by
          <select
            value={paidBy}
            onChange={(event) => setPaidBy(event.target.value)}
          >
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </select>
          {errors.paidBy && <small>{errors.paidBy}</small>}
        </label>

        <label>
          Date
          <input
            type="date"
            value={date}
            max={new Date().toISOString().slice(0, 10)}
            onChange={(event) => setDate(event.target.value)}
          />
          {errors.date && <small>{errors.date}</small>}
        </label>

        <label>
          Category
          <select
            value={category}
            onChange={(event) => {
              const value = event.target.value;
              if (isCategory(value)) {
                setCategory(value);
              }
            }}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          {errors.category && <small>{errors.category}</small>}
        </label>

        <fieldset>
          <legend>Split method</legend>
          <select
            value={splitType}
            onChange={(event) => {
              const value = event.target.value;
              if (isSplitType(value)) {
                setSplitType(value);
              }
            }}
          >
            <option value="equal">Equal split</option>
            <option value="exact">Exact amounts</option>
            <option value="percent">Percentage split</option>
          </select>
        </fieldset>

        {splitType === "equal" && (
          <fieldset>
            <legend>Split between</legend>
            {members.map((member) => (
              <label key={member.id} className="checkbox-label">
                <input
                  type="checkbox"
                  checked={selectedMembers.includes(member.id)}
                  onChange={() => toggleMember(member.id)}
                />
                {member.name}
              </label>
            ))}
          </fieldset>
        )}

        {(splitType === "exact" || splitType === "percent") && (
          <fieldset>
            <legend>
              {splitType === "exact" ? "Exact amounts (₹)" : "Percentages (%)"}
            </legend>
            {members.map((member) => (
              <label key={member.id}>
                {member.name}
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={shares[member.id] ?? ""}
                  onChange={(event) =>
                    setShares((current) => ({
                      ...current,
                      [member.id]: event.target.value,
                    }))
                  }
                />
              </label>
            ))}
          </fieldset>
        )}

        {errors.split && <small>{errors.split}</small>}

        <div className="form-actions">
          <button type="button" onClick={() => navigate("/")}>
            Cancel
          </button>
          <button type="submit">Save expense</button>
        </div>
      </form>
    </main>
  );
}
