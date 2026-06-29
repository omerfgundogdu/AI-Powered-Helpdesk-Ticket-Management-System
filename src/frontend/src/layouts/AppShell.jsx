import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import Icon from "../components/Icon";
import helpDeskLogo from "../assets/logo.png";
import { useAuth } from "../contexts/AuthContext";
import { useWorkspace } from "../contexts/WorkspaceContext";
import { getApiErrorMessage } from "../services/apiClient";
import { cn } from "../utils/cn";
import { formatRelativeTime, getInitials } from "../utils/format";
import {
  getNotificationTicketId,
  getNotificationTypeLabel,
} from "../utils/notifications";

const navigationByRole = {
  User: [
    { to: "/", label: "Dashboard", icon: "dashboard" },
    { to: "/tickets", label: "My Tickets", icon: "tickets" },
    { to: "/tickets/new", label: "Create Ticket", icon: "create" },
    { to: "/notifications", label: "Notifications", icon: "bell" },
  ],
  Agent: [
    { to: "/", label: "Dashboard", icon: "dashboard" },
    { to: "/queue", label: "Department Queue", icon: "queue" },
    { to: "/assigned", label: "Agent Workspace", icon: "tickets" },
    { to: "/notifications", label: "Notifications", icon: "bell" },
  ],
  Supervisor: [
    { to: "/", label: "Dashboard", icon: "dashboard" },
    { to: "/queue", label: "Department Queue", icon: "queue" },
    { to: "/assigned", label: "Supervisor Review", icon: "tickets" },
    { to: "/notifications", label: "Notifications", icon: "bell" },
  ],
  Admin: [
    { to: "/", label: "Dashboard", icon: "dashboard" },
    { to: "/users", label: "User Management", icon: "users" },
    { to: "/departments", label: "Department Management", icon: "departments" },
    { to: "/statistics", label: "System Statistics", icon: "spark" },
  ],
};

function getPageMeta(pathname, role) {
  if (pathname === "/") {
    return {
      title: "Dashboard",
    };
  }

  if (pathname.startsWith("/profile")) {
    return {
      title: "Account",
    };
  }

  if (pathname.startsWith("/tickets/new")) {
    return {
      title: "Create Ticket",
    };
  }

  if (pathname.startsWith("/tickets/")) {
    return {
      title: "Ticket Details",
    };
  }

  if (pathname.startsWith("/tickets")) {
    return {
      title:
        role === "User"
          ? "My Tickets"
          : role === "Admin"
            ? "All Tickets"
            : "Tickets",
    };
  }

  if (pathname.startsWith("/queue")) {
    return {
      title: "Department Queue",
    };
  }

  if (pathname.startsWith("/assigned")) {
    return {
      title: role === "Supervisor" ? "Supervisor Review" : "Agent Workspace",
    };
  }

  if (pathname.startsWith("/notifications")) {
    return {
      title: "Notifications",
    };
  }

  if (pathname.startsWith("/users")) {
    return {
      title: "User Management",
    };
  }

  if (pathname.startsWith("/departments")) {
    return {
      title: "Department Management",
    };
  }

  if (pathname.startsWith("/statistics")) {
    return {
      title: "System Statistics",
    };
  }

  return {
    title: "Workspace",
  };
}

function sortByNewest(items) {
  return [...items].sort(
    (left, right) => new Date(right.createdDate) - new Date(left.createdDate),
  );
}

