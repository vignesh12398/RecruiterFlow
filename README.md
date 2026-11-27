# RecruiterFlow – Trip Expense Splitter

A React and TypeScript application for tracking shared trip expenses, splitting costs among members, and calculating individual balances.

## Features

- View trip expenses and member balances.
- Add expenses with description, amount, date, payer, and category.
- Support three split methods:
  - **Equal:** Divides the amount equally among selected members.
  - **Exact:** Assigns specific amounts to individual members.
  - **Percentage:** Distributes the expense using percentage allocations.
- Filter expenses by category.
- Delete expenses with confirmation.
- Persist expense data using browser LocalStorage.
- Responsive interface.

## Tech Stack

- React
- TypeScript (strict mode)
- Redux Toolkit
- React Router
- Vite
- Vitest
- React Testing Library

## Getting Started

### Prerequisites

- Node.js
- npm

### Installation

```bash
git clone <your-repository-url>
cd RecruiterFlow
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run typecheck` | Check TypeScript types |
| `npm run lint` | Run ESLint |
| `npm run test` | Run automated tests |
| `npm run preview` | Preview production build |

## Implementation Decisions

- Monetary values are stored as integer paise to avoid floating-point calculation errors.
- Equal splits distribute remaining paise in the selected-member order.
- Percentage splits use the largest-remainder method, with member ID as the tie-breaker.
- Member balances are calculated from the amount paid and each member's share.
- Expense data is persisted in LocalStorage, with sample data used when no valid saved data is available.

## Testing

Automated tests cover split calculations, balance calculations, validation, and expense form behavior.

Current verification:
- 12 automated tests passing.
- TypeScript typecheck passing.
- ESLint passing.
- Production build successful.

## AI Assistance

AI assistance was used for implementation guidance, debugging, and test development. The application was also manually tested in the browser, including expense creation, all three split methods, filtering, deletion, and LocalStorage persistence.