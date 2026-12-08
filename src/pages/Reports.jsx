import { useEffect, useState } from 'react';
import api, { errMsg } from '../services/api';
import { brl } from '../utils/format';

const TABS = [['income', 'Receitas'], ['expenses', 'Despesas'], ['cash-flow', 'Fluxo de caixa']];

export default function Reports() {
  const [tab, setTab] = useState('income');
  const [f, setF] = useState({ from: '', to: '' });
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const params = Object.fromEntries(Object.entries(f).filter(([, v]) => v));

  useEffect(() => {
    setErr(''); setData(null);
    api.get(`/reports/${tab}`, { params }).then((r) => setData(r.data)).catch((e) => setErr(errMsg(e)));
  }, [tab, f.from, f.to]);

  const exportCsv = async () => {
    const r = await api.get('/reports/export/csv', { params: { ...params, report: tab }, responseType: 'blob' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(r.data); a.download = `myfinance-${tab}.csv`; a.click();
  };

  const cards = !data ? [] : tab === 'cash-flow'
    ? [['Saldo inicial', data.opening_balance], ['Entradas realizadas', data.inflow], ['Saídas realizadas', data.outflow], ['Saldo final', data.closing_balance]]
    : [['Total', data.total], ['Realizado', data.realized], ['Previsto (pendente)', data.pending]];
  const rows = data?.by_category || [];

  return (
    <>
      <div className="page-head"><h1>Relatórios</h1><button className="btn" onClick={exportCsv}>Exportar CSV</button></div>
      <div className="tabs">{TABS.map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
      <div className="card filters">
        <input type="date" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} aria-label="De" />
        <input type="date" value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} aria-label="Até" />
      </div>
      {err && <p className="error">{err}</p>}
      <div className="grid cards">{cards.map(([l, v]) => <div className="card stat" key={l}><span>{l}</span><strong>{brl(v)}</strong></div>)}</div>
      {rows.length > 0 && (
        <div className="card table-wrap"><table><thead><tr><th>Categoria</th><th>Total</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.name}><td>{r.name}</td><td>{brl(r.total)}</td></tr>)}</tbody></table></div>
      )}
    </>
  );
}
