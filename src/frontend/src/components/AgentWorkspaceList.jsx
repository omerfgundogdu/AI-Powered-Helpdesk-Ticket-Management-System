import { Link } from "react-router-dom";
import Badge from "./Badge";
import EmptyState from "./EmptyState";
import Icon from "./Icon";
import { formatDate } from "../utils/format";
import { getPriorityTone, getStatusTone } from "../utils/ticket";

function AgentWorkspaceList({
  departments,
  emptyDescription,
  emptyTitle,
  tickets,
}) {
  function getDepartmentName(departmentId) {
    return departments.find((department) => department.id === departmentId)?.name || "Unknown";
  }

  function renderTicketCard(ticket) {
    return (
      <article className="agent-workspace-card" key={ticket.id}>
        <div className="agent-workspace-card__main">
          <div className="agent-workspace-card__badges">
            <Badge tone={getStatusTone(ticket.status)}>{ticket.status}</Badge>
            <Badge tone={getPriorityTone(ticket.priority)}>{ticket.priority}</Badge>
          </div>

          <div className="agent-workspace-card__content">
            <h2>{ticket.title}</h2>
            <p>{ticket.description || "No description provided."}</p>
          </div>

          <dl className="agent-workspace-card__meta">
            <div>
              <dt>Created By</dt>
              <dd>{ticket.userName}</dd>
            </div>
            <div>
              <dt>Department</dt>
              <dd>{getDepartmentName(ticket.departmentId)}</dd>
            </div>
            <div>
              <dt>Created</dt>
              <dd>{formatDate(ticket.createdDate)}</dd>
            </div>
            <div>
              <dt>Ticket ID</dt>
              <dd>#{ticket.id}</dd>
            </div>
          </dl>
        </div>

        <div className="agent-workspace-card__actions">
          <Link
            className="primary-button agent-workspace-card__action"
            to={`/tickets/${ticket.id}`}
          >
            Open Workspace
            <Icon name="chevronRight" />
          </Link>
        </div>
      </article>
    );
  }

  const sections = [
    {
      title: "My Active Work",
      tickets: tickets.filter(
        (ticket) => ticket.status === "Open" || ticket.status === "In Progress",
      ),
    },
    {
      title: "Recently Resolved",
      tickets: tickets.filter(
        (ticket) => ticket.status === "Resolved" || ticket.status === "Closed",
      ),
    },
    {
      title: "Needs Attention",
      tickets: tickets.filter((ticket) => ticket.status === "Escalated"),
    },
  ].filter((section) => section.tickets.length);

  if (!tickets.length || !sections.length) {
    return (
      <EmptyState
        className="empty-state--compact agent-workspace-list__empty"
        description={emptyDescription}
        icon="tickets"
        title={emptyTitle}
      />
    );
  }

  return (
    <div className="agent-workspace-sections">
      {sections.map((section) => (
        <section className="agent-workspace-section" key={section.title}>
          <div className="agent-workspace-section__head">
            <h2>{section.title}</h2>
          </div>
          <div className="agent-workspace-list">
            {section.tickets.map(renderTicketCard)}
          </div>
        </section>
      ))}
    </div>
  );
}

export default AgentWorkspaceList;
