import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import { useWorkspace } from "../contexts/WorkspaceContext";
import {
  getAdminOverviewMetrics,
  getDepartmentSummaries,
  getDistribution,
  PRIORITY_VALUES,
  TICKET_STATUS_VALUES,
  USER_ROLE_VALUES,
} from "../utils/adminMetrics";

function DistributionCard({ title, items, total, totalLabel }) {
  return (
    <article className="surface-card system-statistics__distribution">
      <div className="system-statistics__distribution-head">
        <div className="system-statistics__distribution-heading">
          <h3>{title}</h3>
          <p>{totalLabel}</p>
        </div>
      </div>

      <div className="system-statistics__distribution-list">
        {items.map((item) => {
          const percentage = total ? Math.round((item.value / total) * 100) : 0;

          return (
            <div className="system-statistics__distribution-item" key={item.label}>
              <div className="system-statistics__distribution-row">
                <span className="system-statistics__distribution-label">{item.label}</span>
                <strong className="system-statistics__distribution-value">
                  {item.value} ({percentage}%)
                </strong>
              </div>
              <div
                aria-label={`${item.label}: ${item.value} (${percentage}%)`}
                className="system-statistics__bar"
                role="img"
              >
                <span style={{ width: `${percentage}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
}

function SystemStatisticsPage() {
  const { departments, tickets, users } = useWorkspace();
  const overview = getAdminOverviewMetrics(users, departments, tickets);
  const departmentSummaries = getDepartmentSummaries(departments, users, tickets);
  const statusDistribution = getDistribution(
    tickets,
    TICKET_STATUS_VALUES,
    (ticket) => ticket.status,
  );
  const roleDistribution = getDistribution(users, USER_ROLE_VALUES, (user) => user.role);
  const priorityDistribution = getDistribution(
    tickets,
    PRIORITY_VALUES,
    (ticket) => ticket.priority,
  );

  return (
    <div className="page-stack system-statistics-page">
      <PageHeader
        eyebrow="Administration"
        title="System Statistics"
        description="Review ticket activity, user roles, priorities, and department workload using current system data."
      />

      <section className="system-statistics__summary">
        <StatCard icon="tickets" label="Total Tickets" value={tickets.length} />
        <StatCard
          icon="users"
          label="Total Users"
          tone="accent"
          value={overview.totalUsers}
        />
        <StatCard
          icon="departments"
          label="Departments"
          tone="accent"
          value={overview.totalDepartments}
        />
        <StatCard
          icon="escalation"
          label="Escalated"
          tone="danger"
          value={overview.escalatedTickets}
        />
      </section>

      <section className="system-statistics__distribution-grid">
        <DistributionCard
          items={statusDistribution}
          title="Ticket Status"
          total={tickets.length}
          totalLabel={`${tickets.length} tickets`}
        />
        <DistributionCard
          items={roleDistribution}
          title="User Roles"
          total={users.length}
          totalLabel={`${users.length} users`}
        />
        <DistributionCard
          items={priorityDistribution}
          title="Priority Levels"
          total={tickets.length}
          totalLabel={`${tickets.length} tickets`}
        />
      </section>

      <section className="surface-card system-statistics__department-table">
        <div className="system-statistics__section-head">
          <div>
            <span className="eyebrow">Departments</span>
            <h3>Department Workload Summary</h3>
          </div>
          <span>{departmentSummaries.length} departments</span>
        </div>

        <div className="table-shell">
          <table className="data-table">
            <thead>
              <tr>
                <th>Department</th>
                <th>Users</th>
                <th>Total Tickets</th>
                <th>Active</th>
                <th>Resolved</th>
              </tr>
            </thead>
            <tbody>
              {departmentSummaries.map((department) => (
                <tr key={department.id}>
                  <td>
                    <strong>{department.name}</strong>
                  </td>
                  <td>{department.userCount}</td>
                  <td>{department.totalTickets}</td>
                  <td>{department.activeTickets}</td>
                  <td>{department.resolvedTickets}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="surface-card system-statistics__escalations">
        <div className="system-statistics__section-head">
          <div>
            <span className="eyebrow">Attention</span>
            <h3>Escalated Tickets by Department</h3>
          </div>
          <span>{overview.escalatedTickets} escalated</span>
        </div>

        <div className="system-statistics__escalation-grid">
          {departmentSummaries.map((department) => (
            <article key={department.id}>
              <span>{department.name}</span>
              <strong>{department.escalatedTickets}</strong>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export default SystemStatisticsPage;
