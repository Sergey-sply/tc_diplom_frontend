import { useEffect, useState } from 'react';
import { getTrainerProfile, getTrainerWeekSchedule } from '../../api/trainer';
import { ApiError } from '../../api/http';
import { SectionCard } from '../../components/SectionCard';
import { StatCard } from '../../components/StatCard';
import { formatDateInput, getWeekStart } from '../../lib/format';
import type { TrainerRead, TrainerWeekSlotRead } from '../../types/api';

export function TrainerDashboardPage() {
  const [profile, setProfile] = useState<TrainerRead | null>(null);
  const [weekSlots, setWeekSlots] = useState<TrainerWeekSlotRead[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const weekStart = formatDateInput(getWeekStart(new Date()));
        const [profileData, slotsData] = await Promise.all([getTrainerProfile(), getTrainerWeekSchedule(weekStart)]);
        setProfile(profileData);
        setWeekSlots(slotsData);
      } catch (error) {
        setError(error instanceof ApiError ? error.detail : 'Не удалось загрузить кабинет тренера');
      }
    })();
  }, []);

  const attendees = weekSlots.reduce((sum, slot) => sum + slot.attendees.length, 0);

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>Кабинет тренера</h1>
          <p>Управляйте своим расписанием по дням, изучайте анкеты клиентов и ведите посещаемость.</p>
        </div>
      </div>
      {error ? <div className="alert alert--error">{error}</div> : null}
      <div className="stats-grid">
        <StatCard label="Слоты недели" value={weekSlots.length} hint="Назначенные занятия" />
        <StatCard label="Клиенты недели" value={attendees} hint="Суммарно по слотам" />
        <StatCard label="Опыт" value={`${profile?.experience_years ?? 0} лет`} hint={profile ? `${profile.last_name} ${profile.first_name}` : 'Профиль тренера'} />
      </div>
      <SectionCard title="Что можно делать">
        <ul className="ordered-list">
          <li>Открывать расписание по дням и видеть активность в каждом слоте.</li>
          <li>Проваливаться в карточку клиента прямо из слота.</li>
          <li>Отмечать посещаемость и отдельно заполнять нормативы.</li>
        </ul>
      </SectionCard>
    </div>
  );
}
