export const ACTIVE_TICKET_STATUSES = new Set([
  "Open",
  "In Progress",
  "Transferred",
  "Escalated",
]);

export const RESOLVED_TICKET_STATUSES = new Set(["Resolved", "Closed"]);

export const TICKET_STATUS_VALUES = [
  "Open",
  "In Progress",
  "Transferred",
  "Escalated",
  "Resolved",
  "Closed",
];

export const USER_ROLE_VALUES = ["User", "Agent", "Supervisor", "Admin"];
export const PRIORITY_VALUES = ["Low", "Medium", "High"];

export function getAdminOverviewMetrics(users, departments, tickets) {
  return {
    totalUsers: users.length,
    totalDepartments: departments.length,
    activeTickets: tickets.filter((ticket) =>
      ACTIVE_TICKET_STATUSES.has(ticket.status),
    ).length,
    resolvedTickets: tickets.filter((ticket) =>
      RESOLVED_TICKET_STATUSES.has(ticket.status),
    ).length,
    escalatedTickets: tickets.filter((ticket) => ticket.status === "Escalated").length,
    openTickets: tickets.filter((ticket) => ticket.status === "Open").length,
  };
}

export function getDepartmentSummaries(departments, users, tickets) {
  return departments.map((department) => {
    const departmentTickets = tickets.filter(
      (ticket) => ticket.departmentId === department.id,
    );

    return {
      ...department,
      userCount: users.filter((user) => user.departmentId === department.id).length,
      totalTickets: departmentTickets.length,
      activeTickets: departmentTickets.filter((ticket) =>
        ACTIVE_TICKET_STATUSES.has(ticket.status),
      ).length,
      resolvedTickets: departmentTickets.filter((ticket) =>
        RESOLVED_TICKET_STATUSES.has(ticket.status),
      ).length,
      escalatedTickets: departmentTickets.filter(
        (ticket) => ticket.status === "Escalated",
      ).length,
    };
  });
}

export function getDistribution(items, values, getValue) {
  return values.map((value) => ({
    label: value,
    value: items.filter((item) => getValue(item) === value).length,
  }));
}
