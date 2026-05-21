import { useEffect, useState } from 'react';
import { createNormative, listNormatives } from '../../api/admin';
import { ApiError } from '../../api/http';
import { SectionCard } from '../../components/SectionCard';
import type { NormativeCreate, NormativeRead } from '../../types/api';

const initialForm: NormativeCreate = {
  name: '',
  unit: '',
  value_type: 'number',
  description: '',
  better_high: true,
};

export function AdminNormativesPage() {
  const [items, setItems] = useState<NormativeRead[]>([]);
  const [form, setForm] = useState<NormativeCreate>(initialForm);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    try {
      setItems(await listNormatives());
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось загрузить нормативы');
    }
  }

  useEffect(() => { void load(); }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await createNormative(form);
      setMessage('Норматив создан.');
      setForm(initialForm);
      await load();
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось создать норматив');
    }
  }

  return (
    <div className="page-stack">
      <div className="page-header"><div><h1>Нормативы</h1><p>Справочник показателей, по которым фиксируются результаты клиентов.</p></div></div>
      {error ? <div className="alert alert--error">{error}</div> : null}
      {message ? <div className="alert alert--success">{message}</div> : null}

      <div className="grid grid--two-admin">
        <SectionCard title="Создать норматив">
          <form className="form-grid" onSubmit={handleSubmit}>
            <label className="field"><span>Название</span><input value={form.name} onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))} required /></label>
            <label className="field"><span>Единица</span><input value={form.unit ?? ''} onChange={(event) => setForm((prev) => ({ ...prev, unit: event.target.value }))} /></label>
            <label className="field"><span>Тип значения</span><select value={form.value_type} onChange={(event) => setForm((prev) => ({ ...prev, value_type: event.target.value }))}><option value="number">number</option><option value="text">text</option></select></label>
            <label className="checkbox-field"><input type="checkbox" checked={Boolean(form.better_high)} onChange={(event) => setForm((prev) => ({ ...prev, better_high: event.target.checked }))} /> Чем выше, тем лучше</label>
            <label className="field field--full"><span>Описание</span><textarea rows={4} value={form.description ?? ''} onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))} /></label>
            <div className="field field--full"><button className="button" type="submit">Создать</button></div>
          </form>
        </SectionCard>

        <SectionCard title="Список нормативов">
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>ID</th><th>Название</th><th>Тип</th><th>Ед.</th><th>Логика</th></tr></thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td><div>{item.name}</div><div className="muted">{item.description || '—'}</div></td>
                    <td>{item.value_type}</td>
                    <td>{item.unit || '—'}</td>
                    <td>{item.better_high ? 'higher is better' : 'lower is better'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
