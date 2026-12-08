import { useEffect, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell, LineChart, Line, CartesianGrid } from 'recharts';
import api, { list } from '../services/api';
import { brl, date } from '../utils/format';

const PALETTE = ['#2563EB', '#16A34A', '#DC2626', '#F59E0B', '#7C3AED', '#0891B2', '#DB2777', '#64748B'];

export default function Dashboard() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [d, setD] = useState({ summary: {}, byCat: [], monthly: [], flow: [], recent: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = { month, year };
    Promise.all([
      api.get('/dashboard/summary', { params }), api.get('/dashboard/expenses-by-category', { params }),
      api.get('/dashboard/monthly-comparison', { params }), api.get('/dashboard/cash-flow', { params }),
      api.get('/dashboard/recent-transactions'),
    ]).then(([s, c, m, f, r]) => setD({ summary: s.data, byCat: list(c.data), monthly: list(m.data), flow: list(f.data), recent: list(r.data) }))
      .finally(() => setLoading(false));
  }, [month, year]);

  const s = d.summary;
  const cards = [
    ['Saldo total', s.total_balance, ''], ['Receitas do mês', s.total_income, 'pos'], ['Despesas do mês', s.total_expense, 'neg'],
    ['Resultado mensal', s.monthly_result, Number(s.monthly_result) >= 0 ? 'pos' : 'neg'],
    ['Despesas pendentes', s.pending_expenses, ''], ['Receitas recebidas', s.received_income, 'pos'],
  ];

  return (
    <>
      <div className="page-head">
        <h1>Dashboard</h1>
        <div className="filters inline">
          <select value={month} onChange={(e) => setMonth(+e.target.value)} aria-label="Mês">
            {Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{new Date(2000, i).toLocaleString('pt-BR', { month: 'long' })}</option>)}
          </select>
          <input type="number" value={year} onChange={(e) => setYear(+e.target.value)} aria-label="Ano" style={{ width: 90 }} />
        </div>
      </div>
      {loading ? <div className="center">Carregando…</div> : <>
        <div className="grid cards">
          {cards.map(([l, v, c]) => <div className="card stat" key={l}><span>{l}</span><strong className={c}>{brl(v)}</strong></div>)}
        </div>
        <div className="grid charts">
          <div className="card"><h3>Receitas x despesas</h3>
            <ResponsiveContainer height={260}><BarChart data={d.monthly}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="label" /><YAxis /><Tooltip formatter={brl} /><Legend />
              <Bar dataKey="income" name="Receitas" fill="#16A34A" /><Bar dataKey="expense" name="Despesas" fill="#DC2626" /></BarChart></ResponsiveContainer></div>
          <div className="card"><h3>Despesas por categoria</h3>
            {d.byCat.length ? <ResponsiveContainer height={260}><PieChart><Pie data={d.byCat} dataKey="total" nameKey="name" outerRadius={90}>
              {d.byCat.map((c, i) => <Cell key={i} fill={c.color || PALETTE[i % PALETTE.length]} />)}</Pie><Tooltip formatter={brl} /><Legend /></PieChart></ResponsiveContainer>
              : <p className="muted">Sem despesas pagas neste mês.</p>}</div>
          <div className="card"><h3>Evolução do saldo</h3>
            <ResponsiveContainer height={260}><LineChart data={d.flow}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="label" /><YAxis /><Tooltip formatter={brl} />
              <Line dataKey="balance" name="Saldo" stroke="#2563EB" strokeWidth={2} dot={false} /></LineChart></ResponsiveContainer></div>
          <div className="card"><h3>Despesas mensais</h3>
            <ResponsiveContainer height={260}><LineChart data={d.monthly}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="label" /><YAxis /><Tooltip formatter={brl} />
              <Line dataKey="expense" name="Despesas" stroke="#DC2626" strokeWidth={2} /></LineChart></ResponsiveContainer></div>
        </div>
        <div className="card"><h3>Últimas movimentações</h3>
          {!d.recent.length && <p className="muted">Nenhuma movimentação ainda.</p>}
          <ul className="recent">{d.recent.map((t) => <li key={t.id}><span>{t.description}<small>{date(t.competence_date)}</small></span>
            <b className={t.type === 'income' ? 'pos' : 'neg'}>{t.type === 'income' ? '+' : '−'} {brl(t.amount)}</b></li>)}</ul>
        </div>
      </>}
    </>
  );
}
