import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listArticles } from '../../api/content';
import { listCourses } from '../../api/catalog';
import { ApiError } from '../../api/http';
import { GlobalHeader } from '../../components/GlobalHeader';
import { formatDate } from '../../lib/format';
import type { ArticleRead, CourseShortRead } from '../../types/api';

export function HomePage() {
  const [courses, setCourses] = useState<CourseShortRead[]>([]);
  const [articles, setArticles] = useState<ArticleRead[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const [courseData, articleData] = await Promise.all([listCourses(), listArticles()]);
        setCourses(courseData.slice(0, 6));
        setArticles(articleData.slice(0, 6));
      } catch (error) {
        setError(error instanceof ApiError ? error.detail : 'Не удалось загрузить главную страницу');
      }
    })();
  }, []);

  return (
    <div className="marketing-page">
      <GlobalHeader />
      <section className="hero hero--single">
        <div>
          <span className="badge">Набор на подготовительные программы</span>
          <h1>Курсы подготовки, расписание на неделю и единое рабочее место для клиента, тренера и администратора</h1>
          <p>
            Клиент видит актуальные курсы и свое расписание на неделю. Тренер работает со своими днями и клиентами.
            Администратор управляет курсами, сущностями, статьями и недельной сеткой занятий.
          </p>
          <div className="hero__actions">
            <Link className="button" to="/courses">Актуальные курсы</Link>
            <Link className="button button--ghost" to="/register">Создать аккаунт</Link>
          </div>
        </div>
      </section>

      <div className="marketing-section-wrap">
        {error ? <div className="alert alert--error">{error}</div> : null}
        <section className="marketing-section">
          <div className="section-heading">
            <div>
              <h2>Актуальные курсы</h2>
              <p>Можно изучить программу и сразу подать заявку на обучение.</p>
            </div>
            <Link to="/courses" className="button button--ghost">Все курсы</Link>
          </div>
          <div className="grid-cards">
            {courses.map((course) => (
              <article key={course.id} className="marketing-card">
                <div className="badge">{course.session_count} занятий</div>
                <h3>{course.name}</h3>
                <p>{course.description || 'Описание будет добавлено администратором.'}</p>
                <Link to={`/courses/${course.id}`} className="button button--ghost">Открыть курс</Link>
              </article>
            ))}
          </div>
        </section>

        <section className="marketing-section">
          <div className="section-heading">
            <div>
              <h2>Статьи и материалы</h2>
              <p>Базу знаний можно пополнять из кабинета администратора.</p>
            </div>
          </div>
          <div className="grid-cards">
            {articles.map((article) => (
              <article key={article.id} className="marketing-card">
                <div className="muted">{formatDate(article.published_at ?? article.created)}</div>
                <h3>{article.title}</h3>
                <p>{article.summary || article.content.slice(0, 180) + '…'}</p>
                <Link to={`/articles/${article.id}`} className="button button--ghost">Читать</Link>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
