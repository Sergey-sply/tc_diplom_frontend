import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getWeekPlan, listEnrollments } from '../../api/client';
import { ApiError } from '../../api/http';
import { EmptyState } from '../../components/EmptyState';
import { SectionCard } from '../../components/SectionCard';
import { addDays, formatDate, formatDateInput, formatTimeRange, getWeekStart } from '../../lib/format';
import type { EnrollmentRead, PlanItemRead } from '../../types/api';

interface PlanLocationState {
  enrollmentCreated?: boolean;
  enrollmentExists?: boolean;
  courseName?: string;
}

export function ClientPlanPage() {
  const location = useLocation();
  const locationState = (location.state ?? null) as PlanLocationState | null;
  const initialWeek = getWeekStart(new Date());
  const [weekStart, setWeekStart] = useState<Date>(initialWeek);
  const [enrollments, setEnrollments] = useState<EnrollmentRead[]>([]);
  const [selectedEnrollmentId, setSelectedEnrollmentId] = useState<number | undefined>(undefined);
  const [plan, setPlan] = useState<PlanItemRead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load(enrollmentId?: number, nextWeekStart: Date = weekStart) {
    setLoading(true);
    setError(null);
    try {
      setPlan(await getWeekPlan(formatDateInput(nextWeekStart), enrollmentId));
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось загрузить недельное расписание');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void (async () => {
      try {
        const enrollmentsData = await listEnrollments();
        setEnrollments(enrollmentsData);
        const active = enrollmentsData.find((item) => item.status === 'active') ?? enrollmentsData[0];
        const enrollmentId = active?.id;
        setSelectedEnrollmentId(enrollmentId);
        await load(enrollmentId, weekStart);
      } catch (error) {
        setError(error instanceof ApiError ? error.detail : 'Не удалось загрузить план');
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const grouped = useMemo(() => {
    const groups = new Map<string, PlanItemRead[]>();
    for (const item of plan) {
      const dayKey = item.planned_starts_at.slice(0, 10);
      groups.set(dayKey, [...(groups.get(dayKey) ?? []), item]);
    }
    return Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [plan]);

  async function handleEnrollmentChange(value: string) {
    const parsed = value ? Number(value) : undefined;
    setSelectedEnrollmentId(parsed);
    await load(parsed, weekStart);
  }

  async function shiftWeek(days: number) {
    const nextWeek = addDays(weekStart, days);
    setWeekStart(nextWeek);
    await load(selectedEnrollmentId, nextWeek);
  }

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>Расписание на неделю</h1>
          <p>После записи на курс здесь появляется персональное недельное расписание клиента.</p>
        </div>
      </div>

      {locationState?.enrollmentCreated ? (
        <div className="alert alert--success">
          Вы успешно записаны на курс{locationState.courseName ? ` «${locationState.courseName}»` : ''}. Ниже показано ваше расписание на неделю.
        </div>
      ) : null}
      {locationState?.enrollmentExists ? (
        <div className="alert alert--warning">
          На этот курс у вас уже есть активная запись{locationState.courseName ? ` «${locationState.courseName}»` : ''}. Ниже показано текущее расписание.
        </div>
      ) : null}

      <SectionCard title="Параметры недели">
        <div className="grid grid--three">
          <label className="field field--compact">
            <span>Курс</span>
            <select value={selectedEnrollmentId ?? ''} onChange={(event) => void handleEnrollmentChange(event.target.value)}>
              <option value="">Все зачисления</option>
              {enrollments.map((item) => (
                <option key={item.id} value={item.id}>{item.course_name} #{item.id}</option>
              ))}
            </select>
          </label>
          <label className="field field--compact">
            <span>Неделя с</span>
            <input type="date" value={formatDateInput(weekStart)} onChange={(event) => { const next = new Date(event.target.value); setWeekStart(next); void load(selectedEnrollmentId, next); }} />
          </label>
          <div className="field field--compact actions-row actions-row--inline">
            <button className="button button--ghost" onClick={() => void shiftWeek(-7)}>← Предыдущая</button>
            <button className="button button--ghost" onClick={() => void shiftWeek(7)}>Следующая →</button>
          </div>
        </div>
      </SectionCard>

      {error ? <div className="alert alert--error">{error}</div> : null}
      {loading ? <div>Загрузка…</div> : null}
      {!loading && !plan.length ? <EmptyState title="На эту неделю занятий нет" description="После записи на курс ваши занятия появятся здесь автоматически. Можно также переключить неделю выше." /> : null}

      <SectionCard title="Неделя клиента">
        <div className="stack">
          {grouped.map(([day, items]) => (
            <div className="nested-card" key={day}>
              <div className="nested-card__header"><strong>{formatDate(day)}</strong></div>
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Время</th><th>Активность</th><th>Тренер</th><th>Статус</th></tr></thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.id}>
                        <td>{formatTimeRange(item.planned_starts_at, item.planned_ends_at)}</td>
                        <td><div>{item.step_title || item.activity_name}</div><div className="muted">{item.activity_name}</div></td>
                        <td>{item.trainer_name}</td>
                        <td><span className="pill">{item.attendance_status}</span></td>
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
