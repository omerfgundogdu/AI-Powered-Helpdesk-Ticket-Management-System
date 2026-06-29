import { API_ORIGIN } from "./config";

const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
});

const relativeTimeFormatter = new Intl.RelativeTimeFormat("en", {
  numeric: "auto",
});

export function formatDateTime(value) {
  if (!value) {
    return "Unknown date";
  }

  return dateTimeFormatter.format(new Date(value));
}

export function formatDate(value) {
  if (!value) {
    return "Unknown date";
  }

  return dateFormatter.format(new Date(value));
}

export function formatRelativeTime(value) {
  if (!value) {
    return "just now";
  }

  const differenceInMinutes = Math.round(
    (new Date(value).getTime() - Date.now()) / 60000,
  );

  if (Math.abs(differenceInMinutes) < 60) {
    return relativeTimeFormatter.format(differenceInMinutes, "minute");
  }

  const differenceInHours = Math.round(differenceInMinutes / 60);

  if (Math.abs(differenceInHours) < 24) {
    return relativeTimeFormatter.format(differenceInHours, "hour");
  }

  const differenceInDays = Math.round(differenceInHours / 24);
  return relativeTimeFormatter.format(differenceInDays, "day");
}

export function formatConfidence(value) {
  return `${value}%`;
}

export function getInitials(name) {
  return (
    name
      ?.split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "HD"
  );
}

export function resolveAttachmentUrl(path) {
  if (!path) {
    return null;
  }

  return new URL(path, API_ORIGIN).toString();
}
