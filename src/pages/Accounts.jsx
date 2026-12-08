import CrudPage from '../components/CrudPage';
import { brl, STATUS } from '../utils/format';
const types = [['checking', 'Conta corrente'], ['savings', 'Poupança'], ['wallet', 'Carteira'], ['digital', 'Conta digital'], ['cash', 'Dinheiro']].map(([value, label]) => ({ value, label }));

export default function Accounts() {
  return (
    <CrudPage title="Contas" endpoint="/accounts" initial={{ type: 'checking', initial_balance: 0 }}
      columns={[
        { key: 'name', label: 'Nome' },
        { key: 'type', label: 'Tipo', render: (r) => types.find((t) => t.value === r.type)?.label || r.type },
        { key: 'institution', label: 'Instituição' },
        { key: 'balance', label: 'Saldo atual', render: (r) => brl(r.balance ?? r.initial_balance) },
        { key: 'status', label: 'Status', render: (r) => STATUS[r.status] || r.status },
      ]}
      fields={[
        { name: 'name', label: 'Nome da conta', required: true },
        { name: 'type', label: 'Tipo', type: 'select', options: types, required: true },
        { name: 'institution', label: 'Banco ou instituição (opcional)' },
        { name: 'initial_balance', label: 'Saldo inicial', type: 'number', required: true },
      ]} />
  );
}
