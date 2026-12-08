import { useEffect, useState, useCallback } from 'react';
import api, { list, errMsg } from '../services/api';
import Modal from '../components/Modal';
import Form from '../components/Form';
import { brl, date, today, STATUS } from '../utils/format';

export default function Transactions({ type }) {
  const income = type === 'income';
  const done = income ? 'received' : 'paid';
  const [rows, setRows] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [cats, setCats] = useState([]);
  const [filters, setFilters] = useState({ status: '', from: '', to: '', category_id: '', account_id: '' });
  const [edit, setEdit] = useState(null);
  const [pay, setPay] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    const params = Object.fromEntries(Object.entries({ ...filters, type }).filter(([, v]) => v));
    api.get('/transactions', { params }).then((r) => setRows(list(r.data))).finally(() => setLoading(false));
  }, [filters, type]);
  useEffect(load, [load]);
  useEffect(() => {
    api.get('/accounts').then((r) => setAccounts(list(r.data).filter((a) => a.status !== 'inactive')));
    api.get('/categories').then((r) => setCats(list(r.data).filter((c) => c.type === type && c.status !== 'inactive')));
  }, [type]);

  const opts = (a) => a.map((x) => ({ value: x.id, label: x.name }));
  const setF = (k, v) => setFilters({ ...filters, [k]: v });

  const save = async (e) => {
    e.preventDefault(); setError('');
    const body = { ...edit, type, amount: Number(edit.amount) };
    try { edit.id ? await api.put(`/transactions/${edit.id}`, body) : await api.post('/transactions', body); setEdit(null); load(); }
    catch (err) { setError(errMsg(err)); }
  };
  const settle = async (e) => {
    e.preventDefault(); setError('');
    try {
      await api.patch(`/transactions/${pay.id}/${income ? 'receive' : 'pay'}`, { account_id: pay.account_id, payment_date: pay.payment_date });
      setPay(null); load();
    } catch (err) { setError(errMsg(err)); }
  };
  const cancel = async (r) => {
    if (!confirm('Cancelar este lançamento? Se já foi baixado, o saldo será revertido.')) return;
    try { await api.delete(`/transactions/${r.id}`); load(); } catch (err) { alert(errMsg(err)); }
  };

  const fields = [
    { name: 'description', label: 'Descrição', required: true },
    { name: 'amount', label: 'Valor (R$)', type: 'number', required: true },
    { name: 'category_id', label: 'Categoria', type: 'select', options: opts(cats), required: true },
    { name: 'account_id', label: 'Conta', type: 'select', options: opts(accounts), required: true },
    { name: 'competence_date', label: 'Data de competência', type: 'date', required: true },
    { name: 'due_date', label: income ? 'Data prevista' : 'Vencimento', type: 'date' },
    { name: 'notes', label: 'Observações', type: 'textarea' },
  ];
  const total = rows.filter((r) => r.status !== 'canceled').reduce((s, r) => s + Number(r.amount), 0);

  return (
    <>
      <div className="page-head">
        <h1>{income ? 'Receitas' : 'Despesas'}</h1>
        <button className="btn" onClick={() => { setError(''); setEdit({ competence_date: today(), due_date: today() }); }}>{income ? 'Nova receita' : 'Nova despesa'}</button>
      </div>
      <div className="card filters">
        <select value={filters.status} onChange={(e) => setF('status', e.target.value)} aria-label="Status">
          <option value="">Todos os status</option>
          {['pending', done, ...(income ? [] : ['overdue']), 'canceled'].map((s) => <option key={s} value={s}>{STATUS[s]}</option>)}
        </select>
        <select value={filters.category_id} onChange={(e) => setF('category_id', e.target.value)} aria-label="Categoria">
          <option value="">Todas as categorias</option>{opts(cats).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <select value={filters.account_id} onChange={(e) => setF('account_id', e.target.value)} aria-label="Conta">
          <option value="">Todas as contas</option>{opts(accounts).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <input type="date" value={filters.from} onChange={(e) => setF('from', e.target.value)} aria-label="De" />
        <input type="date" value={filters.to} onChange={(e) => setF('to', e.target.value)} aria-label="Até" />
      </div>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Descrição</th><th>Categoria</th><th>Conta</th><th>{income ? 'Previsto' : 'Vencimento'}</th><th>Valor</th><th>Status</th><th /></tr></thead>
          <tbody>
            {loading && <tr><td colSpan="7">Carregando…</td></tr>}
            {!loading && !rows.length && <tr><td colSpan="7">Nenhum lançamento neste filtro.</td></tr>}
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.description}</td>
                <td>{r.category?.name || '—'}</td>
                <td>{r.account?.name || '—'}</td>
                <td>{date(r.due_date)}</td>
                <td className={income ? 'pos' : 'neg'}>{brl(r.amount)}</td>
                <td><span className={`tag ${r.status}`}>{STATUS[r.status] || r.status}</span></td>
                <td className="actions">
                  {['pending', 'overdue'].includes(r.status) && (
                    <button className="btn ghost" onClick={() => { setError(''); setPay({ id: r.id, account_id: r.account_id, payment_date: today() }); }}>{income ? 'Receber' : 'Pagar'}</button>
                  )}
                  {r.status !== 'canceled' && <>
                    <button className="btn ghost" onClick={() => { setError(''); setEdit({ ...r }); }}>Editar</button>
                    <button className="btn ghost danger" onClick={() => cancel(r)}>Cancelar</button>
                  </>}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot><tr><td colSpan="4">Total listado</td><td colSpan="3">{brl(total)}</td></tr></tfoot>
        </table>
      </div>
      {edit && <Modal title={edit.id ? 'Editar lançamento' : income ? 'Nova receita' : 'Nova despesa'} onClose={() => setEdit(null)}>
        <Form fields={fields} values={edit} onChange={(k, v) => setEdit({ ...edit, [k]: v })} onSubmit={save} error={error} />
      </Modal>}
      {pay && <Modal title={income ? 'Registrar recebimento' : 'Registrar pagamento'} onClose={() => setPay(null)}>
        <Form fields={[
          { name: 'account_id', label: income ? 'Conta que recebe' : 'Conta de saída', type: 'select', options: opts(accounts), required: true },
          { name: 'payment_date', label: income ? 'Data de recebimento' : 'Data de pagamento', type: 'date', required: true },
        ]} values={pay} onChange={(k, v) => setPay({ ...pay, [k]: v })} onSubmit={settle} error={error} />
      </Modal>}
    </>
  );
}
