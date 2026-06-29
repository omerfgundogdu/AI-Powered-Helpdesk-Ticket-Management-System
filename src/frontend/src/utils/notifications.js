export const NOTIFICATION_FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "assignments", label: "Assignments" },
  { value: "escalations", label: "Escalations" },
  { value: "replies", label: "Replies" },
  { value: "system", label: "System" },
];

const notificationFiltersByRole = {
  User: ["all", "unread", "replies", "system"],
  Agent: ["all", "unread", "assignments", "replies", "escalations", "system"],
  Supervisor: ["all", "unread", "assignments", "escalations", "replies", "system"],
};

function normalizeTicketId(value) {
  const normalizedValue = Number(value);

  if (!Number.isInteger(normalizedValue) || normalizedValue <= 0) {
    return null;
  }

  return normalizedValue;
}

function extractTicketIdFromText(notification) {
  const text = `${notification?.title || ""} ${notification?.message || ""}`;
  const match = text.match(/ticket\s*#(\d+)/i);

  return normalizeTicketId(match?.[1]);
}

export function getNotificationFilterOptions(role) {
  const allowedFilters = notificationFiltersByRole[role] || ["all", "unread"];

  return allowedFilters.map((filterValue) =>
    NOTIFICATION_FILTER_OPTIONS.find((option) => option.value === filterValue),
  ).filter(Boolean);
}

function buildNotificationText(notification) {
  return `${notification.title} ${notification.message}`.toLowerCase();
}

function normalizeNotificationType(type) {
  const normalizedType = `${type || ""}`.trim().toLowerCase();

  if (
    normalizedType === "assignment" ||
    normalizedType === "assignments"
  ) {
    return "assignments";
  }

  if (
    normalizedType === "escalation" ||
    normalizedType === "escalations"
  ) {
    return "escalations";
  }

  if (
    normalizedType === "reply" ||
    normalizedType === "replies"
  ) {
    return "replies";
  }

  if (normalizedType === "system") {
    return "system";
  }

  return "";
}

export function getNotificationTicketId(notification) {
  return (
    normalizeTicketId(notification?.ticketId) ??
    normalizeTicketId(notification?.relatedTicketId) ??
    extractTicketIdFromText(notification)
  );
}

export function hasNotificationTicket(notification) {
  return getNotificationTicketId(notification) !== null;
}

export function getNotificationCategory(notification) {
  const explicitType = normalizeNotificationType(notification?.type);

  if (explicitType) {
    return explicitType;
  }

  const text = buildNotificationText(notification);

  if (text.includes("escalat")) {
    return "escalations";
  }

  if (
    text.includes("assign") ||
    text.includes("transfer") ||
    text.includes("ownership")
  ) {
    return "assignments";
  }

  if (text.includes("reply") || text.includes("replied")) {
    return "replies";
  }

  return "system";
}

export function getNotificationTypeLabel(notification) {
  switch (getNotificationCategory(notification)) {
    case "assignments":
      return "Assignment";
    case "escalations":
      return "Escalation";
    case "replies":
      return "Reply";
    default:
      return "System";
  }
}

export function getNotificationTypeTone(notification) {
  switch (getNotificationCategory(notification)) {
    case "assignments":
      return "accent";
    case "escalations":
      return "danger";
    case "replies":
      return "warning";
    default:
      return "neutral";
  }
}

export function matchesNotificationFilter(notification, filter) {
  if (filter === "all") {
    return true;
  }

  if (filter === "unread") {
    return !notification.isRead;
  }

  return getNotificationCategory(notification) === filter;
}
