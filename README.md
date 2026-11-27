# RecruiterFlow – Trip Expense Splitter

A React and TypeScript application for tracking shared trip expenses, splitting costs among members, and calculating individual balances.

## Features

- View trip expenses and individual member balances.
- Add expenses with description, amount, payer, date and category.
- Support equal, exact-amount and percentage-based splits.
- Filter expenses by category and view the filtered total.
- Delete expenses with confirmation.
- Persist data using browser LocalStorage, with sample-data fallback.
- Responsive interface and accessible form labels.

## Tech Stack

- React, TypeScript (strict mode), Vite
- Redux Toolkit and React Router
- Vitest and React Testing Library
- ESLint with typescript-eslint

## Getting Started

**Prerequisites:** Node.js and npm.

```bash
git clone https://github.com/vignesh12398/RecruiterFlow.git
cd RecruiterFlow
npm install
npm run dev
```

Open the local URL provided by Vite.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run typecheck` | Check TypeScript types |
| `npm run lint` | Run ESLint |
| `npm run test` | Run automated tests |

## Implementation Decisions

1. **State management:** Redux Toolkit stores members and expenses because they are shared across pages. Form inputs and category filters use local component state because they are component-specific.
2. **Money calculations:** Monetary values are stored as integer paise to avoid floating-point precision errors. Equal splits distribute remainder paise in selected-member order. Percentage splits use the largest-remainder method, with member ID as the tie-breaker.
3. **Persistence and separation of logic:** LocalStorage is loaded during store initialization and updated through a Redux subscription. Splitting, balance calculation, money parsing and validation are standalone TypeScript functions, making them easier to test independently.

## Testing

Automated tests cover validation, split calculations, balance calculations and expense form behavior.

Latest verification: 12 tests passing, TypeScript typecheck passing, ESLint passing and production build successful.

## Incomplete Work and Future Improvements

No core assignment requirements are intentionally left unfinished. With one additional day, I would expand edge-case and accessibility test coverage, improve the mobile expense-table experience and add more robust error feedback for storage failures.

## AI Assistance

AI assistance was used for implementation guidance, debugging and test development. I reviewed the suggestions, ran automated tests and manually tested the application's main workflows.