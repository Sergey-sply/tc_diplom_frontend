import { useEffect, useState } from 'react';
import { createCourse, getAdminCourse, listActivities, listAdminCourses } from '../../api/admin';
import { ApiError } from '../../api/http';
import { SectionCard } from '../../components/SectionCard';
import type { ActivityRead, CourseCreate, CourseRead, CourseShortRead } from '../../types/api';

const initialForm: CourseCreate = {
  name: '',
  description: '',
  is_active: true,
  steps: [
    {
      activity_id: 0,
      title: '',
      notes: '',
    },
  ],
};

export function AdminCoursesPage() {
  const [courses, setCourses] = useState<CourseShortRead[]>([]);
  const [activities, setActivities] = useState<ActivityRead[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<CourseRead | null>(null);
  const [form, setForm] = useState<CourseCreate>(initialForm);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function loadCatalog() {
    try {
      const [coursesData, activitiesData] = await Promise.all([listAdminCourses(), listActivities()]);
      setCourses(coursesData);
      setActivities(activitiesData);
      if (!selectedCourse && coursesData[0]) {
        setSelectedCourse(await getAdminCourse(coursesData[0].id));
      }
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось загрузить каталог курсов');
    }
  }

  useEffect(() => {
    void loadCatalog();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function updateStep(index: number, patch: Partial<CourseCreate['steps'][number]>) {
    setForm((prev) => ({
      ...prev,
      steps: prev.steps.map((step, stepIndex) => (stepIndex === index ? { ...step, ...patch } : step)),
    }));
  }

  async function handleSelectCourse(courseId: number) {
    try {
      setSelectedCourse(await getAdminCourse(courseId));
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось загрузить курс');
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      const normalized: CourseCreate = {
        ...form,
        description: form.description || null,
        steps: form.steps.filter((step) => step.activity_id > 0),
      };
      await createCourse(normalized);
      setMessage('Курс создан. Количество занятий определяется числом шагов.');
      setForm(initialForm);
      await loadCatalog();
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось создать курс');
    }
  }

  return (
    <div className="page-stack">
      <div className="page-header"><div><h1>Курсы</h1><p>Каждый курс состоит из последовательности занятий. Добавьте шаги курса и сохраните.</p></div></div>
      {error ? <div className="alert alert--error">{error}</div> : null}
      {message ? <div className="alert alert--success">{message}</div> : null}

      <div className="grid grid--two-admin">
        <SectionCard title="Создать курс">
          <form className="form-grid" onSubmit={handleSubmit}>
            <label className="field field--full"><span>Название</span><input value={form.name} onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))} required /></label>
            <label className="field field--full"><span>Описание</span><textarea rows={3} value={form.description ?? ''} onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))} /></label>
            <label className="checkbox-field"><input type="checkbox" checked={Boolean(form.is_active)} onChange={(event) => setForm((prev) => ({ ...prev, is_active: event.target.checked }))} /> Курс активен</label>

            <div className="field field--full">
              <span className="field__label">Шаги курса</span>
              <div className="stack">
                {form.steps.map((step, index) => (
                  <div className="nested-card" key={`step-${index}`}>
                    <div className="nested-card__header">
                      <strong>Шаг {index + 1}</strong>
                      <button type="button" className="button button--small button--ghost" onClick={() => setForm((prev) => ({ ...prev, steps: prev.steps.filter((_, i) => i !== index) }))}>
                        Удалить
                      </button>
                    </div>
                    <div className="grid grid--two">
                      <label className="field">
                        <span>Активность</span>
                        <select value={step.activity_id} onChange={(event) => updateStep(index, { activity_id: Number(event.target.value) })}>
                          <option value={0}>Выберите активность</option>
                          {activities.map((activity) => (
                            <option key={activity.id} value={activity.id}>{activity.name}</option>
                          ))}
                        </select>
                      </label>
                      <label className="field">
                        <span>Название шага</span>
                        <input value={step.title ?? ''} onChange={(event) => updateStep(index, { title: event.target.value })} placeholder="Например: Сдача нормативов" />
                      </label>
                    </div>
                    <label className="field field--full">
                      <span>Комментарий</span>
                      <textarea rows={2} value={step.notes ?? ''} onChange={(event) => updateStep(index, { notes: event.target.value })} />
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="field field--full actions-row">
              <button type="button" className="button button--ghost" onClick={() => setForm((prev) => ({ ...prev, steps: [...prev.steps, { activity_id: 0, title: '', notes: '' }] }))}>
                Добавить шаг
              </button>
              <button className="button" type="submit">Сохранить курс</button>
            </div>
          </form>
        </SectionCard>

        <SectionCard title="Список курсов">
          <div className="list-stack">
            {courses.map((course) => (
              <button key={course.id} className={selectedCourse?.id === course.id ? 'list-item list-item--active' : 'list-item'} onClick={() => void handleSelectCourse(course.id)}>
                <div>
                  <strong>{course.name}</strong>
                  <div className="muted">{course.session_count} занятий</div>
                </div>
                <span className="pill">{course.is_active ? 'active' : 'inactive'}</span>
              </button>
            ))}
          </div>
        </SectionCard>
      </div>

      {selectedCourse ? (
        <SectionCard title={`Курс: ${selectedCourse.name}`}>
          <p>{selectedCourse.description || 'Описание не заполнено.'}</p>
          <div className="generated-list"><span className="pill">Всего занятий: {selectedCourse.session_count}</span></div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>#</th><th>Активность</th><th>Название шага</th><th>Комментарий</th></tr></thead>
              <tbody>
                {selectedCourse.steps.map((step) => (
                  <tr key={step.id}>
                    <td>{step.sequence_no}</td>
                    <td>{step.activity_name}</td>
                    <td>{step.title || '—'}</td>
                    <td>{step.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      ) : null}
    </div>
  );
}
