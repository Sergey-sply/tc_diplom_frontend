import { Link, NavLink } from 'react-router-dom';
import { NotificationBell } from './NotificationBell';
import { useAuth } from '../hooks/useAuth';

function activeClass({ isActive }: { isActive: boolean }) {
  return isActive ? 'site-header__link site-header__link--active' : 'site-header__link';
}

export function GlobalHeader() {
  const { isAuthenticated, logout, hasRole } = useAuth();

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link to="/" className="site-header__brand">Центр подготовки кадров</Link>
        <nav className="site-header__nav">
          <NavLink to="/" className={activeClass}>Главная</NavLink>
          <NavLink to="/courses" className={activeClass}>Курсы</NavLink>
          {hasRole('client') ? <NavLink to="/app/client" className={activeClass}>Кабинет клиента</NavLink> : null}
          {hasRole('trainer') ? <NavLink to="/app/trainer" className={activeClass}>Кабинет тренера</NavLink> : null}
          {hasRole('admin') ? <NavLink to="/app/admin" className={activeClass}>Кабинет администратора</NavLink> : null}
        </nav>
        <div className="site-header__actions">
          <NotificationBell authenticated={isAuthenticated} />
          {isAuthenticated ? (
            <button type="button" className="button button--ghost" onClick={() => void logout()}>
              Выйти
            </button>
          ) : (
            <>
              <Link to="/login" className="button button--ghost">Вход</Link>
              <Link to="/register" className="button">Регистрация</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
