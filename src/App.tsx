import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { ProtectedRoute } from './components/ProtectedRoute';
import { useAuth } from './hooks/useAuth';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { AdminActivitiesPage } from './pages/admin/AdminActivitiesPage';
import { AdminArticlesPage } from './pages/admin/AdminArticlesPage';
import { AdminCoursesPage } from './pages/admin/AdminCoursesPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminNormativesPage } from './pages/admin/AdminNormativesPage';
import { AdminTrainersPage } from './pages/admin/AdminTrainersPage';
import { AdminWeeklySchedulePage } from './pages/admin/AdminWeeklySchedulePage';
import { ClientDashboardPage } from './pages/client/ClientDashboardPage';
import { ClientEnrollmentsPage } from './pages/client/ClientEnrollmentsPage';
import { ClientNormativesPage } from './pages/client/ClientNormativesPage';
import { ClientPlanPage } from './pages/client/ClientPlanPage';
import { ClientProfilePage } from './pages/client/ClientProfilePage';
import { HomePage } from './pages/public/HomePage';
import { ArticlePage } from './pages/public/ArticlePage';
import { PublicCoursePage } from './pages/public/PublicCoursePage';
import { PublicCoursesPage } from './pages/public/PublicCoursesPage';
import { TrainerClientPage } from './pages/trainer/TrainerClientPage';
import { TrainerDashboardPage } from './pages/trainer/TrainerDashboardPage';
import { TrainerProfilePage } from './pages/trainer/TrainerProfilePage';
import { TrainerSlotsPage } from './pages/trainer/TrainerSlotsPage';

function DashboardRedirect() {
  const { user } = useAuth();

  if (user?.roles.includes('admin')) return <Navigate to="/app/admin" replace />;
  if (user?.roles.includes('trainer')) return <Navigate to="/app/trainer" replace />;
  return <Navigate to="/app/client" replace />;
}

function NotFoundPage() {
  return <div className="screen-center">Страница не найдена.</div>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/courses" element={<PublicCoursesPage />} />
      <Route path="/courses/:courseId" element={<PublicCoursePage />} />
      <Route path="/articles/:articleId" element={<ArticlePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<AppShell />}>
          <Route index element={<DashboardRedirect />} />

          <Route path="client" element={<ClientDashboardPage />} />
          <Route path="client/profile" element={<ClientProfilePage />} />
          <Route path="client/enrollments" element={<ClientEnrollmentsPage />} />
          <Route path="client/plan" element={<ClientPlanPage />} />
          <Route path="client/normatives" element={<ClientNormativesPage />} />
          <Route path="client/questionnaire" element={<Navigate to="/app/client/profile" replace />} />

          <Route path="trainer" element={<TrainerDashboardPage />} />
          <Route path="trainer/profile" element={<TrainerProfilePage />} />
          <Route path="trainer/schedule" element={<TrainerSlotsPage />} />
          <Route path="trainer/slots" element={<Navigate to="/app/trainer/schedule" replace />} />
          <Route path="trainer/clients/:clientId" element={<TrainerClientPage />} />

          <Route element={<ProtectedRoute roles={['admin']} />}>
            <Route path="admin" element={<AdminDashboardPage />} />
            <Route path="admin/schedule" element={<AdminWeeklySchedulePage />} />
            <Route path="admin/activities" element={<AdminActivitiesPage />} />
            <Route path="admin/normatives" element={<AdminNormativesPage />} />
            <Route path="admin/courses" element={<AdminCoursesPage />} />
            <Route path="admin/trainers" element={<AdminTrainersPage />} />
            <Route path="admin/articles" element={<AdminArticlesPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
