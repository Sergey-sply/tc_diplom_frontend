import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getNormativesCatalog, getTrainerWeekSchedule, markAttendance, recordNormatives } from '../../api/trainer';
import { ApiError } from '../../api/http';
import { EmptyState } from '../../components/EmptyState';
import { SectionCard } from '../../components/SectionCard';
import { addDays, formatDate, formatDateInput, formatTimeRange, getWeekStart } from '../../lib/format';
import type { NormativeRead, NormativeValueInput, TrainerWeekSlotRead } from '../../types/api';

export function TrainerSlotsPage() {
  const [weekStart, setWeekStart] = useState<Date>(getWeekStart(new Date()));
  const [slots, setSlots] = useState<TrainerWeekSlotRead[]>([]);
  const [normatives, setNormatives] = useState<NormativeRead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [normativeForm, setNormativeForm] = useState({ client_id: '', normative_id: '', numeric_value: '', text_value: '', passed: 'true', notes: '' });

  async function load(nextWeekStart: Date = weekStart) {
    setLoading(true);
    setError(null);
    try {
      const [slotsData, normativesData] = await Promise.all([
        getTrainerWeekSchedule(formatDateInput(nextWeekStart)),
        getNormativesCatalog(),
      ]);
      setSlots(slotsData);
      setNormatives(normativesData);
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось загрузить неделю тренера');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const grouped = useMemo(() => {
    const groups = new Map<string, TrainerWeekSlotRead[]>();
    for (const slot of slots) {
      const dayKey = slot.starts_at.slice(0, 10);
      groups.set(dayKey, [...(groups.get(dayKey) ?? []), slot]);
    }
    return Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [slots]);

  async function shiftWeek(days: number) {
    const nextWeek = addDays(weekStart, days);
    setWeekStart(nextWeek);
    await load(nextWeek);
  }

  async function handleAttendance(planItemId: number, attendanceStatus: string) {
    setError(null);
    setMessage(null);
    try {
      await markAttendance(planItemId, { attendance_status: attendanceStatus });
      setMessage('Посещаемость обновлена.');
      await load();
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось отметить посещаемость');
    }
  }

  async function handleNormativeSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setError(null);

    const result: NormativeValueInput = {
      normative_id: Number(normativeForm.normative_id),
      numeric_value: normativeForm.numeric_value ? Number(normativeForm.numeric_value) : null,
      text_value: normativeForm.text_value || null,
      passed: normativeForm.passed === 'true',
    };

    try {
      await recordNormatives({
        client_id: Number(normativeForm.client_id),
        notes: normativeForm.notes || null,
        results: [result],
      });
      setMessage('Результат норматива сохранен.');
      setNormativeForm({ client_id: '', normative_id: '', numeric_value: '', text_value: '', passed: 'true', notes: '' });
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось сохранить норматив');
    }
  }

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>Расписание тренера по дням</h1>
          <p>Открой день, посмотри занятия и перейди в карточку клиента прямо из слота.</p>
        </div>
      </div>

      {error ? <div className="alert alert--error">{error}</div> : null}
      {message ? <div className="alert alert--success">{message}</div> : null}

      <SectionCard title="Выбор недели">
        <div className="grid grid--three">
          <label className="field field--compact">
            <span>Неделя с</span>
            <input type="date" value={formatDateInput(weekStart)} onChange={(event) => { const next = new Date(event.target.value); setWeekStart(next); void load(next); }} />
          </label>
          <div className="field field--compact actions-row actions-row--inline">
            <button className="button button--ghost" onClick={() => void shiftWeek(-7)}>← Предыдущая</button>
            <button className="button button--ghost" onClick={() => void shiftWeek(7)}>Следующая →</button>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Дни недели">
        {loading ? <div>Загрузка…</div> : null}
        {!loading && !slots.length ? <EmptyState title="На неделю слотов нет" description="Когда администратор заполнит расписание, здесь появятся занятия." /> : null}
        <div className="stack">
          {grouped.map(([day, daySlots]) => (
            <div className="nested-card" key={day}>
              <div className="nested-card__header"><strong>{formatDate(day)}</strong></div>
              {daySlots.map((slot) => (
                <div key={slot.id} className="nested-card nested-card--soft">
                  <div className="nested-card__header">
                    <div>
                      <strong>{slot.activity_name}</strong>
                      <div className="muted">{formatTimeRange(slot.starts_at, slot.ends_at)} · {slot.current_load} / {slot.capacity}</div>
                    </div>
                  </div>
                  {!slot.attendees.length ? <div className="muted">На этот слот пока никто не назначен.</div> : (
                    <div className="table-wrap">
                      <table className="table">
                        <thead><tr><th>Клиент</th><th>Курс</th><th>Статус</th><th>Действия</th></tr></thead>
                        <tbody>
                          {slot.attendees.map((attendee) => (
                            <tr key={attendee.plan_item_id}>
                              <td>
                                <Link className="text-link" to={`/app/trainer/clients/${attendee.client_id}`}>{attendee.client_name}</Link>
                                <div className="muted">ID {attendee.client_id}</div>
                              </td>
                              <td>{attendee.course_name}</td>
                              <td><span className="pill">{attendee.attendance_status}</span></td>
                              <td>
                                <div className="actions-row actions-row--inline">
                                  <button className="button button--small" onClick={() => void handleAttendance(attendee.plan_item_id, 'attended')}>Посетил</button>
                                  <button className="button button--small button--ghost" onClick={() => void handleAttendance(attendee.plan_item_id, 'missed')}>Пропуск</button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Заполнить нормативы">
        <form className="form-grid" onSubmit={handleNormativeSubmit}>
          <label className="field">
            <span>ID клиента</span>
            <input value={normativeForm.client_id} onChange={(event) => setNormativeForm((prev) => ({ ...prev, client_id: event.target.value }))} required />
          </label>
          <label className="field">
            <span>Норматив</span>
            <select value={normativeForm.normative_id} onChange={(event) => setNormativeForm((prev) => ({ ...prev, normative_id: event.target.value }))} required>
              <option value="">Выберите норматив</option>
              {normatives.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label className="field"><span>Числовое значение</span><input value={normativeForm.numeric_value} onChange={(event) => setNormativeForm((prev) => ({ ...prev, numeric_value: event.target.value }))} /></label>
          <label className="field"><span>Текстовое значение</span><input value={normativeForm.text_value} onChange={(event) => setNormativeForm((prev) => ({ ...prev, text_value: event.target.value }))} /></label>
          <label className="field"><span>Результат</span><select value={normativeForm.passed} onChange={(event) => setNormativeForm((prev) => ({ ...prev, passed: event.target.value }))}><option value="true">Сдал</option><option value="false">Не сдал</option></select></label>
          <label className="field field--full"><span>Комментарий</span><textarea rows={2} value={normativeForm.notes} onChange={(event) => setNormativeForm((prev) => ({ ...prev, notes: event.target.value }))} /></label>
          <div className="field field--full"><button className="button" type="submit">Сохранить результат</button></div>
        </form>
      </SectionCard>
    </div>
  );
}
