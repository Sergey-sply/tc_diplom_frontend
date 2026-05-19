import { apiRequest } from './http';
import type {
  AttendanceMarkRequest,
  ClientProfileRead,
  NormativeRead,
  RecordNormativeResultsRequest,
  TrainerRead,
  TrainerUpdate,
  TrainerWeekSlotRead,
  TrainingSlotRead,
} from '../types/api';

export function getTrainerProfile() {
  return apiRequest<TrainerRead>('/trainer/profile', { auth: true });
}

export function updateTrainerProfile(payload: TrainerUpdate) {
  return apiRequest<void>('/trainer/profile', {
    method: 'PATCH',
    auth: true,
    body: JSON.stringify(payload),
  });
}

export function listTrainerSlots(startAt: string, endAt: string) {
  const params = new URLSearchParams({ start_at: startAt, end_at: endAt });
  return apiRequest<TrainingSlotRead[]>(`/trainer/slots?${params.toString()}`, { auth: true });
}

export function getTrainerWeekSchedule(weekStart: string) {
  return apiRequest<TrainerWeekSlotRead[]>(`/trainer/week-schedule?week_start=${weekStart}`, { auth: true });
}

export function getTrainerClientProfile(clientId: number) {
  return apiRequest<ClientProfileRead>(`/trainer/clients/${clientId}`, { auth: true });
}

export function markAttendance(planItemId: number, payload: AttendanceMarkRequest) {
  return apiRequest<void>(`/trainer/plan-items/${planItemId}/attendance`, {
    method: 'PATCH',
    auth: true,
    body: JSON.stringify(payload),
  });
}

export function getNormativesCatalog() {
  return apiRequest<NormativeRead[]>('/trainer/normatives/catalog', { auth: true });
}

export function recordNormatives(payload: RecordNormativeResultsRequest) {
  return apiRequest<void>('/trainer/normatives/results', {
    method: 'POST',
    auth: true,
    body: JSON.stringify(payload),
  });
}
