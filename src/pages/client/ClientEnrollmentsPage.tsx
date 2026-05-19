import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listEnrollments } from '../../api/client';
import { ApiError } from '../../api/http';
import { EmptyState } from '../../components/EmptyState';
import { SectionCard } from '../../components/SectionCard';
import { formatDate } from '../../lib/format';
import type { EnrollmentRead } from '../../types/api';

export function ClientEnrollmentsPage() {
  const [items, setItems] = useState<EnrollmentRead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        setItems(await listEnrollments());
      } catch (error) {
        setError(error instanceof ApiError ? error.detail : 'Не удалось загрузить зачисления');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>Мои курсы</h1>
          <p>Все записи пользователя на курсы и их статус.</p>
        </div>
        <Link className="button button--ghost" to="/courses">
          Выбрать еще курс
        </Link>
      </div>

      {error ? <div className="alert alert--error">{error}</div> : null}
      {loading ? <div>Загрузка…</div> : null}
      {!loading && !items.length ? <EmptyState title="Записей на курс пока нет" description="Откройте каталог и запишитесь на интересующий курс." /> : null}

      <div className="grid grid--cards">
        {items.map((item) => (
          <SectionCard key={item.id} title={item.course_name}>
            <div className="meta-list meta-list--column">
              <span>ID зачисления: {item.id}</span>
              <span>Статус: {item.status}</span>
              <span>Старт: {formatDate(item.start_date)}</span>
              <span>Окончание: {formatDate(item.end_date)}</span>
            </div>
          </SectionCard>
        ))}
      </div>
    </div>
  );
}
