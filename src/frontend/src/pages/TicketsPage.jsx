import { useDeferredValue, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AgentWorkspaceList from "../components/AgentWorkspaceList";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import SupervisorReviewList from "../components/SupervisorReviewList";
import TicketFilterBar from "../components/TicketFilterBar";
import TicketTable from "../components/TicketTable";
import { useAuth } from "../contexts/AuthContext";
import { useWorkspace } from "../contexts/WorkspaceContext";
import { getApiErrorMessage } from "../services/apiClient";
import { cn } from "../utils/cn";
import {
  matchesTicketAssignment,
  sortTickets,
  TICKET_STATUS_FILTER_OPTIONS,
} from "../utils/ticket";

const priorityFilterOptions = [
  { value: "all", label: "All priorities" },
  { value: "Low", label: "Low" },
  { value: "Medium", label: "Medium" },
  { value: "High", label: "High" },
];

const sortFilterOptions = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
];

const statusFilterOptions = [
  { value: "all", label: "All statuses" },
  ...TICKET_STATUS_FILTER_OPTIONS.map((status) => ({
    value: status,
    label: status,
  })),
];

function TicketsPage({ mode = "all" }) {
  const { currentUser } = useAuth();
  const { departments, loading, refreshTickets, tickets, users } = useWorkspace();
  const [searchParams] = useSearchParams();
  const [feedback, setFeedback] = useState("");
  const [search, setSearch] = useState("");
  const [assignmentFilter, setAssignmentFilter] = useState("all");
  const [reviewTypeFilter, setReviewTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const deferredSearch = useDeferredValue(search);

  const isAssignedExplorer = mode === "assigned";
  const isDepartmentQueue = mode === "queue";
  const isAdminMonitoringView = currentUser.role === "Admin";
  const isSupervisorWorkspace = currentUser.role === "Supervisor";
  const isAgentWorkspace = currentUser.role === "Agent";
  const isUserWorkspace = currentUser.role === "User";
  const isSupervisorReview = isSupervisorWorkspace && isAssignedExplorer;
  const isAgentAssignedWorkspace = isAgentWorkspace && isAssignedExplorer;
  const selectedAgentId = Number(searchParams.get("agentId"));
  const hasSelectedAgentFilter =
    isSupervisorWorkspace &&
    isDepartmentQueue &&
    Number.isInteger(selectedAgentId) &&
    selectedAgentId > 0;

  async function handleRefresh() {
    try {
      setFeedback("");
      await refreshTickets();
    } catch (error) {
      setFeedback(getApiErrorMessage(error, "Tickets could not be refreshed."));
    }
  }

  function getBaseTickets() {
    if (isUserWorkspace) {
      return tickets.filter((ticket) => ticket.userId === currentUser.id);
    }

    if (isAssignedExplorer) {
      if (isSupervisorWorkspace) {
        return tickets.filter(
          (ticket) =>
            ticket.assignedAgentId === currentUser.id || ticket.status === "Escalated",
        );
      }

      return tickets.filter((ticket) => ticket.assignedAgentId === currentUser.id);
    }

    return tickets;
  }

  function shouldShowDepartmentFilter() {
    return isAdminMonitoringView;
  }

  function shouldShowAssignmentFilter() {
    return isAdminMonitoringView || (isSupervisorWorkspace && isDepartmentQueue);
  }

  const baseTickets = getBaseTickets();
  const showDepartmentFilter = shouldShowDepartmentFilter();
  const showAssignmentFilter = shouldShowAssignmentFilter();

  const filteredTickets = baseTickets.filter((ticket) => {
    if (isSupervisorReview) {
      if (reviewTypeFilter === "escalated" && ticket.status !== "Escalated") {
        return false;
      }

      if (reviewTypeFilter === "mine" && ticket.assignedAgentId !== currentUser.id) {
        return false;
      }
    }

    if (showAssignmentFilter && !matchesTicketAssignment(ticket, assignmentFilter, currentUser)) {
      return false;
    }

    if (hasSelectedAgentFilter && ticket.assignedAgentId !== selectedAgentId) {
      return false;
    }

    if (!isSupervisorReview && statusFilter !== "all" && ticket.status !== statusFilter) {
      return false;
    }

    if (priorityFilter !== "all" && ticket.priority !== priorityFilter) {
      return false;
    }

    if (showDepartmentFilter && departmentFilter !== "all") {
      if (String(ticket.departmentId) !== departmentFilter) {
        return false;
      }
    }

    const haystack = `${ticket.title} ${ticket.description} ${ticket.userName}`.toLowerCase();
    return haystack.includes(deferredSearch.trim().toLowerCase());
  });

  const visibleTickets = sortTickets(filteredTickets, sortBy);
  const resultsLabel = isSupervisorReview
    ? `${visibleTickets.length} review item${visibleTickets.length === 1 ? "" : "s"}`
    : isAgentAssignedWorkspace
      ? `${visibleTickets.length} work item${visibleTickets.length === 1 ? "" : "s"}`
      : `${visibleTickets.length} ticket${visibleTickets.length === 1 ? "" : "s"} found`;
  const supervisorReviewCounts = isSupervisorReview
    ? {
        needsReview: baseTickets.length,
        escalated: baseTickets.filter((ticket) => ticket.status === "Escalated").length,
        waitingAssignment: baseTickets.filter((ticket) => ticket.assignedAgentId == null)
          .length,
        highPriority: baseTickets.filter((ticket) => ticket.priority === "High").length,
      }
    : null;
  const hasActiveFilters =
    Boolean(search.trim()) ||
    priorityFilter !== "all" ||
    (!isSupervisorReview && statusFilter !== "all") ||
    (isSupervisorReview && reviewTypeFilter !== "all") ||
    (showAssignmentFilter && assignmentFilter !== "all") ||
    (showDepartmentFilter && departmentFilter !== "all") ||
    hasSelectedAgentFilter;

  function getPageTitle() {
    if (isAssignedExplorer) {
      if (isSupervisorWorkspace) {
        return "Supervisor Review";
      }

      return "Agent Workspace";
    }

    if (isDepartmentQueue) {
      return "Department Queue";
    }

    if (isAdminMonitoringView) {
      return "All Tickets";
    }

    return "My Tickets";
  }

  function getPageDescription() {
    if (isSupervisorWorkspace && isDepartmentQueue) {
      return "Manage all tickets in your department including assigned, unassigned and escalated work.";
    }

    if (isSupervisorWorkspace && isAssignedExplorer) {
      return "Tickets requiring your review, decisions, and direct intervention.";
    }

    if (isAgentWorkspace && isDepartmentQueue) {
      return "Review visible department tickets, including your active work and unassigned requests ready for pickup.";
    }

    if (isAgentWorkspace && isAssignedExplorer) {
      return "Continue working on your assigned tickets.";
    }

    if (isAdminMonitoringView) {
      return "Monitor all tickets across the system with search, assignment, and operational filters.";
    }

    return "Review your submitted tickets and follow their latest progress.";
  }

  function getPageEyebrow() {
    if (isSupervisorWorkspace && isDepartmentQueue) {
      return "Department Operations";
    }

    if (isAssignedExplorer) {
      if (isSupervisorWorkspace) {
        return "Decision Center";
      }

      return "Personal Workspace";
    }

    if (isAdminMonitoringView) {
      return "Monitoring";
    }

    return "Ticket Explorer";
  }

  function getEmptyState() {
    if (isAgentAssignedWorkspace && !baseTickets.length) {
      return {
        title: "No assigned work",
        description: "Tickets you take ownership of or receive from your department will appear here.",
      };
    }

    if (isSupervisorReview && !baseTickets.length) {
      return {
        title: "No more tickets to review",
        description: "You're all caught up!",
      };
    }

    if (isSupervisorReview && reviewTypeFilter === "escalated" && !search.trim() && priorityFilter === "all") {
      return {
        title: "No escalated tickets",
        description: "Escalated department tickets will appear here when review is needed.",
      };
    }

    if (isSupervisorReview && reviewTypeFilter === "mine" && !search.trim() && priorityFilter === "all") {
      return {
        title: isAgentAssignedWorkspace ? "No assigned work" : "No assigned tickets",
        description: isAgentAssignedWorkspace
          ? "Tickets you take ownership of or receive from your department will appear here."
          : "Tickets assigned directly to you will appear here.",
      };
    }

    if (showAssignmentFilter && assignmentFilter === "escalated" && !search.trim() && statusFilter === "all") {
      return {
        title: "No escalated tickets",
        description: "Escalated department tickets will appear here when review is needed.",
      };
    }

    if (statusFilter !== "all" && !search.trim() && priorityFilter === "all") {
      return {
        title: `No ${statusFilter.toLowerCase()} tickets`,
        description: "Try another status or clear your filters to review more tickets.",
      };
    }

    if (showAssignmentFilter && assignmentFilter === "mine" && !search.trim() && statusFilter === "all") {
      return {
        title: "No assigned tickets",
        description: "Tickets assigned directly to you will appear here.",
      };
    }

    if (showAssignmentFilter && assignmentFilter === "unassigned" && !search.trim() && statusFilter === "all") {
      return {
        title: "No unassigned tickets",
        description: "Unassigned tickets will appear here when work is waiting in the queue.",
      };
    }

    if (showAssignmentFilter && assignmentFilter === "assigned" && !search.trim() && statusFilter === "all") {
      return {
        title: "No assigned tickets",
        description: "Assigned tickets will appear here when work is already owned by staff.",
      };
    }

    if (hasActiveFilters) {
      return {
        title: "No tickets match your filters",
        description: "Try adjusting your search or filters to broaden the results.",
      };
    }

    if (isDepartmentQueue) {
      return {
        title: "No department queue tickets",
        description: "Tickets available in your department will appear here.",
      };
    }

    if (isAssignedExplorer) {
      if (isSupervisorWorkspace) {
        return {
          title: "No tickets need supervisor review",
          description: "Escalated or directly assigned tickets will appear here.",
        };
      }

      return {
        title: "No assigned tickets",
        description: "Tickets assigned directly to you will appear here.",
      };
    }

    if (isAdminMonitoringView) {
      return {
        title: "No tickets available",
        description: "Tickets will appear here when work is created in the system.",
      };
    }

    if (isUserWorkspace) {
      return {
        title: "No tickets yet",
        description: "Tickets you create will appear here.",
      };
    }

    return {
      title: "No visible tickets",
      description: "Tickets available to your workspace will appear here.",
    };
  }

  const filterControls = [];

  if (showDepartmentFilter) {
    filterControls.push({
      id: "department",
      label: "Department",
      value: departmentFilter,
      onChange: setDepartmentFilter,
      options: [
        { value: "all", label: "All departments" },
        ...departments.map((department) => ({
          value: String(department.id),
          label: department.name,
        })),
      ],
    });
  }

  if (showAssignmentFilter) {
    filterControls.push({
      id: "assignment",
      label: "Assignment",
      value: assignmentFilter,
      onChange: setAssignmentFilter,
      options: [
        { value: "all", label: "All" },
        { value: "unassigned", label: "Unassigned" },
        { value: "assigned", label: "Assigned" },
        ...(isSupervisorWorkspace && isDepartmentQueue
          ? [
              { value: "escalated", label: "Escalated" },
              { value: "mine", label: "Assigned to Me" },
            ]
          : []),
      ],
    });
  }

  if (isSupervisorReview) {
    filterControls.push({
      id: "reviewType",
      label: "Review Type",
      value: reviewTypeFilter,
      onChange: setReviewTypeFilter,
      options: [
        { value: "all", label: "All" },
        { value: "escalated", label: "Escalated" },
        { value: "mine", label: "Assigned To Me" },
      ],
    });
  } else {
    filterControls.push({
      id: "status",
      label: "Status",
      value: statusFilter,
      onChange: setStatusFilter,
      options: statusFilterOptions,
    });
  }

  filterControls.push(
    {
      id: "priority",
      label: "Priority",
      value: priorityFilter,
      onChange: setPriorityFilter,
      options: priorityFilterOptions,
    },
    {
      id: "sort",
      label: "Sort",
      value: sortBy,
      onChange: setSortBy,
      options: sortFilterOptions,
    },
  );

  const emptyState = getEmptyState();
  const showNewTicketAction = currentUser.role === "User";

  return (
    <div className={cn("page-stack", "ticket-explorer-page", isAssignedExplorer && "ticket-explorer-page--assigned")}>
      <PageHeader
        eyebrow={getPageEyebrow()}
        title={getPageTitle()}
        description={getPageDescription()}
        actions={
          <div className="button-row">
            <button className="secondary-button" onClick={handleRefresh} type="button">
              Refresh
            </button>
            {showNewTicketAction ? (
              <Link className="primary-button" to="/tickets/new">
                New ticket
              </Link>
            ) : null}
          </div>
        }
      />

      {feedback ? <div className="form-alert">{feedback}</div> : null}

      {isSupervisorReview && supervisorReviewCounts ? (
        <section className="supervisor-review-page__stats">
          <StatCard
            icon="tickets"
            label="Needs Review"
            meta="Escalated or unassigned tickets needing attention"
            tone="accent"
            value={supervisorReviewCounts.needsReview}
          />
          <StatCard
            icon="escalation"
            label="Escalated"
            meta="Department tickets awaiting escalation review"
            tone="danger"
            value={supervisorReviewCounts.escalated}
          />
          <StatCard
            icon="queue"
            label="Waiting Assignment"
            meta="Tickets waiting for an agent assignment"
            tone="warning"
            value={supervisorReviewCounts.waitingAssignment}
          />
          <StatCard
            icon="dashboard"
            label="High Priority"
            meta="High priority tickets needing timely attention"
            tone="success"
            value={supervisorReviewCounts.highPriority}
          />
        </section>
      ) : null}

      <TicketFilterBar
        filters={filterControls}
        onSearchChange={setSearch}
        searchPlaceholder="Search title, description, or requester"
        searchValue={search}
      />

      {hasSelectedAgentFilter ? (
        <div className="ticket-explorer-page__agent-filter">
          <div>
            <span>Agent workload view</span>
            <strong>
              Showing tickets assigned to{" "}
              {users.find((user) => user.id === selectedAgentId)?.name ||
                `Agent #${selectedAgentId}`}
            </strong>
          </div>
          <Link className="secondary-button" to="/queue">
            Clear agent filter
          </Link>
        </div>
      ) : null}

      {isSupervisorReview ? (
        <section className="supervisor-review-page__results">
          <div className="supervisor-review-page__results-head">
            <p className="ticket-explorer-page__results-count">{resultsLabel}</p>
            {loading.tickets ? (
              <span className="ticket-explorer-page__results-meta">Refreshing tickets...</span>
            ) : null}
          </div>
          <SupervisorReviewList
            currentUser={currentUser}
            emptyDescription={emptyState.description}
            emptyTitle={emptyState.title}
            tickets={visibleTickets}
            users={users}
          />
        </section>
      ) : isAgentAssignedWorkspace ? (
        <section className="agent-workspace-page__results">
          <div className="agent-workspace-page__results-head">
            <p className="ticket-explorer-page__results-count">{resultsLabel}</p>
            {loading.tickets ? (
              <span className="ticket-explorer-page__results-meta">Refreshing tickets...</span>
            ) : null}
          </div>
          <AgentWorkspaceList
            departments={departments}
            emptyDescription={emptyState.description}
            emptyTitle={emptyState.title}
            tickets={visibleTickets}
          />
        </section>
      ) : (
        <section className="surface-card ticket-explorer-page__results">
          <div className="ticket-explorer-page__results-head">
            <p className="ticket-explorer-page__results-count">{resultsLabel}</p>
            {loading.tickets ? (
              <span className="ticket-explorer-page__results-meta">Refreshing tickets...</span>
            ) : null}
          </div>
          <TicketTable
            currentUser={currentUser}
            departments={departments}
            emptyDescription={emptyState.description}
            emptyTitle={emptyState.title}
            tickets={visibleTickets}
            users={users}
          />
        </section>
      )}
    </div>
  );
}

export default TicketsPage;
