import { useEffect, useMemo, useState } from 'react';
import {
  createWeeklySlot,
  deleteWeeklySlot,
  duplicateWeekSchedule,
  listActivities,
  listTrainers,
  listWeeklySchedule,
} from '../../api/admin';
import { ApiError } from '../../api/http';
import { EmptyState } from '../../components/EmptyState';
import { SectionCard } from '../../components/SectionCard';
import { addDays, formatDate, formatDateInput, formatNaiveDateTime, formatTimeRange, getWeekStart } from '../../lib/format';
import type { ActivityRead, TrainerRead, TrainingSlotRead, WeeklyScheduleSlotCreate } from '../../types/api';

function startOfTodayTime(value: string, baseDate: string) {
  return new Date(`${baseDate}T${value}:00`);
}

export function AdminWeeklySchedulePage() {
  const initialWeek = formatDateInput(getWeekStart(new Date()));
  const [weekStart, setWeekStart] = useState(initialWeek);
  const [copyTargetWeek, setCopyTargetWeek] = useState(formatDateInput(addDays(new Date(initialWeek), 7)));
  const [activities, setActivities] = useState<ActivityRead[]>([]);
  const [trainers, setTrainers] = useState<TrainerRead[]>([]);
  const [slots, setSlots] = useState<TrainingSlotRead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [form, setForm] = useState({
    date: initialWeek,
    activity_id: 0,
    trainer_id: 0,
    start_time: '08:00',
    end_time: '09:00',
    capacity: '',
  });

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [weekSlots, activitiesData, trainersData] = await Promise.all([
        listWeeklySchedule(weekStart),
        listActivities(),
        listTrainers(),
      ]);
      setSlots(weekSlots);
      setActivities(activitiesData);
      setTrainers(trainersData);
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось загрузить недельное расписание');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekStart]);

  const grouped = useMemo(() => {
    const groups = new Map<string, TrainingSlotRead[]>();
    for (const slot of slots) {
      const dayKey = slot.starts_at.slice(0, 10);
      groups.set(dayKey, [...(groups.get(dayKey) ?? []), slot]);
    }
    return Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [slots]);

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      const payload: WeeklyScheduleSlotCreate = {
        activity_id: Number(form.activity_id),
        trainer_id: Number(form.trainer_id),
        starts_at: formatNaiveDateTime(startOfTodayTime(form.start_time, form.date)),
        ends_at: formatNaiveDateTime(startOfTodayTime(form.end_time, form.date)),
        capacity: form.capacity ? Number(form.capacity) : null,
        status: 'open',
      };
      await createWeeklySlot(payload);
      setMessage('Слот добавлен в недельное расписание.');
      await load();
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось создать слот');
    }
  }

  async function handleDuplicate() {
    setError(null);
    setMessage(null);
    try {
      const result = await duplicateWeekSchedule({
        source_week_start: weekStart,
        target_week_start: copyTargetWeek,
      });
      setMessage(`Продублировано: ${result.created_count}, пропущено из-за конфликтов: ${result.skipped_count}.`);
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось продублировать неделю');
    }
  }

  async function handleDelete(slotId: number) {
    setError(null);
    setMessage(null);
    try {
      await deleteWeeklySlot(slotId);
      setMessage('Слот удален.');
      await load();
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось удалить слот');
    }
  }

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>Расписание недели</h1>
          <p>Администратор вручную заполняет реальную сетку недели, а потом может продублировать ее на следующую.</p>
        </div>
      </div>

      {error ? <div className="alert alert--error">{error}</div> : null}
      {message ? <div className="alert alert--success">{message}</div> : null}

      <div className="grid grid--two-admin">
        <SectionCard title="Неделя" actions={<button className="button button--small" onClick={() => void load()}>Обновить</button>}>
          <div className="form-grid">
            <label className="field">
              <span>Начало недели</span>
              <input type="date" value={weekStart} onChange={(event) => setWeekStart(event.target.value)} />
            </label>
            <label className="field">
              <span>Копия в неделю</span>
              <input type="date" value={copyTargetWeek} onChange={(event) => setCopyTargetWeek(event.target.value)} />
            </label>
            <div className="field field--full">
              <button className="button" type="button" onClick={() => void handleDuplicate()}>
                Продублировать неделю
              </button>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Добавить слот">
          <form className="form-grid" onSubmit={handleCreate}>
            <label className="field">
              <span>Дата</span>
              <input type="date" value={form.date} onChange={(event) => setForm((prev) => ({ ...prev, date: event.target.value }))} />
            </label>
            <label className="field">
              <span>Активность</span>
              <select value={form.activity_id} onChange={(event) => setForm((prev) => ({ ...prev, activity_id: Number(event.target.value) }))}>
                <option value={0}>Выберите активность</option>
                {activities.map((activity) => <option key={activity.id} value={activity.id}>{activity.name}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Тренер</span>
              <select value={form.trainer_id} onChange={(event) => setForm((prev) => ({ ...prev, trainer_id: Number(event.target.value) }))}>
                <option value={0}>Выберите тренера</option>
                {trainers.map((trainer) => <option key={trainer.id} value={trainer.id}>{trainer.last_name} {trainer.first_name}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Начало</span>
              <input type="time" value={form.start_time} onChange={(event) => setForm((prev) => ({ ...prev, start_time: event.target.value }))} />
            </label>
            <label className="field">
              <span>Конец</span>
              <input type="time" value={form.end_time} onChange={(event) => setForm((prev) => ({ ...prev, end_time: event.target.value }))} />
            </label>
            <label className="field">
              <span>Вместимость</span>
              <input value={form.capacity} onChange={(event) => setForm((prev) => ({ ...prev, capacity: event.target.value }))} placeholder="если пусто — из активности" />
            </label>
            <div className="field field--full">
              <button className="button" type="submit">Добавить слот</button>
            </div>
          </form>
        </SectionCard>
      </div>

      <SectionCard title="Сетка недели">
        {loading ? <div>Загрузка…</div> : null}
        {!loading && !grouped.length ? <EmptyState title="Неделя пустая" description="Добавь слоты вручную или продублируй расписание из другой недели." /> : null}
        <div className="stack">
          {grouped.map(([day, daySlots]) => (
            <div className="nested-card" key={day}>
              <div className="nested-card__header">
                <strong>{formatDate(day)}</strong>
              </div>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Время</th>
                      <th>Активность</th>
                      <th>Тренер</th>
                      <th>Группа</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {daySlots.map((slot) => (
                      <tr key={slot.id}>
                        <td>{formatTimeRange(slot.starts_at, slot.ends_at)}</td>
                        <td>{slot.activity_name}</td>
                        <td>{slot.trainer_name}</td>
                        <td>{slot.current_load} / {slot.capacity}</td>
                        <td><button className="button button--small button--ghost" onClick={() => void handleDelete(slot.id)}>Удалить</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
