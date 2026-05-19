import { useEffect, useState } from 'react';
import { listActivities, listAdminCourses, listNormatives, listTrainers } from '../../api/admin';
import { listAdminArticles } from '../../api/content';
import { ApiError } from '../../api/http';
import { SectionCard } from '../../components/SectionCard';
import { StatCard } from '../../components/StatCard';

export function AdminDashboardPage() {
  const [stats, setStats] = useState({ activities: 0, courses: 0, normatives: 0, trainers: 0, articles: 0 });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const [activities, courses, normatives, trainers, articles] = await Promise.all([
          listActivities(),
          listAdminCourses(),
          listNormatives(),
          listTrainers(),
          listAdminArticles(),
        ]);
        setStats({ activities: activities.length, courses: courses.length, normatives: normatives.length, trainers: trainers.length, articles: articles.length });
      } catch (error) {
        setError(error instanceof ApiError ? error.detail : 'Не удалось загрузить кабинет администратора');
      }
    })();
  }, []);

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>Кабинет администратора</h1>
          <p>Управление справочниками, недельной сеткой расписания, статьями и ролями персонала.</p>
        </div>
      </div>
      {error ? <div className="alert alert--error">{error}</div> : null}
      <div className="stats-grid">
        <StatCard label="Активности" value={stats.activities} />
        <StatCard label="Курсы" value={stats.courses} />
        <StatCard label="Нормативы" value={stats.normatives} />
        <StatCard label="Тренеры" value={stats.trainers} />
        <StatCard label="Статьи" value={stats.articles} />
      </div>
      <SectionCard title="Как работать дальше">
        <ul className="ordered-list">
          <li>Заполнить справочники активностей и нормативов.</li>
          <li>Собрать курсы как последовательность занятий.</li>
          <li>Создать расписание недели и дублировать его по мере необходимости.</li>
          <li>Публиковать статьи и следить за уведомлениями пользователей.</li>
        </ul>
      </SectionCard>
    </div>
  );
}
