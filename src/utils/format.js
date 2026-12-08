export const brl = (v) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const date = (d) => (d ? new Date(d.length === 10 ? d + 'T00:00:00' : d).toLocaleDateString('pt-BR') : '—');
export const today = () => new Date().toISOString().slice(0, 10);
export const STATUS = { pending: 'Pendente', paid: 'Paga', received: 'Recebida', overdue: 'Vencida', canceled: 'Cancelada', active: 'Ativa', inactive: 'Inativa' };
