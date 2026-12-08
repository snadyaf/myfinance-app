# MyFinance — Frontend (React + Vite)

```bash
npm install
cp .env.example .env   # ajuste VITE_API_URL
npm run dev
```

## Contrato esperado da API (conforme a especificação)
- `POST /auth/login` → `{ token, user }` · `POST /auth/register` · `GET /auth/me`
- `GET /transactions?type=&status=&from=&to=&category_id=&account_id=` (com `category` e `account` aninhados)
- `PATCH /transactions/:id/pay|receive` com `{ account_id, payment_date }`
- `GET /dashboard/summary` → `total_balance, total_income, total_expense, monthly_result, pending_expenses, received_income`
- `GET /dashboard/expenses-by-category` → `[{ name, total, color }]`
- `GET /dashboard/monthly-comparison` → `[{ label, income, expense }]`
- `GET /dashboard/cash-flow` → `[{ label, balance }]`
- `GET /reports/income|expenses` → `{ total, realized, pending, by_category:[{name,total}] }`
- `GET /reports/cash-flow` → `{ opening_balance, inflow, outflow, closing_balance }`
- `GET /reports/export/csv?report=` → CSV (blob)

As regras de negócio (saldo, duplicidade, transações do Sequelize) ficam no backend; o frontend só envia e exibe.
