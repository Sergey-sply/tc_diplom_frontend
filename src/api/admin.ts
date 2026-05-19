import { apiRequest } from './http';
import type {
  ActivityCreate,
  ActivityRead,
  CourseCreate,
  CourseRead,
  CourseShortRead,
  DuplicateWeekScheduleRequest,
  DuplicateWeekScheduleResult,
  NormativeCreate,
  NormativeRead,
  TrainerCreate,
  TrainerRead,
  TrainingSlotRead,
  WeeklyScheduleSlotCreate,
} from '../types/api';

export function listActivities() {
  return apiRequest<ActivityRead[]>('/admin/activities', { auth: true });
}

export function createActivity(payload: ActivityCreate) {
  return apiRequest<ActivityRead>('/admin/activities', {
    method: 'POST',
    auth: true,
    body: JSON.stringify(payload),
  });
}

export function listNormatives() {
  return apiRequest<NormativeRead[]>('/admin/normatives', { auth: true });
}

export function createNormative(payload: NormativeCreate) {
  return apiRequest<NormativeRead>('/admin/normatives', {
    method: 'POST',
    auth: true,
    body: JSON.stringify(payload),
  });
}

export function listAdminCourses() {
  return apiRequest<CourseShortRead[]>('/admin/courses', { auth: true });
}

export function getAdminCourse(courseId: number) {
  return apiRequest<CourseRead>(`/admin/courses/${courseId}`, { auth: true });
}

export function createCourse(payload: CourseCreate) {
  return apiRequest<CourseRead>('/admin/courses', {
    method: 'POST',
    auth: true,
    body: JSON.stringify(payload),
  });
}

export function listTrainers() {
  return apiRequest<TrainerRead[]>('/admin/trainers', { auth: true });
}

export function createTrainer(payload: TrainerCreate) {
  return apiRequest<TrainerRead>('/admin/trainers', {
    method: 'POST',
    auth: true,
    body: JSON.stringify(payload),
  });
}

export function listWeeklySchedule(weekStart: string) {
  return apiRequest<TrainingSlotRead[]>(`/admin/weekly-schedule?week_start=${weekStart}`, { auth: true });
}

export function createWeeklySlot(payload: WeeklyScheduleSlotCreate) {
  return apiRequest<TrainingSlotRead>('/admin/weekly-schedule/slots', {
    method: 'POST',
    auth: true,
    body: JSON.stringify(payload),
  });
}

export function deleteWeeklySlot(slotId: number) {
  return apiRequest<void>(`/admin/weekly-schedule/slots/${slotId}`, {
    method: 'DELETE',
    auth: true,
  });
}

export function duplicateWeekSchedule(payload: DuplicateWeekScheduleRequest) {
  return apiRequest<DuplicateWeekScheduleResult>('/admin/weekly-schedule/duplicate', {
    method: 'POST',
    auth: true,
    body: JSON.stringify(payload),
  });
}
