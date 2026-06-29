import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Badge from "../components/Badge";
import EmptyState from "../components/EmptyState";
import Icon from "../components/Icon";
import { useAuth } from "../contexts/AuthContext";
import { useWorkspace } from "../contexts/WorkspaceContext";
import { getApiErrorMessage } from "../services/apiClient";
import {
  addTicketMessage,
  assignTicket,
  escalateTicket,
  getTicket,
  getTicketMessages,
  takeTicketOwnership,
  transferTicket,
  updateTicketStatus,
} from "../services/ticketService";
import {
  formatDate,
  formatDateTime,
  getInitials,
  resolveAttachmentUrl,
} from "../utils/format";
import { cn } from "../utils/cn";
import {
  getAssignedAgentDisplayName,
  getPriorityTone,
  getStatusTone,
  STATUS_OPTIONS,
} from "../utils/ticket";

const AGENT_STATUS_OPTIONS = STATUS_OPTIONS.filter(
  (status) => status !== "Escalated" && status !== "Transferred",
);

const SUPERVISOR_STATUS_OPTIONS = STATUS_OPTIONS.filter(
  (status) => status !== "Escalated",
);
const CLOSED_TICKET_HELPER_TEXT = "This ticket is closed and can no longer be modified.";

function sortMessagesByCreatedDate(messages) {
  return [...messages].sort((left, right) => {
    const createdDateDifference =
      new Date(left.createdDate) - new Date(right.createdDate);

    if (createdDateDifference !== 0) {
      return createdDateDifference;
    }

    return (left.id || 0) - (right.id || 0);
  });
}

function getReplyComposerState(ticket, currentUser) {
  if (!ticket || !currentUser) {
    return {
      canReply: false,
      helperText: "",
      visible: false,
    };
  }

  if (currentUser.role === "Admin") {
    return {
      canReply: false,
      helperText: "",
      visible: false,
    };
  }

  const isClosedTicket = ticket.status === "Closed";

  if (currentUser.role === "User") {
    const isOwner = ticket.userId === currentUser.id;

    return {
      canReply: isOwner && !isClosedTicket,
      helperText: isOwner && isClosedTicket ? CLOSED_TICKET_HELPER_TEXT : "",
      visible: isOwner,
    };
  }

  if (currentUser.role === "Supervisor") {
    return {
      canReply: !isClosedTicket,
      helperText: isClosedTicket ? CLOSED_TICKET_HELPER_TEXT : "",
      visible: true,
    };
  }

  if (currentUser.role === "Agent") {
    if (ticket.assignedAgentId === currentUser.id) {
      return {
        canReply: !isClosedTicket,
        helperText: isClosedTicket ? CLOSED_TICKET_HELPER_TEXT : "",
        visible: true,
      };
    }

    return {
      canReply: false,
      helperText: isClosedTicket
        ? CLOSED_TICKET_HELPER_TEXT
        : ticket.assignedAgentId == null
          ? "Claim this ticket to reply."
          : "This ticket is assigned to another agent.",
      visible: true,
    };
  }

  return {
    canReply: false,
    helperText: "",
    visible: false,
  };
}

