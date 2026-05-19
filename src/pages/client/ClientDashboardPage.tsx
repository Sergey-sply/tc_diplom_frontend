import { useEffect, useState } from 'react';
import { getClientProfile, getWeekPlan, listEnrollments } from '../../api/client';
import { ApiError } from '../../api/http';
import { SectionCard } from '../../components/SectionCard';
import { StatCard } from '../../components/StatCard';
import { formatDateInput, formatDateTime, getWeekStart } from '../../lib/format';
import type { ClientProfileRead, EnrollmentRead, PlanItemRead } from '../../types/api';

export function ClientDashboardPage() {
  const [profile, setProfile] = useState<ClientProfileRead | null>(null);
  const [enrollments, setEnrollments] = useState<EnrollmentRead[]>([]);
  const [weekPlan, setWeekPlan] = useState<PlanItemRead[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const weekStart = formatDateInput(getWeekStart(new Date()));
        const [profileData, enrollmentsData, weekData] = await Promise.all([getClientProfile(), listEnrollments(), getWeekPlan(weekStart)]);
        setProfile(profileData);
        setEnrollments(enrollmentsData);
        setWeekPlan(weekData);
      } catch (error) {
        setError(error instanceof ApiError ? error.detail : 'Не удалось загрузить кабинет клиента');
      }
    })();
  }, []);

  const activeCourses = profile?.active_courses ?? [];

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>Кабинет клиента</h1>
          <p>Здесь видно ваши активные курсы, ближайшие занятия и уведомления на сайте.</p>
        </div>
      </div>
      {error ? <div className="alert alert--error">{error}</div> : null}
      <div className="stats-grid">
        <StatCard label="Активных курсов" value={activeCourses.length} hint={activeCourses.join(', ') || 'Нет активных курсов'} />
        <StatCard label="Всего зачислений" value={enrollments.length} hint="История обучения" />
        <StatCard label="Занятий на этой неделе" value={weekPlan.length} hint="Ваше недельное расписание" />
      </div>
      <SectionCard title="Ближайшие занятия">
        {!weekPlan.length ? <div className="muted">На выбранной неделе занятий пока нет.</div> : (
          <div className="list-stack">
            {weekPlan.slice(0, 5).map((item) => (
              <div className="list-item" key={item.id}>
                <div>
                  <strong>{item.step_title || item.activity_name}</strong>
                  <div className="muted">{item.activity_name} · {item.trainer_name}</div>
                </div>
                <div className="list-item__meta">{formatDateTime(item.planned_starts_at)}</div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
