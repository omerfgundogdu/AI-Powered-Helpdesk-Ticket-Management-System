import { Link } from "react-router-dom";
import Badge from "./Badge";
import EmptyState from "./EmptyState";
import Icon from "./Icon";
import StatCard from "./StatCard";
import {
  getAdminOverviewMetrics,
  getDepartmentSummaries,
} from "../utils/adminMetrics";
import { formatDate, getInitials } from "../utils/format";
import { getPriorityTone, getStatusTone } from "../utils/ticket";

function sortTicketsByNewest(tickets) {
  return [...tickets]
    .sort((left, right) => new Date(right.createdDate) - new Date(left.createdDate))
    .slice(0, 5);
}

function sortUsersByNewest(users) {
  return [...users].sort((left, right) => right.id - left.id).slice(0, 5);
}

function AdminDashboardOverview({ departments, loading, tickets, users }) {
  const metrics = getAdminOverviewMetrics(users, departments, tickets);
  const departmentSummaries = getDepartmentSummaries(departments, users, tickets);
  const recentTickets = sortTicketsByNewest(tickets);
  const recentUsers = sortUsersByNewest(users);
  const departmentNames = new Map(
    departments.map((department) => [department.id, department.name]),
  );
  const cards = [
    { icon: "users", label: "Total Users", tone: "accent", value: metrics.totalUsers },
    {
      icon: "departments",
      label: "Total Departments",
      tone: "accent",
      value: metrics.totalDepartments,
    },
    {
      icon: "tickets",
      label: "Active Tickets",
      tone: "warning",
      value: metrics.activeTickets,
    },
    {
      icon: "spark",
      label: "Resolved Tickets",
      tone: "success",
      value: metrics.resolvedTickets,
    },
    {
      icon: "escalation",
      label: "Escalated Tickets",
      tone: "danger",
      value: metrics.escalatedTickets,
    },
    {
      icon: "queue",
      label: "Open Tickets",
      tone: "accent",
      value: metrics.openTickets,
    },
  ];

  return (
    <div className="admin-dashboard">
      <section className="admin-dashboard__stats">
        {cards.map((card) => (
          <StatCard
            icon={card.icon}
            key={card.label}
            label={card.label}
            tone={card.tone}
            value={card.value}
          />
        ))}
      </section>

      <section className="admin-dashboard__panel-grid">
        <article className="surface-card admin-dashboard__panel">
          <div className="admin-dashboard__panel-head">
            <div>
              <span className="eyebrow">Monitoring</span>
              <h3>Recent Tickets</h3>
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
            <div className="admin-dashboard__ticket-list">
              {recentTickets.map((ticket) => (
                <Link
                  className="admin-dashboard__ticket"
                  key={ticket.id}
                  to={`/tickets/${ticket.id}`}
                >
                  <div>
                    <strong>{ticket.title}</strong>
                    <span>{ticket.userName}</span>
                  </div>
                  <div className="admin-dashboard__ticket-meta">
                    <Badge tone={getStatusTone(ticket.status)}>{ticket.status}</Badge>
                    <Badge tone={getPriorityTone(ticket.priority)}>{ticket.priority}</Badge>
                    <time>{formatDate(ticket.createdDate)}</time>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              className="empty-state--compact"
              description="New system tickets will appear here."
              title="No tickets available"
            />
          )}
        </article>

        <article className="surface-card admin-dashboard__panel">
          <div className="admin-dashboard__panel-head">
            <div>
              <span className="eyebrow">Directory</span>
              <h3>Recent Users</h3>
            </div>
            <Link className="text-link" to="/users">
              Manage users
            </Link>
          </div>

          {loading.users && !recentUsers.length ? (
            <div className="stack-skeleton">
              <div className="skeleton skeleton--block" />
              <div className="skeleton skeleton--block" />
              <div className="skeleton skeleton--block" />
            </div>
          ) : recentUsers.length ? (
            <div className="admin-dashboard__user-list">
              {recentUsers.map((user) => (
                <article className="admin-dashboard__user" key={user.id}>
                  <div className="admin-dashboard__user-avatar">
                    {getInitials(user.name)}
                  </div>
                  <div className="admin-dashboard__user-copy">
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                  </div>
                  <div className="admin-dashboard__user-meta">
                    <Badge tone={user.role === "Admin" ? "danger" : "accent"}>
                      {user.role}
                    </Badge>
                    <span>
                      {departmentNames.get(user.departmentId) || "No department"}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              className="empty-state--compact"
              description="Users will appear after accounts are created."
              icon="users"
              title="No users available"
            />
          )}
        </article>
      </section>

      <section className="surface-card admin-dashboard__departments">
        <div className="admin-dashboard__panel-head">
          <div>
            <span className="eyebrow">Organization</span>
            <h3>Department Summary</h3>
          </div>
          <div className="button-row">
            <Link className="text-link" to="/departments">
              Manage departments
            </Link>
            <Link className="text-link" to="/statistics">
              View statistics
            </Link>
          </div>
        </div>

        {departmentSummaries.length ? (
          <div className="admin-dashboard__department-grid">
            {departmentSummaries.map((department) => (
              <article className="admin-dashboard__department" key={department.id}>
                <div className="admin-dashboard__department-head">
                  <div className="admin-dashboard__department-icon">
                    <Icon name="departments" />
                  </div>
                  <strong>{department.name}</strong>
                </div>
                <dl>
                  <div>
                    <dt>Users</dt>
                    <dd>{department.userCount}</dd>
                  </div>
                  <div>
                    <dt>Active</dt>
                    <dd>{department.activeTickets}</dd>
                  </div>
                  <div>
                    <dt>Resolved</dt>
                    <dd>{department.resolvedTickets}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            className="empty-state--compact"
            description="Configured departments will appear here."
            icon="departments"
            title="No departments available"
          />
        )}
      </section>
    </div>
  );
}

export default AdminDashboardOverview;
