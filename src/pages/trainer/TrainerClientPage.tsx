import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getTrainerClientProfile } from '../../api/trainer';
import { ApiError } from '../../api/http';
import { SectionCard } from '../../components/SectionCard';
import type { ClientProfileRead } from '../../types/api';

export function TrainerClientPage() {
  const { clientId } = useParams();
  const [profile, setProfile] = useState<ClientProfileRead | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!clientId) return;
    void (async () => {
      try {
        setProfile(await getTrainerClientProfile(Number(clientId)));
      } catch (error) {
        setError(error instanceof ApiError ? error.detail : 'Не удалось открыть клиента');
      }
    })();
  }, [clientId]);

  const activeCourses = profile?.active_courses ?? [];

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>Карточка клиента</h1>
          <p>Тренер может изучить базовую анкету клиента и подготовиться к занятию.</p>
        </div>
      </div>
      {error ? <div className="alert alert--error">{error}</div> : null}
      {!profile ? <div>Загрузка…</div> : (
        <>
          <SectionCard title="Основные данные">
            <div className="profile-grid">
              <div><strong>ФИО</strong><div>{profile.last_name} {profile.first_name} {profile.middle_name ?? ''}</div></div>
              <div><strong>Email</strong><div>{profile.email}</div></div>
              <div><strong>Телефон</strong><div>{profile.phone || '—'}</div></div>
              <div><strong>Активные курсы</strong><div>{activeCourses.length ? activeCourses.join(', ') : 'Нет'}</div></div>
            </div>
          </SectionCard>
          <SectionCard title="Анкета здоровья и контактов">
            <div className="profile-grid">
              <div><strong>Дата рождения</strong><div>{profile.birth_date || '—'}</div></div>
              <div><strong>Рост / вес</strong><div>{profile.height_cm || '—'} см / {profile.weight_kg || '—'} кг</div></div>
              <div><strong>Контактное лицо</strong><div>{profile.emergency_contact_name || '—'}</div></div>
              <div><strong>Телефон контакта</strong><div>{profile.emergency_contact_phone || '—'}</div></div>
              <div className="profile-grid__full"><strong>Медицинские заметки</strong><div>{profile.medical_notes || '—'}</div></div>
            </div>
          </SectionCard>
        </>
      )}
    </div>
  );
}
