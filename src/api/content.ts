import { apiRequest } from './http';
import type { ArticleCreate, ArticleRead, ArticleUpdate, NotificationCounters, NotificationRead } from '../types/api';

export function listArticles() {
  return apiRequest<ArticleRead[]>('/articles');
}

export function getArticle(articleId: number) {
  return apiRequest<ArticleRead>(`/articles/${articleId}`);
}

export function listNotifications(unreadOnly = false) {
  const query = unreadOnly ? '?unread_only=true' : '';
  return apiRequest<NotificationRead[]>(`/notifications${query}`, { auth: true });
}

export function getNotificationCounters() {
  return apiRequest<NotificationCounters>('/notifications/counters', { auth: true });
}

export function markNotificationRead(notificationId: number) {
  return apiRequest<void>(`/notifications/${notificationId}/read`, { method: 'POST', auth: true });
}

export function markAllNotificationsRead() {
  return apiRequest<void>('/notifications/read-all', { method: 'POST', auth: true });
}

export function listAdminArticles() {
  return apiRequest<ArticleRead[]>('/admin/articles', { auth: true });
}

export function createArticle(payload: ArticleCreate) {
  return apiRequest<ArticleRead>('/admin/articles', {
    method: 'POST',
    auth: true,
    body: JSON.stringify(payload),
  });
}

export function updateArticle(articleId: number, payload: ArticleUpdate) {
  return apiRequest<ArticleRead>(`/admin/articles/${articleId}`, {
    method: 'PATCH',
    auth: true,
    body: JSON.stringify(payload),
  });
}