function TicketDetailPage() {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const {
    departments,
    markNotificationsForTicketAsRead,
    refreshTickets,
    refreshUnreadCount,
    refreshUsers,
    showToast,
    tickets,
    users,
  } = useWorkspace();
  const seededTicket = tickets.find((item) => item.id === Number(ticketId)) || null;
  const [ticket, setTicket] = useState(seededTicket);
  const [messages, setMessages] = useState([]);
  const [feedback, setFeedback] = useState("");
  const [isLoadingTicket, setIsLoadingTicket] = useState(!seededTicket);
  const [isLoadingMessages, setIsLoadingMessages] = useState(true);
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [activeAction, setActiveAction] = useState("");
  const [messageContent, setMessageContent] = useState("");
  const [attachment, setAttachment] = useState(null);
  const [statusValue, setStatusValue] = useState("Open");
  const [transferDepartmentId, setTransferDepartmentId] = useState("");
  const [agentId, setAgentId] = useState("");
  const [escalationReason, setEscalationReason] = useState("");
  const attachmentInputRef = useRef(null);
  const isSendingMessageRef = useRef(false);
  const textAreaRef = useRef(null);
  const conversationViewportRef = useRef(null);
  const pendingComposerResetRef = useRef(false);
  const processedNotificationTicketRef = useRef(null);
  const [workflowFeedback, setWorkflowFeedback] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const statusOptions =
    currentUser.role === "Agent"
      ? AGENT_STATUS_OPTIONS
      : currentUser.role === "Supervisor"
        ? SUPERVISOR_STATUS_OPTIONS
        : STATUS_OPTIONS;
  const selectedStatusValue = statusOptions.includes(statusValue) ? statusValue : "";
  const orderedMessages = sortMessagesByCreatedDate(messages);
  const replyComposerState = getReplyComposerState(ticket, currentUser);

  useEffect(() => {
    if (seededTicket) {
      setTicket(seededTicket);
      setStatusValue(seededTicket.status);
      setTransferDepartmentId(String(seededTicket.departmentId));
      setAgentId(seededTicket.assignedAgentId ? String(seededTicket.assignedAgentId) : "");
    }
  }, [seededTicket]);

  const syncTicket = useEffectEvent(async () => {
    setIsLoadingTicket(true);

    try {
      const data = await getTicket(Number(ticketId));
      setTicket(data);
      setStatusValue(data.status);
      setTransferDepartmentId(String(data.departmentId));
      setAgentId(data.assignedAgentId ? String(data.assignedAgentId) : "");
    } catch (error) {
      setTicket(null);
      setFeedback(getApiErrorMessage(error, "Ticket details could not be loaded."));
    } finally {
      setIsLoadingTicket(false);
    }
  });

  const syncMessages = useEffectEvent(async () => {
    setIsLoadingMessages(true);

    try {
      const data = await getTicketMessages(Number(ticketId));
      setMessages(sortMessagesByCreatedDate(data));
    } catch (error) {
      setFeedback(getApiErrorMessage(error, "Ticket messages could not be loaded."));
    } finally {
      setIsLoadingMessages(false);
    }
  });

  const primeTicketWorkspace = useEffectEvent(async () => {
    const requests = [syncTicket(), syncMessages()];

    if (currentUser.role === "Admin") {
      requests.push(refreshUsers().catch(() => null));
    }

    await Promise.all(requests);
  });

  useEffect(() => {
    primeTicketWorkspace();
  }, [ticketId, currentUser.role]);

  const syncTicketNotifications = useEffectEvent(async (routeTicketId) => {
    try {
      await markNotificationsForTicketAsRead(routeTicketId, { silent: true });
    } catch {
      // Ticket detail should remain usable even if read-state sync fails.
    }
  });

  useEffect(() => {
    const routeTicketId = Number(ticketId);
    const syncKey = `${currentUser.id}:${routeTicketId}`;

    if (!currentUser?.id || !routeTicketId || currentUser.role === "Admin") {
      return;
    }

    if (processedNotificationTicketRef.current === syncKey) {
      return;
    }

    processedNotificationTicketRef.current = syncKey;
    void syncTicketNotifications(routeTicketId);
  }, [currentUser?.id, currentUser.role, ticketId]);

  useEffect(() => {
    if (!imagePreview) {
      return;
    }

    const previousOverflow = document.body.style.overflow;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setImagePreview(null);
      }
    }

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [imagePreview]);

  function getDepartmentName(departmentId) {
    return departments.find((department) => department.id === departmentId)?.name || "Unknown";
  }

  function resolveAssignedAgentName(assignedAgentId, { preferYou = true } = {}) {
    return getAssignedAgentDisplayName(
      {
        assignedAgentId,
        assignedAgentName: ticket?.assignedAgentName,
      },
      preferYou ? currentUser : null,
      users,
    );
  }

  function getAssignedAgentName() {
    return resolveAssignedAgentName(ticket?.assignedAgentId);
  }

  function getMessageRoleLabel(message) {
    if (message.senderRole === "User") {
      return "Requester";
    }

    if (message.senderRole === "Agent") {
      return message.senderDepartmentName
        ? `${message.senderDepartmentName} Agent`
        : "Agent";
    }

    if (message.senderRole === "Supervisor") {
      return message.senderDepartmentName
        ? `${message.senderDepartmentName} Supervisor`
        : "Supervisor";
    }

    if (message.userName === ticket?.userName) {
      return "Requester";
    }

    return message.senderRole || "Staff";
  }

  function getAttachmentKind(message) {
    const contentType = message.attachmentContentType?.toLowerCase() || "";
    const fileName = message.attachmentFileName?.toLowerCase() || "";

    if (
      contentType.startsWith("image/") ||
      /\.(png|jpe?g|gif|webp|bmp)$/i.test(fileName)
    ) {
      return "image";
    }

    if (contentType === "application/pdf" || fileName.endsWith(".pdf")) {
      return "pdf";
    }

    return "file";
  }

  function getAttachmentTypeLabel(fileName = "") {
    const extension = fileName.split(".").pop()?.trim();

    if (!extension || extension === fileName) {
      return "FILE";
    }

    return extension.toUpperCase();
  }

  function scrollConversationToBottom(behavior = "auto") {
    const viewport = conversationViewportRef.current;

    if (!viewport) {
      return;
    }

    viewport.scrollTo({
      top: viewport.scrollHeight,
      behavior,
    });
  }

  function renderAttachmentPreview(message) {
    if (!message.attachmentUrl) {
      return null;
    }

    const attachmentUrl = resolveAttachmentUrl(message.attachmentUrl);

    if (!attachmentUrl) {
      return null;
    }

    const attachmentName = message.attachmentFileName || "Attachment";
    const attachmentKind = getAttachmentKind(message);

    if (attachmentKind === "image") {
      return (
        <button
          className="attachment-preview attachment-preview--image attachment-preview--button"
          onClick={() =>
            setImagePreview({
              name: attachmentName,
              url: attachmentUrl,
            })
          }
          type="button"
        >
          <img alt={attachmentName} className="attachment-preview__image" src={attachmentUrl} />
          <div className="attachment-preview__caption">
            <strong>{attachmentName}</strong>
            <span>Preview image</span>
          </div>
        </button>
      );
    }

    return (
      <a
        className="attachment-preview attachment-preview--file"
        href={attachmentUrl}
        rel="noreferrer"
        target="_blank"
      >
        <div className="attachment-preview__icon">
          <Icon name="attachment" />
        </div>
        <div className="attachment-preview__body">
          <span className="attachment-preview__type">
            {attachmentKind === "pdf" ? "PDF" : getAttachmentTypeLabel(attachmentName)}
          </span>
          <strong>{attachmentName}</strong>
        </div>
        <span className="attachment-preview__action">Open</span>
      </a>
    );
  }

  async function applyTicketUpdate(actionKey, action, successMessage) {
    setActiveAction(actionKey);
    setWorkflowFeedback(null);

    try {
      const updatedTicket = await action();
      setTicket(updatedTicket);
      setStatusValue(updatedTicket.status);
      setTransferDepartmentId(String(updatedTicket.departmentId));
      setAgentId(updatedTicket.assignedAgentId ? String(updatedTicket.assignedAgentId) : "");
      setWorkflowFeedback({ tone: "success", message: successMessage });
      showToast(successMessage);
      await Promise.all([refreshTickets(), refreshUnreadCount()]);
    } catch (error) {
      setWorkflowFeedback({
        tone: "error",
        message: getApiErrorMessage(error, "The ticket action could not be completed."),
      });
    } finally {
      setActiveAction("");
    }
  }

  async function submitMessage() {
    const trimmedMessage = messageContent.trim();
    const hasAttachment = Boolean(attachment);

    if (isSendingMessageRef.current) {
      return;
    }

    if (!trimmedMessage && !hasAttachment) {
      return;
    }

    if (!trimmedMessage) {
      setFeedback("Add a short message before sending an attachment.");
      return;
    }

    isSendingMessageRef.current = true;
    setIsSendingMessage(true);
    setFeedback("");

    try {
      const formData = new FormData();
      formData.append("content", trimmedMessage);

      if (attachment) {
        formData.append("attachment", attachment);
      }

      await addTicketMessage(Number(ticketId), formData);
      setMessageContent("");
      setAttachment(null);
      if (attachmentInputRef.current) {
        attachmentInputRef.current.value = "";
      }
      await refreshUnreadCount();
      const nextMessages = await getTicketMessages(Number(ticketId));
      pendingComposerResetRef.current = true;
      setMessages(sortMessagesByCreatedDate(nextMessages));
      showToast("Message sent");
    } catch (error) {
      setFeedback(getApiErrorMessage(error, "Message could not be sent."));
    } finally {
      isSendingMessageRef.current = false;
      setIsSendingMessage(false);
    }
  }

  async function handleSendMessage(event) {
    event.preventDefault();
    await submitMessage();
  }

  function handleComposerKeyDown(event) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) {
      return;
    }

    event.preventDefault();
    void submitMessage();
  }

  useEffect(() => {
    if (isLoadingMessages) {
      return;
    }

    const shouldFocusComposer = pendingComposerResetRef.current;
    const scrollBehavior = shouldFocusComposer ? "smooth" : "auto";
    pendingComposerResetRef.current = false;

    requestAnimationFrame(() => {
      scrollConversationToBottom(scrollBehavior);

      if (shouldFocusComposer) {
        textAreaRef.current?.focus();
      }
    });
  }, [isLoadingMessages, orderedMessages.length]);

  const assignableAgents = users.filter((user) => user.role !== "User");
  const hasMessageContent = Boolean(messageContent.trim());
  const hasAttachment = Boolean(attachment);
  const canReplyToTicket = replyComposerState.canReply;
  const replyComposerHelperText = replyComposerState.helperText;
  const canSubmitMessage =
    canReplyToTicket && !isSendingMessage && (hasMessageContent || hasAttachment);
  const isAdminView = currentUser.role === "Admin";
  const isClosedTicket = ticket?.status === "Closed";
  const showWorkflowPanel = currentUser.role !== "User" && !isAdminView;
  const showAdminMonitorPanel = isAdminView;
  const showReplyComposer = replyComposerState.visible;
  const showRightSidebar = showWorkflowPanel || showAdminMonitorPanel;
  const isWorkflowBusy = Boolean(activeAction);
  const canTransferTicket = currentUser.role === "Supervisor" && !isClosedTicket;
  const canAssignAgent = false;
  const canEscalateTicket = currentUser.role === "Agent" && !isClosedTicket;
  const showOwnershipSection = currentUser.role === "Agent" && !isClosedTicket;
  const isReplyComposerDisabled = isClosedTicket || !canReplyToTicket || isSendingMessage;

  if (!isLoadingTicket && !ticket) {
    return (
      <section className="surface-card">
        <EmptyState
          description="The ticket may not exist or may not be visible to your current role."
          title="Ticket not found"
          action={
            <Link className="primary-button" to="/tickets">
              Return to tickets
            </Link>
          }
        />
      </section>
    );
  }

  return (
    <div className="page-stack ticket-detail-page">
      <section className="ticket-page-header">
        <div className="ticket-page-header__content">
          <div className="ticket-page-header__title-group">
            <h2>{ticket?.title || "Loading ticket..."}</h2>

            <div className="ticket-page-header__summary">
              <span>{`#${ticket?.id || ticketId}`}</span>
              <span className="ticket-page-header__dot">•</span>
              <span>{ticket ? getDepartmentName(ticket.departmentId) : "Loading department"}</span>
              {ticket ? (
                <>
                  <span className="ticket-page-header__dot">•</span>
                  <Badge className="ticket-page-header__badge" tone={getPriorityTone(ticket.priority)}>
                    {ticket.priority} Priority
                  </Badge>
                  <Badge className="ticket-page-header__badge" tone={getStatusTone(ticket.status)}>
                    {ticket.status}
                  </Badge>
                </>
              ) : null}
              <span className="ticket-page-header__dot">•</span>
              <span>
                {ticket?.createdDate ? `Created ${formatDate(ticket.createdDate)}` : "Loading date"}
              </span>
            </div>
          </div>

          <button
            className="ghost-button ticket-page-header__back"
            onClick={() => navigate(-1)}
            type="button"
          >
            Back
          </button>
        </div>
      </section>

      {feedback ? <div className="form-alert">{feedback}</div> : null}

      <section
        className={cn(
          "ticket-detail-grid",
          !showRightSidebar && "ticket-detail-grid--single",
        )}
      >
        <div className="ticket-detail-main">
          <article className="surface-card ticket-summary">
            <div className="ticket-summary__header">
              <h3>Overview</h3>
            </div>

            {isLoadingTicket ? (
              <div className="stack-skeleton">
                <div className="skeleton skeleton--line" />
                <div className="skeleton skeleton--line" />
                <div className="skeleton skeleton--line" />
              </div>
            ) : (
              <dl className="ticket-summary__info-list">
                <div className="ticket-summary__info-row ticket-summary__info-row--block">
                  <dt>Description</dt>
                  <dd>
                    {ticket?.description?.trim() ? ticket.description : "No description provided."}
                  </dd>
                </div>
                <div className="ticket-summary__info-row">
                  <dt>Status</dt>
                  <dd>
                    <Badge tone={getStatusTone(ticket.status)}>{ticket.status}</Badge>
                  </dd>
                </div>
                <div className="ticket-summary__info-row">
                  <dt>Priority</dt>
                  <dd>
                    <Badge tone={getPriorityTone(ticket.priority)}>{ticket.priority}</Badge>
                  </dd>
                </div>
                <div className="ticket-summary__info-row">
                  <dt>Department</dt>
                  <dd>{getDepartmentName(ticket.departmentId)}</dd>
                </div>
                <div className="ticket-summary__info-row">
                  <dt>Created By</dt>
                  <dd>{ticket.userName}</dd>
                </div>
                <div className="ticket-summary__info-row">
                  <dt>Assigned Agent</dt>
                  <dd>{getAssignedAgentName()}</dd>
                </div>
                <div className="ticket-summary__info-row">
                  <dt>Created Date</dt>
                  <dd>{formatDateTime(ticket.createdDate)}</dd>
                </div>
              </dl>
            )}
          </article>

          <section className="surface-card conversation-card">
            <div className="conversation-card__header">
              <h3>Conversation</h3>
            </div>

            {isLoadingMessages ? (
              <div className="stack-skeleton">
                <div className="skeleton skeleton--chat" />
                <div className="skeleton skeleton--chat skeleton--chat-alt" />
                <div className="skeleton skeleton--chat" />
              </div>
            ) : (
              <div className="conversation-card__viewport" ref={conversationViewportRef}>
                {orderedMessages.length ? (
                  <div className="conversation-thread">
                    {orderedMessages.map((message) => {
                      const roleLabel = getMessageRoleLabel(message);
                      const isCurrentUserMessage = message.userName === currentUser.name;

                      return (
                        <article
                          className={cn(
                            "conversation-bubble",
                            isCurrentUserMessage
                              ? "conversation-bubble--current"
                              : "conversation-bubble--other",
                          )}
                          key={message.id}
                        >
                          <div className="conversation-bubble__avatar">
                            {getInitials(message.userName)}
                          </div>
                          <div className="conversation-bubble__body">
                            <div className="conversation-bubble__header">
                              <div className="conversation-bubble__sender">
                                <strong>{message.userName}</strong>
                                {roleLabel ? (
                                  <>
                                    <span className="conversation-bubble__separator">·</span>
                                    <span className="conversation-bubble__role">{roleLabel}</span>
                                  </>
                                ) : null}
                              </div>
                              <span className="conversation-bubble__time">
                                {formatDateTime(message.createdDate)}
                              </span>
                            </div>
                            <p>{message.content}</p>
                            {renderAttachmentPreview(message)}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <EmptyState
                    description={
                      showReplyComposer
                        ? canReplyToTicket
                          ? "Start the conversation by sending the first message below."
                          : replyComposerHelperText || "Conversation history will appear here when this ticket has updates."
                        : "Conversation history will appear here when this ticket has updates."
                    }
                    title="No messages yet"
                  />
                )}
              </div>
            )}

            {showReplyComposer ? (
              <form
                className={cn(
                  "message-composer",
                  !canReplyToTicket && "message-composer--disabled",
                )}
                onSubmit={handleSendMessage}
              >
                <label className="field">
                  <span>Reply</span>
                  <textarea
                    disabled={isReplyComposerDisabled}
                    ref={textAreaRef}
                    onKeyDown={handleComposerKeyDown}
                    onChange={(event) => setMessageContent(event.target.value)}
                    placeholder={
                      canReplyToTicket
                        ? "Write your message here"
                        : replyComposerHelperText || "Replying is unavailable for this ticket."
                    }
                    rows={3}
                    value={messageContent}
                  />
                </label>

                {replyComposerHelperText ? (
                  <p className="message-composer__helper">{replyComposerHelperText}</p>
                ) : null}

                <div className="message-composer__footer">
                  <div className="message-composer__attachments">
                    <label
                      className={cn(
                        "file-button",
                        isReplyComposerDisabled && "file-button--disabled",
                      )}
                    >
                      <Icon name="attachment" />
                      <span>Attach file</span>
                      <input
                        disabled={isReplyComposerDisabled}
                        ref={attachmentInputRef}
                        onChange={(event) => setAttachment(event.target.files?.[0] || null)}
                        type="file"
                      />
                    </label>
                    {attachment ? (
                      <span className="message-composer__file-name">{attachment.name}</span>
                    ) : null}
                  </div>

                  <button className="primary-button" disabled={!canSubmitMessage} type="submit">
                    {isSendingMessage ? "Sending..." : "Send"}
                  </button>
                </div>
              </form>
            ) : null}
          </section>
        </div>

        {showAdminMonitorPanel ? (
          <aside className="surface-card action-panel admin-monitor-panel">
            <div className="action-panel__header">
              <h3>Admin View</h3>
            </div>

            <div className="admin-monitor-panel__note">
              <span className="eyebrow">Monitoring Only</span>
              <p>This ticket is displayed for monitoring purposes.</p>
              <p>
                Operational actions such as assignment, transfers, escalation and status
                updates are handled by Agents and Supervisors.
              </p>
            </div>

            <div className="action-stack">
              <section className="workflow-section workflow-section--info">
                <div className="workflow-section__header">
                  <h4>Requester</h4>
                </div>
                <div className="requester-card">
                  <div className="requester-card__row">
                    <span>Name</span>
                    <strong>{ticket?.userName}</strong>
                  </div>
                  <div className="requester-card__row">
                    <span>Email</span>
                    <strong>{ticket?.userEmail || "Unavailable"}</strong>
                  </div>
                  <div className="requester-card__row">
                    <span>Department</span>
                    <strong>{ticket ? getDepartmentName(ticket.departmentId) : "Unknown"}</strong>
                  </div>
                  <div className="requester-card__row">
                    <span>Assigned Agent</span>
                    <strong>{getAssignedAgentName()}</strong>
                  </div>
                </div>
              </section>

              <section className="workflow-section workflow-section--info">
                <div className="workflow-section__header">
                  <h4>Ticket Snapshot</h4>
                </div>
                <div className="requester-card">
                  <div className="requester-card__row">
                    <span>Status</span>
                    <strong>{ticket?.status || "Unknown"}</strong>
                  </div>
                  <div className="requester-card__row">
                    <span>Priority</span>
                    <strong>{ticket?.priority || "Unknown"}</strong>
                  </div>
                  <div className="requester-card__row">
                    <span>Department</span>
                    <strong>{ticket ? getDepartmentName(ticket.departmentId) : "Unknown"}</strong>
                  </div>
                </div>
              </section>
            </div>
          </aside>
        ) : showWorkflowPanel ? (
          <aside className="surface-card action-panel">
            <div className="action-panel__header">
              <h3>Workflow</h3>
            </div>

            {workflowFeedback ? (
              <div
                className={cn(
                  "workflow-feedback",
                  workflowFeedback.tone === "error" && "workflow-feedback--error",
                )}
              >
                {workflowFeedback.message}
              </div>
            ) : null}

            {isClosedTicket ? (
              <div className="info-note">{CLOSED_TICKET_HELPER_TEXT}</div>
            ) : null}

            <div className="action-stack">
              <section className="workflow-section workflow-section--info">
                <div className="workflow-section__header">
                  <h4>Requester</h4>
                </div>
                <div className="requester-card">
                  <div className="requester-card__row">
                    <span>Name</span>
                    <strong>{ticket?.userName}</strong>
                  </div>
                  <div className="requester-card__row">
                    <span>Email</span>
                    <strong>{ticket?.userEmail || "Unavailable"}</strong>
                  </div>
                  <div className="requester-card__row">
                    <span>Department</span>
                    <strong>{ticket ? getDepartmentName(ticket.departmentId) : "Unknown"}</strong>
                  </div>
                  <div className="requester-card__row">
                    <span>Assigned Agent</span>
                    <strong>{getAssignedAgentName()}</strong>
                  </div>
                </div>
              </section>

              {showOwnershipSection ? (
                <section className="workflow-section">
                  <div className="workflow-section__header">
                    <h4>Claim Ticket</h4>
                  </div>
                  <button
                    className="secondary-button"
                    disabled={isWorkflowBusy || ticket?.assignedAgentId != null}
                    onClick={() =>
                      applyTicketUpdate(
                        "ownership",
                        () => takeTicketOwnership(Number(ticketId)),
                        "✓ Claimed by you",
                      )
                    }
                    type="button"
                  >
                    {activeAction === "ownership" ? "Claiming ticket..." : "Claim Ticket"}
                  </button>
                </section>
              ) : null}

              <section className="workflow-section">
                <div className="workflow-section__header">
                  <h4>Status</h4>
                </div>
                <form
                  className="inline-form"
                  onSubmit={(event) => {
                    event.preventDefault();
                    applyTicketUpdate(
                      "status",
                      () => updateTicketStatus(Number(ticketId), statusValue),
                      "Status updated",
                    );
                  }}
                >
                  <label className="field">
                    <span>Status</span>
                    <select
                      disabled={isWorkflowBusy || isClosedTicket}
                      onChange={(event) => setStatusValue(event.target.value)}
                      value={selectedStatusValue}
                    >
                      {!selectedStatusValue ? (
                        <option disabled value="">
                          Select next status
                        </option>
                      ) : null}
                      {statusOptions.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    className="secondary-button"
                    disabled={isWorkflowBusy || isClosedTicket || !selectedStatusValue}
                    type="submit"
                  >
                    {activeAction === "status" ? "Updating..." : "Update status"}
                  </button>
                </form>
              </section>

              {canAssignAgent ? (
                <section className="workflow-section">
                  <div className="workflow-section__header">
                    <h4>Assignment</h4>
                  </div>
                  <form
                    className="inline-form"
                    onSubmit={(event) => {
                      event.preventDefault();
                      applyTicketUpdate(
                        "assign",
                        () => assignTicket(Number(ticketId), Number(agentId)),
                        "Ticket assigned",
                      );
                    }}
                  >
                    <label className="field">
                      <span>Assign agent</span>
                      <select
                        disabled={isWorkflowBusy}
                        onChange={(event) => setAgentId(event.target.value)}
                        value={agentId}
                      >
                        <option value="">Choose an assignee</option>
                        {assignableAgents.map((user) => (
                          <option key={user.id} value={user.id}>
                            {user.name} ({user.role})
                          </option>
                        ))}
                      </select>
                    </label>
                    <button
                      className="secondary-button"
                      disabled={isWorkflowBusy || !agentId}
                      type="submit"
                    >
                      {activeAction === "assign" ? "Assigning..." : "Assign"}
                    </button>
                  </form>
                </section>
              ) : null}

              {canTransferTicket ? (
                <section className="workflow-section">
                  <div className="workflow-section__header">
                    <h4>Transfer</h4>
                  </div>
                  <form
                    className="inline-form"
                    onSubmit={(event) => {
                      event.preventDefault();
                      applyTicketUpdate(
                        "transfer",
                        () => transferTicket(Number(ticketId), Number(transferDepartmentId)),
                        "Department transferred",
                      );
                    }}
                  >
                    <label className="field">
                      <span>Department</span>
                      <select
                        disabled={isWorkflowBusy}
                        onChange={(event) => setTransferDepartmentId(event.target.value)}
                        value={transferDepartmentId}
                      >
                        {departments.map((department) => (
                          <option key={department.id} value={department.id}>
                            {department.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button
                      className="secondary-button"
                      disabled={isWorkflowBusy}
                      type="submit"
                    >
                      {activeAction === "transfer" ? "Transferring..." : "Transfer"}
                    </button>
                  </form>
                </section>
              ) : null}

              {canEscalateTicket ? (
                <section className="workflow-section">
                  <div className="workflow-section__header">
                    <h4>Escalation</h4>
                  </div>
                  <form
                    className="inline-form"
                    onSubmit={(event) => {
                      event.preventDefault();
                      applyTicketUpdate(
                        "escalate",
                        () => escalateTicket(Number(ticketId), escalationReason.trim()),
                        "Ticket escalated",
                      );
                    }}
                  >
                    <label className="field">
                      <span>Reason</span>
                      <textarea
                        disabled={isWorkflowBusy}
                        onChange={(event) => setEscalationReason(event.target.value)}
                        placeholder="Explain why this ticket should be escalated."
                        rows={3}
                        value={escalationReason}
                      />
                    </label>
                    <button
                      className="secondary-button"
                      disabled={isWorkflowBusy || !escalationReason.trim()}
                      type="submit"
                    >
                      {activeAction === "escalate" ? "Escalating..." : "Escalate"}
                    </button>
                  </form>
                </section>
              ) : null}
            </div>
          </aside>
        ) : null}
      </section>

      {imagePreview ? (
        <div
          className="image-lightbox"
          onClick={() => setImagePreview(null)}
          role="presentation"
        >
          <div
            aria-label="Image preview"
            aria-modal="true"
            className="image-lightbox__dialog"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <button
              aria-label="Close image preview"
              className="image-lightbox__close"
              onClick={() => setImagePreview(null)}
              type="button"
            >
              <Icon name="close" />
            </button>
            <div className="image-lightbox__body">
              <img alt={imagePreview.name} className="image-lightbox__image" src={imagePreview.url} />
            </div>
            <div className="image-lightbox__footer">
              <strong>{imagePreview.name}</strong>
              <a
                className="text-link"
                href={imagePreview.url}
                rel="noreferrer"
                target="_blank"
              >
                Open full image
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default TicketDetailPage;
