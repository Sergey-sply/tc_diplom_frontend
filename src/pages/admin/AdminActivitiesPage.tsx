import { useEffect, useState } from 'react';
import { createActivity, listActivities } from '../../api/admin';
import { ApiError } from '../../api/http';
import { SectionCard } from '../../components/SectionCard';
import type { ActivityCreate, ActivityRead } from '../../types/api';

const initialForm: ActivityCreate = {
  name: '',
  description: '',
  duration_minutes: 60,
  max_group_size: 10,
  is_assessment: false,
  is_active: true,
};

export function AdminActivitiesPage() {
  const [items, setItems] = useState<ActivityRead[]>([]);
  const [form, setForm] = useState<ActivityCreate>(initialForm);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    try {
      setItems(await listActivities());
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось загрузить активности');
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await createActivity(form);
      setMessage('Активность создана.');
      setForm(initialForm);
      await load();
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось создать активность');
    }
  }

  return (
    <div className="page-stack">
      <div className="page-header"><div><h1>Активности</h1><p>Справочник типов занятий, используемых при составлении курсов.</p></div></div>
      {error ? <div className="alert alert--error">{error}</div> : null}
      {message ? <div className="alert alert--success">{message}</div> : null}

      <div className="grid grid--two-admin">
        <SectionCard title="Создать активность">
          <form className="form-grid" onSubmit={handleSubmit}>
            <label className="field field--full"><span>Название</span><input value={form.name} onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))} required /></label>
            <label className="field field--full"><span>Описание</span><textarea rows={4} value={form.description ?? ''} onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))} /></label>
            <label className="field"><span>Длительность, мин</span><input type="number" min="1" value={form.duration_minutes} onChange={(event) => setForm((prev) => ({ ...prev, duration_minutes: Number(event.target.value) }))} required /></label>
            <label className="field"><span>Лимит группы</span><input type="number" min="1" value={form.max_group_size} onChange={(event) => setForm((prev) => ({ ...prev, max_group_size: Number(event.target.value) }))} required /></label>
            <label className="checkbox-field"><input type="checkbox" checked={Boolean(form.is_assessment)} onChange={(event) => setForm((prev) => ({ ...prev, is_assessment: event.target.checked }))} /> Это норматив / оценочное занятие</label>
            <label className="checkbox-field"><input type="checkbox" checked={Boolean(form.is_active)} onChange={(event) => setForm((prev) => ({ ...prev, is_active: event.target.checked }))} /> Активно</label>
            <div className="field field--full"><button className="button" type="submit">Создать</button></div>
          </form>
        </SectionCard>

        <SectionCard title="Список активностей">
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>ID</th><th>Название</th><th>Минут</th><th>Группа</th><th>Флаги</th></tr></thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td><div>{item.name}</div><div className="muted">{item.description || '—'}</div></td>
                    <td>{item.duration_minutes}</td>
                    <td>{item.max_group_size}</td>
                    <td>{item.is_assessment ? 'assessment' : 'regular'} / {item.is_active ? 'active' : 'disabled'}</td>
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
