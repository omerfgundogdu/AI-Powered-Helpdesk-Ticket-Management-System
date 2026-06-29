import { Link } from "react-router-dom";
import Badge from "./Badge";
import EmptyState from "./EmptyState";
import { formatDate } from "../utils/format";
import {
  getAssignedAgentDisplayName,
  getPriorityTone,
  getStatusTone,
} from "../utils/ticket";

function TicketTable({
  tickets,
  departments,
  users,
  currentUser,
  emptyTitle = "No tickets yet",
  emptyDescription = "Once tickets start moving through the system, they will show up here.",
}) {
  if (!tickets.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  function getDepartmentName(departmentId) {
    return departments.find((item) => item.id === departmentId)?.name || "Unknown";
  }

  return (
    <div className="table-shell">
      <table className="data-table">
        <thead>
          <tr>
            <th className="data-table__col--title">Ticket</th>
            <th>Created By</th>
            <th>Department</th>
            <th>Status</th>
            <th>Priority</th>
            <th>Assigned To</th>
            <th className="data-table__col--date">Created</th>
            <th className="data-table__col--action">Action</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={ticket.id}>
              <td className="data-table__cell--title">
                <div className="data-table__title-cell">
                  <strong>{ticket.title}</strong>
                  <span>{ticket.description || "No description provided."}</span>
                </div>
              </td>
              <td className="data-table__cell--nowrap">{ticket.userName}</td>
              <td className="data-table__cell--nowrap">{getDepartmentName(ticket.departmentId)}</td>
              <td className="data-table__cell--compact">
                <Badge tone={getStatusTone(ticket.status)}>{ticket.status}</Badge>
              </td>
              <td className="data-table__cell--compact">
                <Badge tone={getPriorityTone(ticket.priority)}>{ticket.priority}</Badge>
              </td>
              <td className="data-table__cell--nowrap">
                {getAssignedAgentDisplayName(ticket, currentUser, users)}
              </td>
              <td className="data-table__cell--date">{formatDate(ticket.createdDate)}</td>
              <td className="data-table__cell--action">
                <Link className="data-table__open-link" to={`/tickets/${ticket.id}`}>
                  Open
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TicketTable;
