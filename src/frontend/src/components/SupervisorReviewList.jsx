import { Link } from "react-router-dom";
import Badge from "./Badge";
import EmptyState from "./EmptyState";
import Icon from "./Icon";
import { cn } from "../utils/cn";
import { formatDate } from "../utils/format";
import {
  getAssignedAgentDisplayName,
  getPriorityTone,
  getStatusTone,
} from "../utils/ticket";

function SupervisorReviewList({
  tickets,
  users,
  currentUser,
  emptyTitle,
  emptyDescription,
}) {
  if (!tickets.length) {
    return (
      <EmptyState
        className="empty-state--compact supervisor-review-list__empty"
        description={emptyDescription}
        icon="tickets"
        title={emptyTitle}
      />
    );
  }

  return (
    <div className="supervisor-review-list">
      {tickets.map((ticket) => {
        const isEscalated = ticket.status === "Escalated";

        return (
          <article
            className={cn(
              "supervisor-review-card",
              isEscalated && "supervisor-review-card--escalated",
            )}
            key={ticket.id}
          >
            <div className="supervisor-review-card__main">
              <div className="supervisor-review-card__badges">
                  <Badge tone={getStatusTone(ticket.status)}>{ticket.status}</Badge>
                  <Badge tone={getPriorityTone(ticket.priority)}>{ticket.priority}</Badge>
              </div>

              <div className="supervisor-review-card__content">
                <h2>{ticket.title}</h2>
                <p>{ticket.description || "No description provided."}</p>
              </div>

              <dl className="supervisor-review-card__meta">
                <div>
                  <dt>Created By</dt>
                  <dd>{ticket.userName}</dd>
                </div>
                <div>
                  <dt>Assigned To</dt>
                  <dd>{getAssignedAgentDisplayName(ticket, currentUser, users)}</dd>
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

            <div className="supervisor-review-card__actions">
              <Link className="primary-button supervisor-review-card__action" to={`/tickets/${ticket.id}`}>
                Review
                <Icon name="chevronRight" />
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default SupervisorReviewList;
