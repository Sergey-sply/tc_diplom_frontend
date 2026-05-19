import { useEffect, useState } from 'react';
import { createArticle, listAdminArticles, updateArticle } from '../../api/content';
import { ApiError } from '../../api/http';
import { SectionCard } from '../../components/SectionCard';
import type { ArticleRead } from '../../types/api';

const emptyForm = { title: '', summary: '', content: '', is_published: false };

export function AdminArticlesPage() {
  const [articles, setArticles] = useState<ArticleRead[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    setArticles(await listAdminArticles());
  }

  useEffect(() => {
    void (async () => {
      try {
        await load();
      } catch (error) {
        setError(error instanceof ApiError ? error.detail : 'Не удалось загрузить статьи');
      }
    })();
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      if (editingId) {
        await updateArticle(editingId, form);
        setMessage('Статья обновлена.');
      } else {
        await createArticle(form);
        setMessage('Статья создана.');
      }
      setForm(emptyForm);
      setEditingId(null);
      await load();
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось сохранить статью');
    }
  }

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>Статьи</h1>
          <p>Главная страница берет отсюда полезные материалы и новости центра.</p>
        </div>
      </div>
      {error ? <div className="alert alert--error">{error}</div> : null}
      {message ? <div className="alert alert--success">{message}</div> : null}
      <SectionCard title={editingId ? 'Редактировать статью' : 'Новая статья'}>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label className="field field--full"><span>Заголовок</span><input value={form.title} onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))} required /></label>
          <label className="field field--full"><span>Краткое описание</span><textarea rows={3} value={form.summary} onChange={(e) => setForm((prev) => ({ ...prev, summary: e.target.value }))} /></label>
          <label className="field field--full"><span>Содержимое</span><textarea rows={8} value={form.content} onChange={(e) => setForm((prev) => ({ ...prev, content: e.target.value }))} required /></label>
          <label className="field checkbox-field"><input type="checkbox" checked={form.is_published} onChange={(e) => setForm((prev) => ({ ...prev, is_published: e.target.checked }))} /><span>Опубликовать статью</span></label>
          <div className="field field--full actions-row actions-row--inline">
            <button className="button" type="submit">{editingId ? 'Сохранить изменения' : 'Создать статью'}</button>
            {editingId ? <button className="button button--ghost" type="button" onClick={() => { setEditingId(null); setForm(emptyForm); }}>Отменить редактирование</button> : null}
          </div>
        </form>
      </SectionCard>
      <SectionCard title="Список статей">
        <div className="list-stack">
          {articles.map((article) => (
            <div key={article.id} className="list-item list-item--column">
              <div className="list-item__head">
                <div>
                  <strong>{article.title}</strong>
                  <div className="muted">{article.is_published ? 'Опубликована' : 'Черновик'}</div>
                </div>
                <button className="button button--ghost button--small" type="button" onClick={() => { setEditingId(article.id); setForm({ title: article.title, summary: article.summary || '', content: article.content, is_published: article.is_published }); }}>
                  Редактировать
                </button>
              </div>
              <div>{article.summary || article.content.slice(0, 200) + '…'}</div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
