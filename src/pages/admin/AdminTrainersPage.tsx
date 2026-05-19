import { useEffect, useState } from 'react';
import { createTrainer, listTrainers } from '../../api/admin';
import { ApiError } from '../../api/http';
import { SectionCard } from '../../components/SectionCard';
import type { TrainerCreate, TrainerRead } from '../../types/api';

const initialForm: TrainerCreate = {
  user_id: 0,
  bio: '',
  experience_years: 0,
};

export function AdminTrainersPage() {
  const [items, setItems] = useState<TrainerRead[]>([]);
  const [form, setForm] = useState<TrainerCreate>(initialForm);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    try {
      setItems(await listTrainers());
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось загрузить тренеров');
    }
  }

  useEffect(() => { void load(); }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await createTrainer({
        user_id: Number(form.user_id),
        bio: form.bio || null,
        experience_years: Number(form.experience_years ?? 0),
      });
      setMessage('Тренер создан.');
      setForm(initialForm);
      await load();
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось создать тренера');
    }
  }

  return (
    <div className="page-stack">
      <div className="page-header"><div><h1>Тренеры</h1><p>Создание карточки тренера поверх уже существующего пользователя.</p></div></div>
      {error ? <div className="alert alert--error">{error}</div> : null}
      {message ? <div className="alert alert--success">{message}</div> : null}

      <div className="grid grid--two-admin">
        <SectionCard title="Создать тренера">
          <form className="form-grid" onSubmit={handleSubmit}>
            <label className="field"><span>User ID</span><input type="number" min="1" value={form.user_id || ''} onChange={(event) => setForm((prev) => ({ ...prev, user_id: Number(event.target.value) }))} required /></label>
            <label className="field"><span>Опыт, лет</span><input type="number" min="0" value={form.experience_years ?? 0} onChange={(event) => setForm((prev) => ({ ...prev, experience_years: Number(event.target.value) }))} /></label>
            <label className="field field--full"><span>Bio</span><textarea rows={4} value={form.bio ?? ''} onChange={(event) => setForm((prev) => ({ ...prev, bio: event.target.value }))} /></label>
            <div className="field field--full"><button className="button" type="submit">Создать</button></div>
          </form>
          <div className="alert alert--info">
            Сейчас backend ожидает уже существующий <code>user_id</code>. Для удобной админки стоит добавить поиск/список пользователей и назначение ролей.
          </div>
        </SectionCard>

        <SectionCard title="Список тренеров">
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>ID</th><th>ФИО</th><th>Опыт</th><th>Bio</th></tr></thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.last_name} {item.first_name} {item.middle_name ?? ''}</td>
                    <td>{item.experience_years}</td>
                    <td>{item.bio || '—'}</td>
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
