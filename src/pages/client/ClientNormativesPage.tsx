import { useEffect, useMemo, useState } from 'react';
import { getNormatives, listEnrollments } from '../../api/client';
import { ApiError } from '../../api/http';
import { EmptyState } from '../../components/EmptyState';
import { SectionCard } from '../../components/SectionCard';
import { formatDateTime } from '../../lib/format';
import type { EnrollmentRead, NormativeHistoryPoint } from '../../types/api';

export function ClientNormativesPage() {
  const [enrollments, setEnrollments] = useState<EnrollmentRead[]>([]);
  const [courseId, setCourseId] = useState<number | undefined>(undefined);
  const [items, setItems] = useState<NormativeHistoryPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const enrollmentsData = await listEnrollments();
        setEnrollments(enrollmentsData);
        const course = enrollmentsData[0]?.course_id;
        setCourseId(course);
        setItems(await getNormatives(course));
      } catch (error) {
        setError(error instanceof ApiError ? error.detail : 'Не удалось загрузить нормативы');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function handleCourseChange(value: string) {
    const parsed = value ? Number(value) : undefined;
    setCourseId(parsed);
    setLoading(true);
    setError(null);
    try {
      setItems(await getNormatives(parsed));
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось загрузить нормативы');
    } finally {
      setLoading(false);
    }
  }

  const grouped = useMemo(() => {
    return items.reduce<Record<string, NormativeHistoryPoint[]>>((acc, item) => {
      const key = item.normative_name;
      acc[key] ??= [];
      acc[key].push(item);
      return acc;
    }, {});
  }, [items]);

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>Динамика нормативов</h1>
          <p>История результатов по курсу с разбивкой по каждому нормативу.</p>
        </div>
      </div>

      <SectionCard title="Фильтр">
        <label className="field field--compact">
          <span>Курс</span>
          <select value={courseId ?? ''} onChange={(event) => void handleCourseChange(event.target.value)}>
            <option value="">Все курсы</option>
            {enrollments.map((item) => (
              <option key={item.id} value={item.course_id}>
                {item.course_name}
              </option>
            ))}
          </select>
        </label>
      </SectionCard>

      {error ? <div className="alert alert--error">{error}</div> : null}
      {loading ? <div>Загрузка…</div> : null}
      {!loading && !items.length ? <EmptyState title="Истории еще нет" description="Когда тренер внесет результаты нормативов, они появятся здесь." /> : null}

      {Object.entries(grouped).map(([normativeName, points]) => (
        <SectionCard key={normativeName} title={normativeName}>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Дата</th>
                  <th>Курс</th>
                  <th>Значение</th>
                  <th>Статус</th>
                </tr>
              </thead>
              <tbody>
                {points.map((point) => (
                  <tr key={`${point.plan_item_id}-${point.normative_id}-${point.recorded_at}`}>
                    <td>{formatDateTime(point.recorded_at)}</td>
                    <td>{point.course_name}</td>
                    <td>{point.numeric_value ?? point.text_value ?? '—'} {point.unit ?? ''}</td>
                    <td>{point.passed == null ? '—' : point.passed ? 'Сдан' : 'Не сдан'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      ))}
    </div>
  );
}
