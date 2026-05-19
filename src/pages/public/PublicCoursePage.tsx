import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getCourse } from '../../api/catalog';
import { createEnrollment } from '../../api/client';
import { ApiError } from '../../api/http';
import { GlobalHeader } from '../../components/GlobalHeader';
import { useAuth } from '../../hooks/useAuth';
import { formatDateInput, getWeekStart } from '../../lib/format';
import type { CourseRead } from '../../types/api';

export function PublicCoursePage() {
  const { courseId } = useParams();
  const { hasRole, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState<CourseRead | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [startDate, setStartDate] = useState(formatDateInput(getWeekStart(new Date())));

  useEffect(() => {
    if (!courseId) return;
    void (async () => {
      try {
        setCourse(await getCourse(Number(courseId)));
      } catch (error) {
        setError(error instanceof ApiError ? error.detail : 'Не удалось загрузить курс');
      }
    })();
  }, [courseId]);

  async function handleEnroll() {
    if (!course) return;
    if (!isAuthenticated || !hasRole('client')) {
      navigate('/login');
      return;
    }
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      await createEnrollment({ course_id: course.id, start_date: startDate });
      setMessage('Вы успешно записаны на курс. Открываем ваше недельное расписание.');
      navigate('/app/client/plan', { replace: true });
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось записаться на курс');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="public-page">
      <GlobalHeader />
      <div className="page-content page-content--public">
        {!course ? <div>Загрузка…</div> : (
          <div className="page-stack">
            <div className="page-header">
              <div>
                <div className="badge">{course.session_count} занятий</div>
                <h1>{course.name}</h1>
                <p>{course.description || 'Описание курса будет добавлено позже.'}</p>
              </div>
            </div>
            {error ? <div className="alert alert--error">{error}</div> : null}
            {message ? <div className="alert alert--success">{message}</div> : null}
            <section className="card">
              <div className="card__header"><h2>Запись на курс</h2></div>
              <div className="card__body form-grid">
                <label className="field">
                  <span>Начать подбор расписания с даты</span>
                  <input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} />
                </label>
                <div className="field field--full actions-row actions-row--inline">
                  <button className="button" type="button" onClick={() => void handleEnroll()} disabled={loading}>
                    {loading ? 'Записываем…' : 'Записаться на курс'}
                  </button>
                  <Link to="/courses" className="button button--ghost">Назад к курсам</Link>
                </div>
              </div>
            </section>
            <section className="card">
              <div className="card__header"><h2>План занятий курса</h2></div>
              <div className="card__body">
                <ol className="ordered-list">
                  {course.steps.map((step) => (
                    <li key={step.id}>
                      <strong>{step.title || step.activity_name}</strong>
                      <div className="muted">Активность: {step.activity_name}</div>
                      {step.notes ? <div>{step.notes}</div> : null}
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
