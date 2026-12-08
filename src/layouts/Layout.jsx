import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const links = [['/', 'Dashboard'], ['/incomes', 'Receitas'], ['/expenses', 'Despesas'], ['/accounts', 'Contas'], ['/categories', 'Categorias'], ['/reports', 'Relatórios']];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  return (
    <div className="shell">
      <button className="burger btn" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
      <aside className={open ? 'side open' : 'side'}>
        <div className="brand">MyFinance</div>
        <nav onClick={() => setOpen(false)}>
          {links.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>)}
        </nav>
        <div className="user"><span>{user?.name}</span><button className="btn ghost" onClick={logout}>Sair</button></div>
      </aside>
      <main><Outlet /></main>
    </div>
  );
}
