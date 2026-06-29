import { useEffect, useEffectEvent, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Badge from "../components/Badge";
import EmptyState from "../components/EmptyState";
import FilterChipGroup from "../components/FilterChipGroup";
import PageHeader from "../components/PageHeader";
import { useAuth } from "../contexts/AuthContext";
import { useWorkspace } from "../contexts/WorkspaceContext";
import { getApiErrorMessage } from "../services/apiClient";
import { cn } from "../utils/cn";
import { formatRelativeTime } from "../utils/format";
import {
  getNotificationTypeLabel,
  getNotificationTypeTone,
  getNotificationFilterOptions,
  getNotificationTicketId,
  matchesNotificationFilter,
} from "../utils/notifications";

function sortByNewest(items) {
  return [...items].sort(
    (left, right) => new Date(right.createdDate) - new Date(left.createdDate),
  );
}

function NotificationsPage() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const {
    loading,
    markNotificationsForTicketAsRead,
    notifications,
    refreshNotifications,
    refreshUnreadCount,
    unreadCount,
  } = useWorkspace();
  const [feedback, setFeedback] = useState("");
  const [filter, setFilter] = useState("all");
  const filterOptions = useMemo(
    () => getNotificationFilterOptions(currentUser.role),
    [currentUser.role],
  );

  const syncNotifications = useEffectEvent(async () => {
    try {
      await Promise.all([refreshNotifications(), refreshUnreadCount()]);
    } catch (error) {
      setFeedback(
        getApiErrorMessage(error, "Notifications could not be loaded right now."),
      );
    }
  });

  useEffect(() => {
    syncNotifications();
  }, []);

  useEffect(() => {
    if (!filterOptions.some((option) => option.value === filter)) {
      setFilter("all");
    }
  }, [filter, filterOptions]);

  async function handleOpenTicket(notification) {
    const ticketId = getNotificationTicketId(notification);

    if (!ticketId) {
      return;
    }

    try {
      await markNotificationsForTicketAsRead(ticketId, {
        successMessage: "Notification marked as read",
      });
    } catch (error) {
      setFeedback(
        getApiErrorMessage(error, "The notification could not be marked as read."),
      );
      return;
    }

    navigate(`/tickets/${ticketId}`, {
      state: {
        notificationId: notification.id,
        openedFromNotification: true,
      },
    });
  }

  const sortedNotifications = useMemo(
    () => sortByNewest(notifications),
    [notifications],
  );

  const visibleNotifications = sortedNotifications.filter((notification) =>
    matchesNotificationFilter(notification, filter),
  );

  const emptyState =
    !notifications.length
      ? {
          title: "Your notification inbox is clear",
          description: "New updates will appear here.",
        }
      : {
          title: "No notifications match this filter",
          description: "Try another filter to review a different activity.",
        };

  return (
    <div className="page-stack notifications-page">
      <PageHeader
        eyebrow="Activity Inbox"
        title="Notifications"
        description="Track ticket updates and workflow activity in one place."
      />

      {feedback ? <div className="form-alert">{feedback}</div> : null}

      <section className="surface-card filter-card notifications-page__toolbar">
        <div className="notifications-page__toolbar-head">
          <div>
            <span className="eyebrow">Inbox State</span>
            <h3>{unreadCount} unread notifications</h3>
            <p>Filter activity by type to focus on the updates that need attention.</p>
          </div>
          <span className="notifications-page__toolbar-meta">
            {visibleNotifications.length} visible
          </span>
        </div>

        <FilterChipGroup
          ariaLabel="Notification filters"
          className="notifications-page__filters"
          onChange={setFilter}
          options={filterOptions}
          value={filter}
        />
      </section>

      <section className="surface-card notifications-page__feed">
        {loading.notifications && !visibleNotifications.length ? (
          <div className="stack-skeleton">
            <div className="skeleton skeleton--block" />
            <div className="skeleton skeleton--block" />
            <div className="skeleton skeleton--block" />
          </div>
        ) : visibleNotifications.length ? (
          <div className="notification-feed notifications-page__list">
            {visibleNotifications.map((notification) => {
              const ticketId = getNotificationTicketId(notification);

              return (
                <article
                  className={cn(
                    "notification-card",
                    "notification-card--detailed",
                    "notifications-page__card",
                    notification.isRead
                      ? "notifications-page__card--read"
                      : "notifications-page__card--unread",
                  )}
                  key={notification.id}
                >
                  <div className="notifications-page__card-top">
                    <div className="notifications-page__card-badges">
                      <Badge tone={getNotificationTypeTone(notification)}>
                        {getNotificationTypeLabel(notification)}
                      </Badge>
                      <Badge tone={notification.isRead ? "neutral" : "accent"}>
                        {notification.isRead ? "Read" : "Unread"}
                      </Badge>
                    </div>
                    <span className="notifications-page__card-time">
                      {formatRelativeTime(notification.createdDate)}
                    </span>
                  </div>

                  <div className="notifications-page__card-body">
                    <strong>{notification.title}</strong>
                    <p>{notification.message}</p>
                  </div>

                  <div className="notifications-page__card-actions">
                    {ticketId ? (
                      <button
                        className="secondary-button notifications-page__open-action"
                        onClick={() => handleOpenTicket(notification)}
                        type="button"
                      >
                        Open Ticket
                      </button>
                    ) : (
                      <span className="notifications-page__action-note">No linked ticket</span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            description={emptyState.description}
            title={emptyState.title}
          />
        )}
      </section>
    </div>
  );
}

export default NotificationsPage;
