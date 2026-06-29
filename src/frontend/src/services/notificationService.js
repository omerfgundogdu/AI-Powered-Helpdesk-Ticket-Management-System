import apiClient from "./apiClient";
import { getNotificationTicketId } from "../utils/notifications";

function normalizeNotification(notification) {
  const ticketId = getNotificationTicketId(notification);

  return {
    ...notification,
    ticketId,
    relatedTicketId: ticketId,
  };
}

export async function getNotifications() {
  const response = await apiClient.get("/notifications");
  return Array.isArray(response.data)
    ? response.data.map(normalizeNotification)
    : [];
}

export async function getUnreadNotificationCount() {
  const response = await apiClient.get("/notifications/unread-count");
  return response.data.count;
}

export async function markNotificationRead(notificationId) {
  const response = await apiClient.patch(`/notifications/${notificationId}/read`);
  return response.data;
}
