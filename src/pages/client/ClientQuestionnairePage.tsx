import { useEffect, useState } from 'react';
import { getQuestionnaire, upsertQuestionnaire } from '../../api/client';
import { ApiError } from '../../api/http';
import { SectionCard } from '../../components/SectionCard';
import { toDateInputValue } from '../../lib/format';
import type { QuestionnaireUpsert } from '../../types/api';

const initialState: QuestionnaireUpsert = {
  birth_date: '',
  phone: '',
  height_cm: undefined,
  weight_kg: undefined,
  emergency_contact_name: '',
  emergency_contact_phone: '',
  medical_notes: '',
  additional_data: {},
};

export function ClientQuestionnairePage() {
  const [form, setForm] = useState<QuestionnaireUpsert>(initialState);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const questionnaire = await getQuestionnaire();
        setForm({
          birth_date: toDateInputValue(questionnaire.birth_date),
          phone: questionnaire.phone ?? '',
          height_cm: questionnaire.height_cm ?? undefined,
          weight_kg: questionnaire.weight_kg ?? undefined,
          emergency_contact_name: questionnaire.emergency_contact_name ?? '',
          emergency_contact_phone: questionnaire.emergency_contact_phone ?? '',
          medical_notes: questionnaire.medical_notes ?? '',
          additional_data: questionnaire.additional_data ?? {},
        });
      } catch (error) {
        if (error instanceof ApiError && error.status !== 404) {
          setError(error.detail);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await upsertQuestionnaire({
        ...form,
        birth_date: form.birth_date || null,
        phone: String(form.phone || '').trim() || null,
        emergency_contact_name: String(form.emergency_contact_name || '').trim() || null,
        emergency_contact_phone: String(form.emergency_contact_phone || '').trim() || null,
        medical_notes: String(form.medical_notes || '').trim() || null,
      });
      setMessage('Анкета успешно сохранена.');
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось сохранить анкету');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>Анкета клиента</h1>
          <p>Эти данные используются перед началом подготовки и для сопровождения во время курса.</p>
        </div>
      </div>

      <SectionCard title="Персональные данные">
        {loading ? <div>Загрузка анкеты…</div> : null}
        {error ? <div className="alert alert--error">{error}</div> : null}
        {message ? <div className="alert alert--success">{message}</div> : null}

        <form className="form-grid" onSubmit={handleSubmit}>
          <label className="field">
            <span>Дата рождения</span>
            <input type="date" value={String(form.birth_date ?? '')} onChange={(event) => setForm((prev) => ({ ...prev, birth_date: event.target.value }))} />
          </label>
          <label className="field">
            <span>Телефон</span>
            <input value={String(form.phone ?? '')} onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))} />
          </label>
          <label className="field">
            <span>Рост, см</span>
            <input type="number" value={form.height_cm ?? ''} onChange={(event) => setForm((prev) => ({ ...prev, height_cm: event.target.value ? Number(event.target.value) : undefined }))} />
          </label>
          <label className="field">
            <span>Вес, кг</span>
            <input type="number" step="0.1" value={form.weight_kg ?? ''} onChange={(event) => setForm((prev) => ({ ...prev, weight_kg: event.target.value ? Number(event.target.value) : undefined }))} />
          </label>
          <label className="field">
            <span>Контакт для экстренной связи</span>
            <input value={String(form.emergency_contact_name ?? '')} onChange={(event) => setForm((prev) => ({ ...prev, emergency_contact_name: event.target.value }))} />
          </label>
          <label className="field">
            <span>Телефон экстренной связи</span>
            <input value={String(form.emergency_contact_phone ?? '')} onChange={(event) => setForm((prev) => ({ ...prev, emergency_contact_phone: event.target.value }))} />
          </label>
          <label className="field field--full">
            <span>Медицинские заметки</span>
            <textarea rows={4} value={String(form.medical_notes ?? '')} onChange={(event) => setForm((prev) => ({ ...prev, medical_notes: event.target.value }))} />
          </label>

          <div className="field field--full">
            <button className="button" type="submit" disabled={saving}>
              {saving ? 'Сохраняем…' : 'Сохранить анкету'}
            </button>
          </div>
        </form>
      </SectionCard>
    </div>
  );
}
