import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ApiError } from '../../api/http';
import { useAuth } from '../../hooks/useAuth';

export function RegisterPage() {
  const { signUp, isAuthenticated, isBootstrapping, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    middle_name: '',
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isBootstrapping && isAuthenticated) {
    if (user?.roles.includes('admin')) {
      return <Navigate to="/app/admin" replace />;
    }
    if (user?.roles.includes('trainer')) {
      return <Navigate to="/app/trainer" replace />;
    }
    return <Navigate to="/app/client/profile" replace />;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await signUp({
        ...form,
        middle_name: form.middle_name || undefined,
      });
      navigate('/app/client/profile', { replace: true });
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось зарегистрироваться');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <div>
          <div className="badge">Регистрация</div>
          <h1>Создание аккаунта клиента</h1>
          <p>После регистрации пользователь сразу получает refresh cookie и access token для работы с API.</p>
        </div>

        {error ? <div className="alert alert--error">{error}</div> : null}

        <div className="grid grid--two">
          <label className="field">
            <span>Фамилия</span>
            <input value={form.last_name} onChange={(event) => setForm((prev) => ({ ...prev, last_name: event.target.value }))} required />
          </label>
          <label className="field">
            <span>Имя</span>
            <input value={form.first_name} onChange={(event) => setForm((prev) => ({ ...prev, first_name: event.target.value }))} required />
          </label>
        </div>

        <label className="field">
          <span>Отчество</span>
          <input value={form.middle_name} onChange={(event) => setForm((prev) => ({ ...prev, middle_name: event.target.value }))} />
        </label>
        <label className="field">
          <span>Email</span>
          <input type="email" value={form.email} onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))} required />
        </label>
        <label className="field">
          <span>Пароль</span>
          <input type="password" value={form.password} onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))} required />
        </label>

        <button className="button" type="submit" disabled={loading}>
          {loading ? 'Создаем…' : 'Зарегистрироваться'}
        </button>

        <div className="auth-links">
          <Link to="/login">Уже есть аккаунт? Войти</Link>
          <Link to="/">На главную</Link>
        </div>
      </form>
    </div>
  );
}
