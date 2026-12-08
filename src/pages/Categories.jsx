import CrudPage from '../components/CrudPage';
const types = [{ value: 'income', label: 'Receita' }, { value: 'expense', label: 'Despesa' }];

export default function Categories() {
  return (
    <CrudPage title="Categorias" endpoint="/categories" initial={{ type: 'expense', color: '#2563EB' }}
      columns={[
        { key: 'name', label: 'Nome', render: (r) => <><i className="dot" style={{ background: r.color }} />{r.name}</> },
        { key: 'type', label: 'Tipo', render: (r) => (r.type === 'income' ? 'Receita' : 'Despesa') },
        { key: 'is_default', label: 'Origem', render: (r) => (r.is_default ? 'Padrão' : 'Personalizada') },
      ]}
      fields={[
        { name: 'name', label: 'Nome', required: true },
        { name: 'type', label: 'Tipo', type: 'select', options: types, required: true },
        { name: 'color', label: 'Cor', type: 'color' },
        { name: 'icon', label: 'Ícone (opcional)' },
      ]} />
  );
}
