import { Link } from "react-router-dom";
import EmptyState from "./EmptyState";
import Icon from "./Icon";
import StatCard from "./StatCard";

const activeStatuses = new Set([
  "Open",
  "In Progress",
  "Transferred",
  "Escalated",
]);

const resolvedStatuses = new Set(["Resolved", "Closed"]);

function SupervisorDashboardOverview({
  departments,
  greetingTitle,
  isLoading,
  supervisorTeam,
  tickets,
}) {
  const departmentId =
    supervisorTeam?.departmentId ?? tickets[0]?.departmentId ?? null;
  const department = departments.find((item) => item.id === departmentId);
  const departmentTickets = departmentId
    ? tickets.filter((ticket) => ticket.departmentId === departmentId)
    : tickets;
  const hasAgentDirectory = Boolean(supervisorTeam);
  const departmentAgents = supervisorTeam?.agents || [];

  const healthCards = [
    {
      icon: "departments",
      label: "Department",
      meta: "Your current operational scope",
      tone: "accent",
      value: supervisorTeam?.departmentName || department?.name || "Not available",
    },
    {
      icon: "tickets",
      label: "Active Tickets",
      meta: "Open work across the department",
      tone: "accent",
      value: departmentTickets.filter((ticket) => activeStatuses.has(ticket.status)).length,
    },
    {
      icon: "escalation",
      label: "Waiting Review",
      meta: "Escalated tickets requiring attention",
      tone: "danger",
      value: departmentTickets.filter((ticket) => ticket.status === "Escalated").length,
    },
    {
      icon: "spark",
      label: "Resolved Tickets",
      meta: "Resolved or closed department work",
      tone: "success",
      value: departmentTickets.filter((ticket) => resolvedStatuses.has(ticket.status)).length,
    },
    {
      icon: "users",
      label: "Total Agents",
      meta: hasAgentDirectory
        ? "Agents assigned to this department"
        : "Team directory is not available",
      tone: "warning",
      value: hasAgentDirectory ? departmentAgents.length : "—",
    },
  ];

  return (
    <div className="supervisor-dashboard">
      <section className="supervisor-dashboard__welcome">
        <span className="eyebrow">Supervisor Workspace</span>
        <h2>{greetingTitle}</h2>
        <p>Monitor department health, escalations, and team workload from one place.</p>
      </section>

      <section className="supervisor-dashboard__section">
        <div className="supervisor-dashboard__section-head">
          <div>
            <span className="eyebrow">Department Overview</span>
            <h3>Department Health</h3>
          </div>
          {department?.name ? (
            <span className="supervisor-dashboard__department">{department.name}</span>
          ) : null}
        </div>

        <div className="supervisor-dashboard__health-grid">
          {healthCards.map((card) => (
            <StatCard
              className="supervisor-dashboard__health-card"
              icon={card.icon}
              key={card.label}
              label={card.label}
              meta={card.meta}
              tone={card.tone}
              value={card.value}
            />
          ))}
        </div>
      </section>

      <section className="surface-card supervisor-dashboard__section supervisor-dashboard__team">
        <div className="supervisor-dashboard__section-head">
          <div>
            <span className="eyebrow">Agent Workload</span>
            <h3>Team Overview</h3>
          </div>
          {hasAgentDirectory ? (
            <span className="supervisor-dashboard__team-count">
              {departmentAgents.length} agent{departmentAgents.length === 1 ? "" : "s"}
            </span>
          ) : null}
        </div>

        {isLoading && !hasAgentDirectory ? (
          <div className="supervisor-dashboard__agent-grid">
            <div className="skeleton supervisor-dashboard__agent-skeleton" />
            <div className="skeleton supervisor-dashboard__agent-skeleton" />
            <div className="skeleton supervisor-dashboard__agent-skeleton" />
          </div>
        ) : hasAgentDirectory && departmentAgents.length ? (
          <div className="supervisor-dashboard__agent-grid">
            {departmentAgents.map((agent) => {
              const assignedTickets = departmentTickets.filter(
                (ticket) => ticket.assignedAgentId === agent.id,
              );
              const activeTickets = assignedTickets.filter((ticket) =>
                activeStatuses.has(ticket.status),
              ).length;
              const resolvedTickets = assignedTickets.filter((ticket) =>
                resolvedStatuses.has(ticket.status),
              ).length;
              const escalatedTickets = assignedTickets.filter(
                (ticket) => ticket.status === "Escalated",
              ).length;

              return (
                <article className="supervisor-agent-card" key={agent.id}>
                  <div className="supervisor-agent-card__identity">
                    <div className="supervisor-agent-card__avatar" aria-hidden="true">
                      <Icon name="users" />
                    </div>
                    <div>
                      <h4>{agent.name}</h4>
                      <p>{agent.email}</p>
                    </div>
                  </div>

                  <dl className="supervisor-agent-card__metrics">
                    <div>
                      <dt>Active</dt>
                      <dd>{activeTickets}</dd>
                    </div>
                    <div>
                      <dt>Resolved</dt>
                      <dd>{resolvedTickets}</dd>
                    </div>
                    <div>
                      <dt>Escalated</dt>
                      <dd>{escalatedTickets}</dd>
                    </div>
                  </dl>

                  <Link
                    className="secondary-button supervisor-agent-card__action"
                    to={`/queue?agentId=${agent.id}`}
                  >
                    View Tickets
                    <Icon name="chevronRight" />
                  </Link>
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            className="empty-state--compact supervisor-dashboard__team-empty"
            description={
              hasAgentDirectory
                ? "Agents assigned to this department will appear here."
                : "Team member details could not be loaded."
            }
            icon="users"
            title={hasAgentDirectory ? "No department agents" : "Team data could not be loaded"}
          />
        )}
      </section>
    </div>
  );
}

export default SupervisorDashboardOverview;
