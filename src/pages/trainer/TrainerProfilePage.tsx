import { useEffect, useState } from 'react';
import { getTrainerProfile, updateTrainerProfile } from '../../api/trainer';
import { ApiError } from '../../api/http';
import { SectionCard } from '../../components/SectionCard';
import type { TrainerRead } from '../../types/api';

export function TrainerProfilePage() {
  const [profile, setProfile] = useState<TrainerRead | null>(null);
  const [bio, setBio] = useState('');
  const [experienceYears, setExperienceYears] = useState<number | ''>('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const data = await getTrainerProfile();
        setProfile(data);
        setBio(data.bio ?? '');
        setExperienceYears(data.experience_years);
      } catch (error) {
        setError(error instanceof ApiError ? error.detail : 'Не удалось загрузить профиль');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await updateTrainerProfile({
        bio: bio || null,
        experience_years: experienceYears === '' ? null : Number(experienceYears),
      });
      setMessage('Профиль обновлен.');
    } catch (error) {
      setError(error instanceof ApiError ? error.detail : 'Не удалось обновить профиль');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>Профиль тренера</h1>
          <p>Базовая карточка специалиста и редактирование открытых полей.</p>
        </div>
      </div>

      <SectionCard title="Основная информация">
        {loading ? <div>Загрузка…</div> : null}
        {error ? <div className="alert alert--error">{error}</div> : null}
        {message ? <div className="alert alert--success">{message}</div> : null}

        {profile ? (
          <div className="profile-banner">
            <div className="profile-avatar">{profile.first_name[0]}{profile.last_name[0]}</div>
            <div>
              <h3>
                {profile.last_name} {profile.first_name} {profile.middle_name ?? ''}
              </h3>
              <div className="muted">ID: {profile.id}</div>
            </div>
          </div>
        ) : null}

        <form className="form-grid" onSubmit={handleSubmit}>
          <label className="field field--full">
            <span>О себе</span>
            <textarea rows={5} value={bio} onChange={(event) => setBio(event.target.value)} />
          </label>
          <label className="field">
            <span>Опыт, лет</span>
            <input type="number" min="0" value={experienceYears} onChange={(event) => setExperienceYears(event.target.value ? Number(event.target.value) : '')} />
          </label>
          <div className="field">
            <span>&nbsp;</span>
            <button className="button" type="submit" disabled={saving}>
              {saving ? 'Сохраняем…' : 'Сохранить'}
            </button>
          </div>
        </form>
      </SectionCard>
    </div>
  );
}