function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const profileMenuRef = useRef(null);
  const notificationMenuRef = useRef(null);
  const { currentUser, logout } = useAuth();
  const {
    dismissToast,
    loading,
    markNotificationAsRead,
    markNotificationsForTicketAsRead,
    notifications,
    refreshNotifications,
    refreshUnreadCount,
    showToast,
    toasts,
    unreadCount,
    workspaceError,
  } = useWorkspace();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const isAdminView = currentUser.role === "Admin";
  const showNotificationCenter = !isAdminView;
  const pageMeta = getPageMeta(location.pathname, currentUser.role);
  const navigationItems = navigationByRole[currentUser.role] || navigationByRole.User;
  const recentNotifications = sortByNewest(notifications).slice(0, 5);

  useEffect(() => {
    setIsSidebarOpen(false);
    setIsProfileOpen(false);
    setIsNotificationOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleDocumentClick(event) {
      if (!profileMenuRef.current?.contains(event.target)) {
        setIsProfileOpen(false);
      }

      if (!notificationMenuRef.current?.contains(event.target)) {
        setIsNotificationOpen(false);
      }
    }

    document.addEventListener("mousedown", handleDocumentClick);
    return () => document.removeEventListener("mousedown", handleDocumentClick);
  }, []);

  const syncNotificationMenu = useEffectEvent(async () => {
    try {
      await Promise.all([refreshNotifications(), refreshUnreadCount()]);
    } catch {
      // Global workspace errors cover unexpected API failures.
    }
  });

  useEffect(() => {
    if (!showNotificationCenter || !isNotificationOpen) {
      return;
    }

    syncNotificationMenu();
  }, [isNotificationOpen, showNotificationCenter]);

  async function handleNotificationSelect(notification) {
    if (!notification) {
      return;
    }

    const ticketId = getNotificationTicketId(notification);

    if (ticketId) {
      try {
        await markNotificationsForTicketAsRead(ticketId, {
          successMessage: "Notification marked as read",
        });
      } catch (error) {
        showToast(
          getApiErrorMessage(error, "The notification could not be marked as read."),
          "error",
        );
        return;
      }
    } else if (!notification.isRead) {
      try {
        await markNotificationAsRead(notification.id, {
          successMessage: "Notification marked as read",
        });
      } catch (error) {
        showToast(
          getApiErrorMessage(error, "The notification could not be marked as read."),
          "error",
        );
        return;
      }
    } else {
      try {
        await refreshUnreadCount();
      } catch {
        // No-op
      }
    }

    setIsNotificationOpen(false);

    if (ticketId) {
      navigate(`/tickets/${ticketId}`, {
        state: {
          notificationId: notification.id,
          openedFromNotification: true,
        },
      });
    }
  }

  return (
    <div className="app-shell">
      <div
        className={cn("app-shell__backdrop", isSidebarOpen && "app-shell__backdrop--visible")}
        onClick={() => setIsSidebarOpen(false)}
        role="presentation"
      />

      <aside className={cn("sidebar", isSidebarOpen && "sidebar--open")}>
        <div aria-label="HelpDesk Service Operations" className="sidebar__brand">
          <img
            alt="HelpDesk Service Operations"
            className="sidebar__brand-logo"
            src={helpDeskLogo}
          />
        </div>

        <nav aria-label="Primary" className="sidebar__nav">
          {navigationItems.map((item) => (
            <NavLink
              key={item.to}
              className={({ isActive }) =>
                cn("sidebar__link", isActive && "sidebar__link--active")
              }
              end={item.to === "/"}
              to={item.to}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="app-shell__main">
        <header className="topbar">
          <div className="topbar__meta">
            <button
              className="icon-button icon-button--mobile"
              onClick={() => setIsSidebarOpen((previous) => !previous)}
              type="button"
            >
              <Icon name="menu" />
            </button>
            <div className="topbar__heading">
              <h1>{pageMeta.title}</h1>
            </div>
          </div>

          <div className="topbar__actions">
            {showNotificationCenter ? (
              <div className="notification-menu" ref={notificationMenuRef}>
                <button
                  className="icon-button icon-button--notification"
                  aria-expanded={isNotificationOpen}
                  aria-label="Open notifications"
                  onClick={() => {
                    setIsProfileOpen(false);
                    setIsNotificationOpen((previous) => !previous);
                  }}
                  type="button"
                >
                  <Icon name="bell" />
                  {unreadCount ? (
                    <span className="notification-pill">{unreadCount > 99 ? "99+" : unreadCount}</span>
                  ) : null}
                </button>

                {isNotificationOpen ? (
                  <div className="notification-menu__panel">
                    <div className="notification-menu__header">
                      <strong>Notifications</strong>
                      <Link
                        className="text-link"
                        onClick={() => setIsNotificationOpen(false)}
                        to="/notifications"
                      >
                        View all
                      </Link>
                    </div>

                    {loading.notifications && !recentNotifications.length ? (
                      <div className="stack-skeleton">
                        <div className="skeleton skeleton--line" />
                        <div className="skeleton skeleton--line" />
                        <div className="skeleton skeleton--line" />
                      </div>
                    ) : recentNotifications.length ? (
                      <div className="notification-menu__list">
                        {recentNotifications.map((notification) => (
                          <button
                            className={cn(
                              "notification-menu__item",
                              !notification.isRead && "notification-menu__item--unread",
                            )}
                            key={notification.id}
                            onClick={() => handleNotificationSelect(notification)}
                            type="button"
                          >
                            <div className="notification-menu__item-head">
                              <div>
                                <span className="notification-menu__item-type">
                                  {getNotificationTypeLabel(notification)}
                                </span>
                                <strong>{notification.title}</strong>
                              </div>
                              <span>{formatRelativeTime(notification.createdDate)}</span>
                            </div>
                            <p>{notification.message}</p>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="notification-menu__empty">No notifications</div>
                    )}
                  </div>
                ) : null}
              </div>
            ) : null}

            <div className="profile-menu" ref={profileMenuRef}>
              <button
                className="profile-menu__trigger"
                aria-expanded={isProfileOpen}
                onClick={() => {
                  setIsNotificationOpen(false);
                  setIsProfileOpen((previous) => !previous);
                }}
                type="button"
              >
                <div className="avatar avatar--small">{getInitials(currentUser.name)}</div>
                <div className="profile-menu__identity">
                  <strong title={currentUser.name}>{currentUser.name}</strong>
                  <span title={currentUser.email}>{currentUser.email}</span>
                </div>
                <Icon className="profile-menu__caret" name="chevronDown" strokeWidth={2} />
              </button>

              {isProfileOpen ? (
                <div className="profile-menu__panel">
                  <div className="profile-menu__panel-head">
                    <strong title={currentUser.name}>{currentUser.name}</strong>
                    <span title={currentUser.email}>{currentUser.email}</span>
                    <small>{currentUser.role}</small>
                  </div>
                  <Link
                    className="ghost-button ghost-button--full"
                    onClick={() => setIsProfileOpen(false)}
                    to="/profile"
                  >
                    <Icon className="profile-menu__action-icon" name="users" />
                    <span>Profile</span>
                  </Link>
                  <button className="ghost-button ghost-button--full" onClick={() => logout()}>
                    <Icon className="profile-menu__action-icon" name="logout" />
                    <span>Logout</span>
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        <main className="app-shell__content">
          {workspaceError ? <div className="global-alert">{workspaceError}</div> : null}
          <Outlet />
        </main>

        {toasts.length ? (
          <div className="toast-stack">
            {toasts.map((toast) => (
              <button
                className={cn("toast", toast.tone === "error" && "toast--error")}
                key={toast.id}
                onClick={() => dismissToast(toast.id)}
                type="button"
              >
                <span>{toast.message}</span>
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default AppShell;
