// fields: [{name,label,type,options:[{value,label}],required}]
export default function Form({ fields, values, onChange, onSubmit, error, saving }) {
  return (
    <form onSubmit={onSubmit} className="form">
      {fields.map((f) => (
        <label key={f.name}>{f.label}
          {f.type === 'select' ? (
            <select value={values[f.name] ?? ''} required={f.required} onChange={(e) => onChange(f.name, e.target.value)}>
              <option value="">Selecione</option>
              {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          ) : f.type === 'textarea' ? (
            <textarea value={values[f.name] ?? ''} onChange={(e) => onChange(f.name, e.target.value)} />
          ) : (
            <input type={f.type || 'text'} step={f.type === 'number' ? '0.01' : undefined} min={f.type === 'number' ? '0' : undefined}
              value={values[f.name] ?? ''} required={f.required} onChange={(e) => onChange(f.name, e.target.value)} />
          )}
        </label>
      ))}
      {error && <p className="error">{error}</p>}
      <button className="btn" disabled={saving}>{saving ? 'Salvando…' : 'Salvar'}</button>
    </form>
  );
}
