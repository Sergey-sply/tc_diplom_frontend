import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listCourses } from '../../api/catalog';
import { ApiError } from '../../api/http';
import { GlobalHeader } from '../../components/GlobalHeader';
import { EmptyState } from '../../components/EmptyState';
import type { CourseShortRead } from '../../types/api';

export function PublicCoursesPage() {
  const [courses, setCourses] = useState<CourseShortRead[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        setCourses(await listCourses());
      } catch (error) {
        setError(error instanceof ApiError ? error.detail : 'Не удалось загрузить курсы');
      }
    })();
  }, []);

  return (
    <div className="public-page">
      <GlobalHeader />
      <div className="page-content page-content--public">
        <div className="page-header">
          <div>
            <h1>Все курсы</h1>
            <p>Выберите направление подготовки и посмотрите, какие занятия входят в курс.</p>
          </div>
        </div>
        {error ? <div className="alert alert--error">{error}</div> : null}
        {!courses.length ? <EmptyState title="Курсов пока нет" description="Когда администратор опубликует курсы, они появятся здесь." /> : null}
        <div className="grid-cards">
          {courses.map((course) => (
            <article className="marketing-card" key={course.id}>
              <div className="badge">{course.session_count} занятий</div>
              <h3>{course.name}</h3>
              <p>{course.description || 'Описание будет доступно позже.'}</p>
              <Link className="button" to={`/courses/${course.id}`}>Открыть курс</Link>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
