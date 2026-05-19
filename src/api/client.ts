import { apiRequest } from './http';
import type {
  ClientProfileRead,
  EnrollmentRead,
  EnrollCourseRequest,
  NormativeHistoryPoint,
  PlanItemRead,
  QuestionnaireRead,
  QuestionnaireUpsert,
} from '../types/api';

export function getClientProfile() {
  return apiRequest<ClientProfileRead>('/client/profile', { auth: true });
}

export function getQuestionnaire() {
  return apiRequest<QuestionnaireRead>('/client/questionnaire', { auth: true });
}

export function upsertQuestionnaire(payload: QuestionnaireUpsert) {
  return apiRequest<QuestionnaireRead>('/client/questionnaire', {
    method: 'PUT',
    auth: true,
    body: JSON.stringify(payload),
  });
}

export function createEnrollment(payload: EnrollCourseRequest) {
  return apiRequest<EnrollmentRead>('/client/enrollments', {
    method: 'POST',
    auth: true,
    body: JSON.stringify(payload),
  });
}

export function listEnrollments() {
  return apiRequest<EnrollmentRead[]>('/client/enrollments', { auth: true });
}

export function getPlan(enrollmentId?: number) {
  const query = enrollmentId ? `?enrollment_id=${enrollmentId}` : '';
  return apiRequest<PlanItemRead[]>(`/client/plan${query}`, { auth: true });
}

export function getWeekPlan(weekStart: string, enrollmentId?: number) {
  const params = new URLSearchParams({ week_start: weekStart });
  if (enrollmentId) {
    params.set('enrollment_id', String(enrollmentId));
  }
  return apiRequest<PlanItemRead[]>(`/client/week-plan?${params.toString()}`, { auth: true });
}

export function getNormatives(courseId?: number) {
  const query = courseId ? `?course_id=${courseId}` : '';
  return apiRequest<NormativeHistoryPoint[]>(`/client/normatives${query}`, { auth: true });
}
