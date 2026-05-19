import { useEffect, useState } from 'react';
import { getClientProfile, getQuestionnaire, upsertQuestionnaire } from '../../api/client';
import { ApiError } from '../../api/http';
import { SectionCard } from '../../components/SectionCard';
import type { ClientProfileRead, QuestionnaireUpsert } from '../../types/api';

export function ClientProfilePage() {
  const [profile, setProfile] = useState<ClientProfileRead | null>(null);
  const [form, setForm] = useState<QuestionnaireUpsert>({});
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      const [profileData, questionnaire] = await Promise.allSettled([getClientProfile(), getQuestionnaire()]);
      if (profileData.status === 'fulfilled') {
        setProfile(profileData.value);
      }
      if (questionnaire.status === 'fulfilled') {
        setForm(questionnaire.value);
      }
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось загрузить анкету');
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
      await upsertQuestionnaire(form);
      setMessage('Анкета обновлена.');
      await load();
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось сохранить анкету');
    }
  }

  const activeCourses = profile?.active_courses ?? [];

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>Кабинет клиента</h1>
          <p>Здесь хранится ваша анкета, контакты и базовые данные для обучения.</p>
        </div>
      </div>
      {error ? <div className="alert alert--error">{error}</div> : null}
      {message ? <div className="alert alert--success">{message}</div> : null}
      <SectionCard title="Основные данные">
        {!profile ? <div>Загрузка…</div> : (
          <div className="profile-grid">
            <div><strong>ФИО</strong><div>{profile.last_name} {profile.first_name} {profile.middle_name ?? ''}</div></div>
            <div><strong>Email</strong><div>{profile.email}</div></div>
            <div><strong>Телефон</strong><div>{profile.phone || '—'}</div></div>
            <div><strong>Активные курсы</strong><div>{activeCourses.length ? activeCourses.join(', ') : 'Нет активных курсов'}</div></div>
          </div>
        )}
      </SectionCard>
      <SectionCard title="Медицинская и контактная анкета">
        <form className="form-grid" onSubmit={handleSubmit}>
          <label className="field"><span>Дата рождения</span><input type="date" value={form.birth_date ?? ''} onChange={(event) => setForm((prev) => ({ ...prev, birth_date: event.target.value || null }))} /></label>
          <label className="field"><span>Телефон</span><input value={form.phone ?? ''} onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value || null }))} /></label>
          <label className="field"><span>Рост, см</span><input type="number" value={form.height_cm ?? ''} onChange={(event) => setForm((prev) => ({ ...prev, height_cm: event.target.value ? Number(event.target.value) : null }))} /></label>
          <label className="field"><span>Вес, кг</span><input type="number" step="0.1" value={form.weight_kg ?? ''} onChange={(event) => setForm((prev) => ({ ...prev, weight_kg: event.target.value ? Number(event.target.value) : null }))} /></label>
          <label className="field"><span>Контактное лицо</span><input value={form.emergency_contact_name ?? ''} onChange={(event) => setForm((prev) => ({ ...prev, emergency_contact_name: event.target.value || null }))} /></label>
          <label className="field"><span>Телефон контактного лица</span><input value={form.emergency_contact_phone ?? ''} onChange={(event) => setForm((prev) => ({ ...prev, emergency_contact_phone: event.target.value || null }))} /></label>
          <label className="field field--full"><span>Медицинские заметки</span><textarea rows={4} value={form.medical_notes ?? ''} onChange={(event) => setForm((prev) => ({ ...prev, medical_notes: event.target.value || null }))} /></label>
          <div className="field field--full"><button className="button" type="submit">Сохранить анкету</button></div>
        </form>
      </SectionCard>
    </div>
  );
}
