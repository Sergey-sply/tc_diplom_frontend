import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { GlobalHeader } from './GlobalHeader';
import { useAuth } from '../hooks/useAuth';

function getCabinetLinks(pathname: string, roles: string[]) {
  if (pathname.startsWith('/app/admin')) {
    return [
      { to: '/app/admin', label: 'Обзор' },
      { to: '/app/admin/schedule', label: 'Расписание недели' },
      { to: '/app/admin/courses', label: 'Курсы' },
      { to: '/app/admin/activities', label: 'Активности' },
      { to: '/app/admin/normatives', label: 'Нормативы' },
      { to: '/app/admin/trainers', label: 'Тренеры' },
      { to: '/app/admin/articles', label: 'Статьи' },
    ];
  }
  if (pathname.startsWith('/app/trainer')) {
    return [
      { to: '/app/trainer', label: 'Обзор' },
      { to: '/app/trainer/schedule', label: 'Расписание по дням' },
      { to: '/app/trainer/profile', label: 'Мои данные' },
    ];
  }
  if (pathname.startsWith('/app/client')) {
    return [
      { to: '/app/client', label: 'Обзор' },
      { to: '/app/client/profile', label: 'Моя анкета' },
      { to: '/app/client/enrollments', label: 'Мои курсы' },
      { to: '/app/client/plan', label: 'Расписание недели' },
      { to: '/app/client/normatives', label: 'Нормативы' },
    ];
  }

  if (roles.includes('admin')) return [{ to: '/app/admin', label: 'Кабинет администратора' }];
  if (roles.includes('trainer')) return [{ to: '/app/trainer', label: 'Кабинет тренера' }];
  return [{ to: '/app/client', label: 'Кабинет клиента' }];
}

export function AppShell() {
  const location = useLocation();
  const { user } = useAuth();
  const links = getCabinetLinks(location.pathname, user?.roles ?? []);

  return (
    <div className="app-layout">
      <GlobalHeader />
      <main className="app-layout__main">
        <div className="cabinet-tabs">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/app/client' || link.to === '/app/trainer' || link.to === '/app/admin'} className={({ isActive }) => isActive ? 'cabinet-tab cabinet-tab--active' : 'cabinet-tab'}>
              {link.label}
            </NavLink>
          ))}
        </div>
        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
