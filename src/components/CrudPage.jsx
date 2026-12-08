import { useEffect, useState, useCallback } from 'react';
import api, { list, errMsg } from '../services/api';
import Modal from './Modal';
import Form from './Form';

export default function CrudPage({ title, endpoint, columns, fields, initial = {}, removeLabel = 'Desativar' }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [edit, setEdit] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    api.get(endpoint).then((r) => setRows(list(r.data))).finally(() => setLoading(false));
  }, [endpoint]);
  useEffect(load, [load]);

  const save = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      edit.id ? await api.put(`${endpoint}/${edit.id}`, edit) : await api.post(endpoint, edit);
      setEdit(null); load();
    } catch (err) { setError(errMsg(err)); } finally { setSaving(false); }
  };
  const remove = async (r) => {
    if (!confirm(`${removeLabel} "${r.name}"?`)) return;
    try { await api.delete(`${endpoint}/${r.id}`); load(); } catch (err) { alert(errMsg(err)); }
  };

  return (
    <>
      <div className="page-head"><h1>{title}</h1><button className="btn" onClick={() => { setError(''); setEdit({ ...initial }); }}>Novo</button></div>
      <div className="card table-wrap">
        <table>
          <thead><tr>{columns.map((c) => <th key={c.key}>{c.label}</th>)}<th /></tr></thead>
          <tbody>
            {loading && <tr><td colSpan={columns.length + 1}>Carregando…</td></tr>}
            {!loading && !rows.length && <tr><td colSpan={columns.length + 1}>Nada por aqui ainda. Use “Novo” para começar.</td></tr>}
            {rows.map((r) => (
              <tr key={r.id}>
                {columns.map((c) => <td key={c.key}>{c.render ? c.render(r) : r[c.key]}</td>)}
                <td className="actions">
                  {!r.is_default && <button className="btn ghost" onClick={() => { setError(''); setEdit({ ...r }); }}>Editar</button>}
                  {!r.is_default && <button className="btn ghost danger" onClick={() => remove(r)}>{removeLabel}</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {edit && (
        <Modal title={edit.id ? 'Editar' : 'Novo'} onClose={() => setEdit(null)}>
          <Form fields={fields} values={edit} onChange={(k, v) => setEdit({ ...edit, [k]: v })} onSubmit={save} error={error} saving={saving} />
        </Modal>
      )}
    </>
  );
}
