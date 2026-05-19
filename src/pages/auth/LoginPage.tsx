import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ApiError } from '../../api/http';
import { useAuth } from '../../hooks/useAuth';

export function LoginPage() {
  const { signIn, isAuthenticated, isBootstrapping, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const redirectTo = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? '/app';

  if (!isBootstrapping && isAuthenticated) {
    if (user?.roles.includes('admin')) {
      return <Navigate to="/app/admin" replace />;
    }
    if (user?.roles.includes('trainer')) {
      return <Navigate to="/app/trainer" replace />;
    }
    return <Navigate to={redirectTo} replace />;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await signIn({ email, password });
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось войти');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <div>
          <div className="badge">Авторизация</div>
          <h1>Вход в систему</h1>
        </div>

        {error ? <div className="alert alert--error">{error}</div> : null}

        <label className="field">
          <span>Email</span>
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        <label className="field">
          <span>Пароль</span>
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </label>

        <button className="button" type="submit" disabled={loading}>
          {loading ? 'Входим…' : 'Войти'}
        </button>

        <div className="auth-links">
          <Link to="/register">Нет аккаунта? Зарегистрироваться</Link>
          <Link to="/courses">Смотреть курсы</Link>
        </div>
      </form>
    </div>
  );
}
