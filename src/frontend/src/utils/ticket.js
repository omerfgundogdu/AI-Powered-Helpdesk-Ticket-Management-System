export const PRIORITY_OPTIONS = ["Low", "Medium", "High"];

export const STATUS_OPTIONS = [
  "Open",
  "In Progress",
  "Transferred",
  "Escalated",
  "Resolved",
  "Closed",
];

export const TICKET_STATUS_FILTER_OPTIONS = [
  "Open",
  "In Progress",
  "Transferred",
  "Escalated",
  "Resolved",
  "Closed",
];

const priorityOrder = {
  High: 3,
  Medium: 2,
  Low: 1,
};

export function getStatusTone(status) {
  switch (status) {
    case "Resolved":
    case "Closed":
      return "success";
    case "Escalated":
      return "danger";
    case "In Progress":
      return "accent";
    case "Transferred":
      return "warning";
    default:
      return "neutral";
  }
}

export function getPriorityTone(priority) {
  switch (priority) {
    case "High":
      return "danger";
    case "Medium":
      return "warning";
    default:
      return "success";
  }
}

export function getAssignedAgentDisplayName(ticket, currentUser, users = []) {
  if (!ticket?.assignedAgentId) {
    return "Unassigned";
  }

  if (currentUser?.id && ticket.assignedAgentId === currentUser.id) {
    return "You";
  }

  if (ticket.assignedAgentName?.trim()) {
    return ticket.assignedAgentName;
  }

  return (
    users.find((user) => user.id === ticket.assignedAgentId)?.name ||
    `Agent #${ticket.assignedAgentId}`
  );
}

export function sortTickets(tickets, sortBy) {
  const nextTickets = [...tickets];

  nextTickets.sort((left, right) => {
    if (sortBy === "oldest") {
      return new Date(left.createdDate) - new Date(right.createdDate);
    }

    if (sortBy === "priority") {
      return (priorityOrder[right.priority] || 0) - (priorityOrder[left.priority] || 0);
    }

    if (sortBy === "status") {
      return left.status.localeCompare(right.status);
    }

    return new Date(right.createdDate) - new Date(left.createdDate);
  });

  return nextTickets;
}

export function matchesTicketScope(ticket, scope, currentUser) {
  if (scope === "mine") {
    return ticket.userId === currentUser.id;
  }

  if (scope === "assigned") {
    return ticket.assignedAgentId === currentUser.id;
  }

  if (scope === "queue") {
    return (
      ticket.assignedAgentId == null &&
      (ticket.status === "Open" ||
        ticket.status === "Transferred" ||
        ticket.status === "Escalated")
    );
  }

  if (scope === "escalated") {
    return ticket.status === "Escalated";
  }

  return true;
}

export function matchesTicketAssignment(ticket, assignment, currentUser) {
  if (assignment === "escalated") {
    return ticket.status === "Escalated";
  }

  if (assignment === "assigned") {
    return ticket.assignedAgentId != null;
  }

  if (assignment === "unassigned") {
    return ticket.assignedAgentId == null;
  }

  if (assignment === "mine") {
    return ticket.assignedAgentId === currentUser.id;
  }

  return true;
}

export function buildDashboardStats(tickets, notifications) {
  return {
    total: tickets.length,
    open: tickets.filter((ticket) => ticket.status === "Open").length,
    inProgress: tickets.filter((ticket) => ticket.status === "In Progress").length,
    resolved: tickets.filter(
      (ticket) => ticket.status === "Resolved" || ticket.status === "Closed",
    ).length,
    escalated: tickets.filter((ticket) => ticket.status === "Escalated").length,
    unreadNotifications: notifications.filter((item) => !item.isRead).length,
  };
}

export function getDepartmentMetrics(tickets, departments) {
  return departments.map((department) => {
    const departmentTickets = tickets.filter(
      (ticket) => ticket.departmentId === department.id,
    );

    return {
      ...department,
      totalTickets: departmentTickets.length,
      openTickets: departmentTickets.filter((ticket) => ticket.status === "Open").length,
      assignedTickets: departmentTickets.filter(
        (ticket) => ticket.assignedAgentId != null,
      ).length,
      escalatedTickets: departmentTickets.filter(
        (ticket) => ticket.status === "Escalated",
      ).length,
    };
  });
}
