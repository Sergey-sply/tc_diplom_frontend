import { apiRequest } from './http';
import type { CourseRead, CourseShortRead } from '../types/api';

export function listCourses() {
  return apiRequest<CourseShortRead[]>('/courses/');
}

export function getCourse(courseId: number) {
  return apiRequest<CourseRead>(`/courses/${courseId}`);
}
