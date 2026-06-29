import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import { useAuth } from "./AuthContext";
import { getDepartments } from "../services/departmentService";
import {
  getNotifications,
  getUnreadNotificationCount,
  markNotificationRead,
} from "../services/notificationService";
import { getTickets } from "../services/ticketService";
import {
  getSupervisorDepartmentTeam,
  getUsers,
} from "../services/userService";
import { getApiErrorMessage } from "../services/apiClient";
import { getNotificationTicketId } from "../utils/notifications";

const WorkspaceContext = createContext(null);

const initialLoadingState = {
  bootstrap: false,
  tickets: false,
  departments: false,
  notifications: false,
  unreadCount: false,
  users: false,
};

export function WorkspaceProvider({ children }) {
  const { isAuthenticated, currentUser } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [users, setUsers] = useState([]);
  const [supervisorTeam, setSupervisorTeam] = useState(null);
  const [loading, setLoading] = useState(initialLoadingState);
  const [workspaceError, setWorkspaceError] = useState("");
  const [toasts, setToasts] = useState([]);
  const nextToastIdRef = useRef(1);

  const resetWorkspace = useEffectEvent(() => {
    setTickets([]);
    setDepartments([]);
    setNotifications([]);
    setUnreadCount(0);
    setUsers([]);
    setSupervisorTeam(null);
    setToasts([]);
    setWorkspaceError("");
    setLoading(initialLoadingState);
  });

  function showToast(message, tone = "success") {
    const id = nextToastIdRef.current++;

    setToasts((previous) => [...previous, { id, message, tone }]);

    window.setTimeout(() => {
      setToasts((previous) => previous.filter((toast) => toast.id !== id));
    }, 3200);
  }

  function dismissToast(toastId) {
    setToasts((previous) => previous.filter((toast) => toast.id !== toastId));
  }

  async function runWithLoading(key, task) {
    setLoading((previous) => ({ ...previous, [key]: true }));

    try {
      return await task();
    } finally {
      setLoading((previous) => ({ ...previous, [key]: false }));
    }
  }

  async function refreshTickets() {
    return runWithLoading("tickets", async () => {
      const data = await getTickets();
      setTickets(data);
      return data;
    });
  }

  async function refreshDepartments() {
    return runWithLoading("departments", async () => {
      const data = await getDepartments();
      setDepartments(data);
      return data;
    });
  }

  async function refreshNotifications() {
    if (currentUser?.role === "Admin") {
      setNotifications([]);
      return [];
    }

    return runWithLoading("notifications", async () => {
      const data = await getNotifications();
      setNotifications(data);
      return data;
    });
  }

  async function refreshUnreadCount() {
    if (currentUser?.role === "Admin") {
      setUnreadCount(0);
      return 0;
    }

    return runWithLoading("unreadCount", async () => {
      const data = await getUnreadNotificationCount();
      setUnreadCount(data);
      return data;
    });
  }

  async function markNotificationAsRead(
    notificationId,
    { silent = false, successMessage = "Notification marked as read" } = {},
  ) {
    if (!notificationId) {
      return null;
    }

    if (currentUser?.role === "Admin") {
      setNotifications([]);
      setUnreadCount(0);
      return null;
    }

    const targetNotification = notifications.find((item) => item.id === notificationId);

    if (targetNotification?.isRead) {
      return targetNotification;
    }

    if (targetNotification) {
      setNotifications((previous) =>
        previous.map((item) =>
          item.id === notificationId ? { ...item, isRead: true } : item,
        ),
      );
      setUnreadCount((previous) => Math.max(previous - 1, 0));
    }

    try {
      await markNotificationRead(notificationId);
      await Promise.all([refreshNotifications(), refreshUnreadCount()]);
      if (!silent) {
        showToast(successMessage);
      }
      return true;
    } catch (error) {
      await Promise.allSettled([refreshNotifications(), refreshUnreadCount()]);
      throw error;
    }
  }

  async function markNotificationsForTicketAsRead(
    ticketId,
    { silent = false, successMessage = "Notification marked as read" } = {},
  ) {
    const normalizedTicketId = Number(ticketId);

    if (!normalizedTicketId) {
      return [];
    }

    if (currentUser?.role === "Admin") {
      setNotifications([]);
      setUnreadCount(0);
      return [];
    }

    const latestNotifications = await getNotifications();
    setNotifications(latestNotifications);

    const unreadForTicket = latestNotifications.filter(
      (notification) =>
        getNotificationTicketId(notification) === normalizedTicketId &&
        !notification.isRead,
    );

    if (!unreadForTicket.length) {
      await refreshUnreadCount();
      return [];
    }

    try {
      await Promise.all(
        unreadForTicket.map((notification) => markNotificationRead(notification.id)),
      );
      await Promise.all([refreshNotifications(), refreshUnreadCount()]);

      if (!silent) {
        showToast(successMessage);
      }
    } catch (error) {
      await Promise.allSettled([refreshNotifications(), refreshUnreadCount()]);
      throw error;
    }

    return unreadForTicket;
  }

  async function refreshUsers() {
    if (currentUser?.role === "Supervisor") {
      return runWithLoading("users", async () => {
        const data = await getSupervisorDepartmentTeam();
        setSupervisorTeam(data);
        setUsers(data.agents || []);
        return data.agents || [];
      });
    }

    if (currentUser?.role !== "Admin") {
      setUsers([]);
      setSupervisorTeam(null);
      return [];
    }

    return runWithLoading("users", async () => {
      const data = await getUsers();
      setUsers(data);
      setSupervisorTeam(null);
      return data;
    });
  }

  const bootstrapWorkspace = useEffectEvent(async () => {
    setLoading((previous) => ({ ...previous, bootstrap: true }));
    setWorkspaceError("");

    try {
      const requests = [
        refreshDepartments(),
        refreshTickets(),
      ];

      if (currentUser?.role === "Admin") {
        setNotifications([]);
        setUnreadCount(0);
        requests.push(refreshUsers());
      } else {
        requests.push(refreshUnreadCount());

        if (currentUser?.role === "Supervisor") {
          requests.push(refreshUsers());
        }
      }

      const results = await Promise.allSettled(requests);
      const failed = results.find((result) => result.status === "rejected");

      if (failed?.status === "rejected") {
        setWorkspaceError(
          getApiErrorMessage(
            failed.reason,
            "Some workspace data could not be loaded.",
          ),
        );
      }
    } finally {
      setLoading((previous) => ({ ...previous, bootstrap: false }));
    }
  });

  useEffect(() => {
    if (!isAuthenticated) {
      resetWorkspace();
      return;
    }

    bootstrapWorkspace();
  }, [isAuthenticated, currentUser?.role]);

  return (
    <WorkspaceContext.Provider
      value={{
        departments,
        loading,
        notifications,
        toasts,
        dismissToast,
        refreshDepartments,
        refreshNotifications,
        refreshTickets,
        refreshUnreadCount,
        refreshUsers,
        markNotificationAsRead,
        markNotificationsForTicketAsRead,
        showToast,
        supervisorTeam,
        tickets,
        unreadCount,
        users,
        workspaceError,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);

  if (!context) {
    throw new Error("useWorkspace must be used within WorkspaceProvider");
  }

  return context;
}
