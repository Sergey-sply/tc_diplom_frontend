import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getArticle } from '../../api/content';
import { ApiError } from '../../api/http';
import { GlobalHeader } from '../../components/GlobalHeader';
import { formatDate } from '../../lib/format';
import type { ArticleRead } from '../../types/api';

export function ArticlePage() {
  const { articleId } = useParams();
  const [article, setArticle] = useState<ArticleRead | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!articleId) return;
    void (async () => {
      try {
        setArticle(await getArticle(Number(articleId)));
      } catch (error) {
        setError(error instanceof ApiError ? error.detail : 'Не удалось открыть статью');
      }
    })();
  }, [articleId]);

  return (
    <div className="public-page">
      <GlobalHeader />
      <div className="page-content page-content--public">
        {error ? <div className="alert alert--error">{error}</div> : null}
        {!article ? <div>Загрузка…</div> : (
          <article className="card article-view">
            <div className="card__body">
              <Link to="/" className="muted">← На главную</Link>
              <div className="muted">{formatDate(article.published_at ?? article.created)}</div>
              <h1>{article.title}</h1>
              {article.summary ? <p className="article-view__summary">{article.summary}</p> : null}
              <div className="article-view__content">{article.content}</div>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
