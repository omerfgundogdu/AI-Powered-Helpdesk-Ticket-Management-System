import { useEffect, useEffectEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AdminDashboardOverview from "../components/AdminDashboardOverview";
import Badge from "../components/Badge";
import EmptyState from "../components/EmptyState";
import Icon from "../components/Icon";
import StatCard from "../components/StatCard";
import SupervisorDashboardOverview from "../components/SupervisorDashboardOverview";
import { useAuth } from "../contexts/AuthContext";
import { useWorkspace } from "../contexts/WorkspaceContext";
import { getApiErrorMessage } from "../services/apiClient";
import { cn } from "../utils/cn";
import { formatDate, formatRelativeTime } from "../utils/format";
import { getNotificationTicketId } from "../utils/notifications";
import { buildDashboardStats, getPriorityTone, getStatusTone } from "../utils/ticket";

function sortByNewest(items) {
  return [...items].sort(
    (left, right) => new Date(right.createdDate) - new Date(left.createdDate),
  );
}

function DashboardPage() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const {
    departments,
    loading,
    markNotificationsForTicketAsRead,
    notifications,
    refreshNotifications,
    refreshUnreadCount,
    supervisorTeam,
    tickets,
    users,
  } = useWorkspace();
  const [feedback, setFeedback] = useState("");
  const isUserDashboard = currentUser.role === "User";
  const isAgentDashboard = currentUser.role === "Agent";
  const isAdminDashboard = currentUser.role === "Admin";
  const isSupervisorDashboard = currentUser.role === "Supervisor";
  const dashboardGreeting = currentUser.name?.trim()
    ? `Welcome back, ${currentUser.name.trim()}.`
    : "Welcome back.";
  const stats = buildDashboardStats(tickets, isAdminDashboard ? [] : notifications);
  const recentTickets = sortByNewest(tickets).slice(0, 5);
  const recentNotifications = sortByNewest(notifications).slice(0, 5);
  const overviewCards = [
    { icon: "dashboard", label: "Total Tickets", tone: "accent", value: stats.total },
    { icon: "tickets", label: "Open", tone: "accent", value: stats.open },
    { icon: "queue", label: "In Progress", tone: "warning", value: stats.inProgress },
    { icon: "spark", label: "Resolved", tone: "success", value: stats.resolved },
    { icon: "escalation", label: "Escalated", tone: "danger", value: stats.escalated },
  ];

  const syncDashboardData = useEffectEvent(async () => {
    if (isAdminDashboard) {
      return;
    }

    try {
      await Promise.all([refreshNotifications(), refreshUnreadCount()]);
    } catch (error) {
      setFeedback(
        getApiErrorMessage(error, "Dashboard activity could not be loaded."),
      );
    }
  });

  useEffect(() => {
    syncDashboardData();
  }, [isAdminDashboard]);

  async function handleOpenNotification(notification) {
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
        getApiErrorMessage(error, "The notification could not be updated."),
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

  return (
    <div className={cn("page-stack", isSupervisorDashboard && "dashboard-page--supervisor")}>
      {isUserDashboard || isAgentDashboard ? (
        <section className="dashboard-hero">
          <div className="dashboard-hero__copy">
            <h2>{dashboardGreeting}</h2>
            <p>
              {isAgentDashboard
                ? "Here's an overview of your assigned work and department activity."
                : "Here's an overview of your tickets."}
            </p>
          </div>
        </section>
      ) : null}

      {feedback ? <div className="form-alert">{feedback}</div> : null}

      {isSupervisorDashboard ? (
        <SupervisorDashboardOverview
          departments={departments}
          greetingTitle={dashboardGreeting}
          isLoading={loading.users}
          supervisorTeam={supervisorTeam}
          tickets={tickets}
        />
      ) : null}

      {isAdminDashboard ? (
        <AdminDashboardOverview
          departments={departments}
          loading={loading}
          tickets={tickets}
          users={users}
        />
      ) : null}

      {isAgentDashboard || isUserDashboard ? (
        <section className="stats-grid">
          {overviewCards.map((card) => (
            <StatCard
              key={card.label}
              icon={card.icon}
              label={card.label}
              tone={card.tone}
              value={card.value}
            />
          ))}
        </section>
      ) : null}

      {!isAdminDashboard ? (
        <section className="dashboard-panels">
          <article className="surface-card dashboard-panel">
            <div className="dashboard-panel__head">
              <div>
                <h3>{isUserDashboard ? "My Recent Tickets" : "Recent Tickets"}</h3>
              </div>
              <Link className="text-link" to="/tickets">
                View all
              </Link>
            </div>

            {loading.tickets && !recentTickets.length ? (
              <div className="stack-skeleton">
                <div className="skeleton skeleton--block" />
                <div className="skeleton skeleton--block" />
                <div className="skeleton skeleton--block" />
              </div>
            ) : recentTickets.length ? (
              <div className="dashboard-list">
                {recentTickets.map((ticket) => (
                  <Link
                    className="dashboard-list-item dashboard-list-item--link"
                    key={ticket.id}
                    to={`/tickets/${ticket.id}`}
                  >
                    <div className="dashboard-list-item__body">
                      <div className="dashboard-list-item__title-row">
                        <strong>{ticket.title}</strong>
                        <span className="dashboard-list-item__date">
                          {formatDate(ticket.createdDate)}
                        </span>
                      </div>

                      <div className="dashboard-list-item__meta">
                        <Badge tone={getStatusTone(ticket.status)}>{ticket.status}</Badge>
                        <Badge tone={getPriorityTone(ticket.priority)}>{ticket.priority}</Badge>
                      </div>
                    </div>

                    <Icon className="dashboard-list-item__chevron" name="chevronRight" />
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                className="empty-state--compact"
                description={isUserDashboard ? "Create a ticket to get started." : undefined}
                title={isUserDashboard ? "No tickets yet" : "No tickets available"}
              />
            )}
          </article>

          <article className="surface-card dashboard-panel">
              <div className="dashboard-panel__head">
                <div>
                  <h3>Recent Notifications</h3>
                </div>
                <Link className="text-link" to="/notifications">
                  View all
                </Link>
              </div>

              {loading.notifications && !recentNotifications.length ? (
                <div className="stack-skeleton">
                  <div className="skeleton skeleton--block" />
                  <div className="skeleton skeleton--block" />
                  <div className="skeleton skeleton--block" />
                </div>
              ) : recentNotifications.length ? (
                <div className="notification-feed">
                  {recentNotifications.map((notification) => (
                    getNotificationTicketId(notification) ? (
                      <button
                        className={cn(
                          "dashboard-list-item",
                          "dashboard-list-item--link",
                          !notification.isRead && "dashboard-list-item--unread",
                        )}
                        key={notification.id}
                        onClick={() => handleOpenNotification(notification)}
                        type="button"
                      >
                        <div className="dashboard-list-item__body">
                          <div className="dashboard-list-item__title-row">
                            <strong>{notification.title}</strong>
                            <span className="dashboard-list-item__date">
                              {formatRelativeTime(notification.createdDate)}
                            </span>
                          </div>
                          <p>{notification.message}</p>
                          <div className="dashboard-list-item__meta">
                            <Badge tone={notification.isRead ? "neutral" : "accent"}>
                              {notification.isRead ? "Read" : "Unread"}
                            </Badge>
                            <span className="dashboard-list-item__hint">Open Ticket</span>
                          </div>
                        </div>

                        <Icon className="dashboard-list-item__chevron" name="chevronRight" />
                      </button>
                    ) : (
                      <article
                        className={cn(
                          "dashboard-list-item",
                          !notification.isRead && "dashboard-list-item--unread",
                        )}
                        key={notification.id}
                      >
                        <div className="dashboard-list-item__body">
                          <div className="dashboard-list-item__title-row">
                            <strong>{notification.title}</strong>
                            <span className="dashboard-list-item__date">
                              {formatRelativeTime(notification.createdDate)}
                            </span>
                          </div>
                          <p>{notification.message}</p>
                          <div className="dashboard-list-item__meta">
                            <Badge tone={notification.isRead ? "neutral" : "accent"}>
                              {notification.isRead ? "Read" : "Unread"}
                            </Badge>
                          </div>
                        </div>
                      </article>
                    )
                  ))}
                </div>
              ) : (
                <EmptyState
                  className="empty-state--compact"
                  icon="bell"
                  title="No notifications"
                />
              )}
          </article>
        </section>
      ) : null}
    </div>
  );
}

export default DashboardPage;
