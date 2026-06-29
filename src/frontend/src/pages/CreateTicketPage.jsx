import { useDeferredValue, useEffect, useEffectEvent, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import Badge from "../components/Badge";
import { useWorkspace } from "../contexts/WorkspaceContext";
import { getApiErrorMessage } from "../services/apiClient";
import { createTicket, suggestDepartment } from "../services/ticketService";
import { formatConfidence } from "../utils/format";

const PRIORITY_OPTIONS = ["Low", "Medium", "High"];
const DEPARTMENT_AUTO_SELECT_CONFIDENCE = 60;
const MANUAL_DEPARTMENT_MESSAGE =
  "AI could not determine a department. Please choose a department manually.";
const PRIORITY_HELPERS = {
  High: [
    "urgent",
    "emergency",
    "critical",
    "cannot work",
    "unable to work",
    "system down",
    "vpn down",
    "login blocked",
    "production",
    "blocked",
  ],
  Medium: ["vpn", "slow", "intermittent", "delay", "issue", "error", "problem"],
  Low: ["question", "request", "information", "minor", "update"],
};

function normalizePriorityValue(value) {
  if (!value) {
    return "";
  }

  const normalizedValue = String(value).trim().toLowerCase();

  if (normalizedValue === "high") {
    return "High";
  }

  if (normalizedValue === "medium") {
    return "Medium";
  }

  if (normalizedValue === "low") {
    return "Low";
  }

  return "";
}

function buildPrioritySuggestion(title, description, backendSuggestion) {
  const backendPriority = normalizePriorityValue(
    backendSuggestion?.priority || backendSuggestion?.suggestedPriority,
  );

  if (backendPriority) {
    return {
      source: "ai",
      value: backendPriority,
      reason:
        backendSuggestion?.priorityExplanation ||
        backendSuggestion?.priorityReason ||
        backendSuggestion?.reason ||
        "",
    };
  }

  const normalizedTitle = title.trim();
  const normalizedDescription = description.trim();

  if (!normalizedTitle || !normalizedDescription) {
    return null;
  }

  const combinedText = `${normalizedTitle} ${normalizedDescription}`.toLowerCase();

  for (const level of ["High", "Medium", "Low"]) {
    const matchedKeywords = PRIORITY_HELPERS[level].filter((keyword) =>
      combinedText.includes(keyword),
    );

    if (matchedKeywords.length > 0) {
      const reasonPrefix =
        level === "High"
          ? "Detected urgent language like"
          : level === "Medium"
            ? "Detected issue keywords like"
            : "Detected lower-impact keywords like";

      return {
        source: "helper",
        value: level,
        reason: `${reasonPrefix} ${matchedKeywords.slice(0, 2).join(", ")}.`,
      };
    }
  }

  if (combinedText) {
    return {
      source: "helper",
      value: "Medium",
      reason: "General support issues usually start as medium priority unless urgency is clear.",
    };
  }

  return null;
}

function normalizeDepartmentSuggestion(suggestion) {
  if (!suggestion) {
    return null;
  }

  const confidenceScore = Number(suggestion.confidenceScore) || 0;
  const hasStructuredDepartment = Boolean(suggestion.departmentId) && Boolean(suggestion.departmentName);

  if (
    suggestion.requiresManualSelection ||
    !hasStructuredDepartment ||
    confidenceScore <= 0
  ) {
    return {
      departmentId: null,
      departmentName: null,
      confidenceScore: 0,
      message: suggestion.message || MANUAL_DEPARTMENT_MESSAGE,
      requiresManualSelection: true,
    };
  }

  return {
    ...suggestion,
    confidenceScore,
    requiresManualSelection: false,
    message: suggestion.message || "",
  };
}

function CreateTicketPage() {
  const navigate = useNavigate();
  const { departments, refreshTickets } = useWorkspace();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [feedback, setFeedback] = useState("");
  const [suggestion, setSuggestion] = useState(null);
  const [suggestionError, setSuggestionError] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [isManualDepartmentVisible, setIsManualDepartmentVisible] = useState(false);
  const [departmentSelectionSource, setDepartmentSelectionSource] = useState("");
  const [prioritySelectionSource, setPrioritySelectionSource] = useState("");
  const trimmedTitle = title.trim();
  const trimmedDescription = description.trim();
  const deferredSuggestionTitle = useDeferredValue(trimmedTitle);
  const deferredSuggestionDescription = useDeferredValue(trimmedDescription);
  const deferredSuggestionInput = useDeferredValue(
    `${deferredSuggestionTitle}\n${deferredSuggestionDescription}`.trim(),
  );
  const latestSuggestionRequestRef = useRef(0);
  const lastSuggestedInputRef = useRef("");
  const appliedAiInputRef = useRef("");

  const syncSuggestion = useEffectEvent(async (nextTitle, nextDescription, requestId) => {
    setIsSuggesting(true);
    setSuggestionError("");
    setSuggestion(null);

    try {
      const data = await suggestDepartment(nextTitle, nextDescription);

      if (latestSuggestionRequestRef.current !== requestId) {
        return;
      }

      setSuggestion(normalizeDepartmentSuggestion(data));
    } catch {
      if (latestSuggestionRequestRef.current !== requestId) {
        return;
      }

      setSuggestion(null);
      setSuggestionError("AI suggestion unavailable. Choose department manually.");
    } finally {
      if (latestSuggestionRequestRef.current === requestId) {
        setIsSuggesting(false);
      }
    }
  });

  useEffect(() => {
    if (deferredSuggestionInput.length < 24) {
      latestSuggestionRequestRef.current += 1;
      lastSuggestedInputRef.current = "";
      setSuggestion(null);
      setSuggestionError("");
      setIsSuggesting(false);
      return;
    }

    if (deferredSuggestionInput === lastSuggestedInputRef.current) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      const requestId = latestSuggestionRequestRef.current + 1;
      latestSuggestionRequestRef.current = requestId;
      lastSuggestedInputRef.current = deferredSuggestionInput;
      void syncSuggestion(deferredSuggestionTitle, deferredSuggestionDescription, requestId);
    }, 700);

    return () => window.clearTimeout(timeoutId);
  }, [deferredSuggestionDescription, deferredSuggestionInput, deferredSuggestionTitle]);

  useEffect(() => {
    if (departmentSelectionSource !== "ai" || !departmentId) {
      return;
    }

    if (!appliedAiInputRef.current || deferredSuggestionInput === appliedAiInputRef.current) {
      return;
    }

    setDepartmentId("");
    setDepartmentSelectionSource("");
    appliedAiInputRef.current = "";
  }, [deferredSuggestionInput, departmentId, departmentSelectionSource]);

  const prioritySuggestion = buildPrioritySuggestion(title, description, suggestion);
  const shouldRequestManualDepartment =
    Boolean(suggestion?.requiresManualSelection) ||
    ((suggestion?.confidenceScore ?? 0) > 0 &&
      (suggestion?.confidenceScore ?? 0) < DEPARTMENT_AUTO_SELECT_CONFIDENCE);
  const canAutoSelectDepartment =
    Boolean(suggestion?.departmentId) &&
    !shouldRequestManualDepartment &&
    (suggestion?.confidenceScore ?? 0) >= DEPARTMENT_AUTO_SELECT_CONFIDENCE;

  useEffect(() => {
    if (!canAutoSelectDepartment || departmentSelectionSource === "manual") {
      return;
    }

    const nextDepartmentId = String(suggestion.departmentId);

    if (departmentId === nextDepartmentId && departmentSelectionSource === "ai") {
      return;
    }

    setDepartmentId(nextDepartmentId);
    setDepartmentSelectionSource("ai");
    appliedAiInputRef.current = deferredSuggestionInput;
  }, [canAutoSelectDepartment, deferredSuggestionInput, departmentId, departmentSelectionSource, suggestion]);

  useEffect(() => {
    if (prioritySelectionSource === "manual") {
      return;
    }

    if (!prioritySuggestion?.value) {
      if (prioritySelectionSource === "ai" && priority) {
        setPriority("");
        setPrioritySelectionSource("");
      }
      return;
    }

    if (priority === prioritySuggestion.value && prioritySelectionSource === "ai") {
      return;
    }

    setPriority(prioritySuggestion.value);
    setPrioritySelectionSource("ai");
  }, [priority, prioritySelectionSource, prioritySuggestion]);
  const selectedDepartment =
    departments.find((department) => String(department.id) === String(departmentId)) || null;
  const selectedDepartmentLabel = selectedDepartment?.name || "Not selected";
  const selectedPriorityLabel = priority || "Waiting for details";
  const suggestionExplanation =
    suggestion?.message ||
    suggestion?.explanation ||
    suggestion?.reason ||
    (suggestion?.departmentName
      ? "Matched from the details in your request."
      : MANUAL_DEPARTMENT_MESSAGE);
  const isDepartmentAiSelected =
    departmentSelectionSource === "ai" && String(departmentId) === String(suggestion?.departmentId);
  const isPriorityAiSelected = prioritySelectionSource === "ai" && priority === prioritySuggestion?.value;
  const shouldShowManualDepartment =
    isManualDepartmentVisible || Boolean(suggestionError) || shouldRequestManualDepartment;
  const createDisabled =
    isCreating || !title.trim() || !description.trim() || !priority || !departmentId;
  const summaryTone =
    !departmentId || !priority
      ? "warning"
      : departmentSelectionSource === "manual" || prioritySelectionSource === "manual"
        ? "neutral"
        : "accent";
  const summaryStatusLabel =
    !departmentId || !priority
      ? "Needs review"
      : departmentSelectionSource === "manual" || prioritySelectionSource === "manual"
        ? "Manual override"
        : "Auto applied";
  const selectionConfidence = suggestionError
    ? "Unavailable"
    : departmentSelectionSource === "manual"
      ? "Manual override"
      : typeof suggestion?.confidenceScore === "number"
        ? formatConfidence(suggestion.confidenceScore)
        : isSuggesting
          ? "Selecting..."
          : "Not provided";

  function handleTitleChange(event) {
    setTitle(event.target.value);
    setFeedback("");
  }

  function handleDescriptionChange(event) {
    setDescription(event.target.value);
    setFeedback("");
  }

  function handlePriorityChange(event) {
    setPriority(event.target.value);
    setPrioritySelectionSource(event.target.value ? "manual" : "");
    setFeedback("");
  }

  function handleDepartmentChange(event) {
    setDepartmentId(event.target.value);
    setDepartmentSelectionSource(event.target.value ? "manual" : "");
    appliedAiInputRef.current = "";
    setFeedback("");
  }

  function handleUseSuggestedDepartment() {
    if (!suggestion?.departmentId) {
      return;
    }

    setDepartmentId(String(suggestion.departmentId));
    setDepartmentSelectionSource("ai");
    appliedAiInputRef.current = deferredSuggestionInput;
    setIsManualDepartmentVisible(false);
    setFeedback("");
  }

  function handleUseSuggestedPriority() {
    if (!prioritySuggestion?.value) {
      return;
    }

    setPriority(prioritySuggestion.value);
    setPrioritySelectionSource("ai");
    setFeedback("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!title.trim() || !description.trim()) {
      setFeedback("Title and description are required.");
      return;
    }

    if (!priority) {
      setFeedback("Please use the suggested priority or choose one manually.");
      return;
    }

    if (!departmentId) {
      setFeedback("Please use the AI suggestion or choose a department manually.");
      return;
    }

    setIsCreating(true);
    setFeedback("");

    try {
      const createdTicket = await createTicket({
        title: title.trim(),
        description: description.trim(),
        priority,
        departmentId: Number(departmentId),
      });

      await refreshTickets();
      navigate(`/tickets/${createdTicket.id}`);
    } catch (error) {
      setFeedback(getApiErrorMessage(error, "The ticket could not be created."));
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <div className="page-stack create-ticket-page-shell">
      <PageHeader
        eyebrow="Ticket Intake"
        title="Create Ticket"
        description="Describe your issue and let AI suggest the right department and priority."
      />

      <section className="split-grid create-ticket-page">
        <form className="surface-card form-card create-ticket-page__form" onSubmit={handleSubmit}>
          {feedback ? <div className="form-alert">{feedback}</div> : null}

          <label className="field">
            <span>Title</span>
            <input
              onChange={handleTitleChange}
              placeholder="Briefly summarize the issue"
              type="text"
              value={title}
            />
          </label>

          <label className="field">
            <span>Description</span>
            <textarea
              onChange={handleDescriptionChange}
              placeholder="Describe what happened, what you expected, and any urgency the team should know about."
              rows={8}
              value={description}
            />
          </label>

          <section className="create-ticket-page__summary">
            <div className="create-ticket-page__summary-head">
              <div>
                <span className="create-ticket-page__summary-label">AI Selection</span>
                <strong>Routing choices for this ticket</strong>
              </div>
              <Badge tone={summaryTone}>{summaryStatusLabel}</Badge>
            </div>

            <div className="create-ticket-page__summary-row">
              <span>Department</span>
              <strong>{selectedDepartmentLabel}</strong>
            </div>

            <div className="create-ticket-page__summary-row">
              <span>Priority</span>
              <strong>{selectedPriorityLabel}</strong>
            </div>

            <div className="create-ticket-page__summary-row">
              <span>Confidence</span>
              <strong>{selectionConfidence}</strong>
            </div>
          </section>

          <div className="button-row">
            <button className="primary-button" disabled={createDisabled} type="submit">
              {isCreating ? "Creating..." : "Create ticket"}
            </button>
          </div>
        </form>

        <aside className="surface-card assistant-card create-ticket-assistant">
          <div className="section-head">
            <div>
              <span className="eyebrow">AI Assistance</span>
              <h3>Smart routing</h3>
            </div>
            <Badge tone="accent">Assisted</Badge>
          </div>

          <div className="create-ticket-assistant__stack">
            <section className="suggestion-card create-ticket-suggestion">
              <div className="create-ticket-suggestion__header">
                <div>
                  <h4>AI Routing Suggestion</h4>
                </div>
              </div>

              {isSuggesting ? (
                <div className="stack-skeleton">
                  <div className="skeleton skeleton--line" />
                  <div className="skeleton skeleton--line" />
                  <div className="skeleton skeleton--line" />
                </div>
              ) : suggestion?.departmentId && !shouldRequestManualDepartment ? (
                <>
                  <div className="create-ticket-suggestion__rows">
                    <div className="create-ticket-suggestion__row">
                      <span>Department</span>
                      <strong>{suggestion.departmentName}</strong>
                    </div>
                    {typeof suggestion.confidenceScore === "number" &&
                    suggestion.confidenceScore > 0 ? (
                      <div className="create-ticket-suggestion__row">
                        <span>Confidence</span>
                        <strong>{formatConfidence(suggestion.confidenceScore)}</strong>
                      </div>
                    ) : null}
                  </div>

                  {typeof suggestion.confidenceScore === "number" &&
                  suggestion.confidenceScore > 0 ? (
                    <div className="progress-bar">
                      <span style={{ width: `${Math.max(suggestion.confidenceScore, 8)}%` }} />
                    </div>
                  ) : null}

                  {suggestionExplanation ? (
                    <p className="create-ticket-suggestion__explanation">{suggestionExplanation}</p>
                  ) : null}

                  <div className="create-ticket-suggestion__actions">
                    <button className="secondary-button" disabled type="button">
                      {isDepartmentAiSelected ? "AI selected" : "Manual override active"}
                    </button>
                    {!shouldShowManualDepartment ? (
                      <button
                        className="create-ticket-page__manual-trigger"
                        onClick={() => setIsManualDepartmentVisible(true)}
                        type="button"
                      >
                        Change manually
                      </button>
                    ) : null}
                    {departmentSelectionSource === "manual" ? (
                      <button
                        className="create-ticket-page__manual-trigger"
                        onClick={handleUseSuggestedDepartment}
                        type="button"
                      >
                        Use AI instead
                      </button>
                    ) : null}
                  </div>
                </>
              ) : shouldRequestManualDepartment ? (
                <div className="create-ticket-suggestion__warning">
                  <strong>AI could not determine a department.</strong>
                  <p>{suggestionExplanation || MANUAL_DEPARTMENT_MESSAGE}</p>
                </div>
              ) : deferredSuggestionInput.length >= 24 && !suggestionError ? (
                <div className="empty-inline create-ticket-suggestion__empty">
                  <h4>No routing match yet</h4>
                  <p>Keep describing the issue or choose a department manually.</p>
                </div>
              ) : (
                <div className="empty-inline create-ticket-suggestion__empty">
                  <h4>Waiting for more detail</h4>
                  <p>Enter a clear title and a few details to receive a department suggestion.</p>
                </div>
              )}

              {suggestionError ? <div className="form-alert">{suggestionError}</div> : null}

              {shouldShowManualDepartment ? (
                <label className="field create-ticket-page__manual-field">
                  <span>Change department manually</span>
                  <select onChange={handleDepartmentChange} value={departmentId}>
                    <option value="">Select a department</option>
                    {departments.map((department) => (
                      <option key={department.id} value={department.id}>
                        {department.name}
                      </option>
                    ))}
                  </select>
                </label>
              ) : !canAutoSelectDepartment ? (
                <button
                  className="create-ticket-page__manual-trigger"
                  onClick={() => setIsManualDepartmentVisible(true)}
                  type="button"
                >
                  Change manually
                </button>
              ) : null}
            </section>

            <section className="suggestion-card create-ticket-suggestion">
              <div className="create-ticket-suggestion__header">
                <div>
                  <h4>Priority Suggestion</h4>
                </div>
                {prioritySuggestion ? (
                  <Badge tone={prioritySuggestion.value === "High" ? "danger" : prioritySuggestion.value === "Low" ? "neutral" : "warning"}>
                    {prioritySuggestion.source === "ai" ? "AI" : "Helper"}
                  </Badge>
                ) : null}
              </div>

              {prioritySuggestion ? (
                <>
                  <div className="create-ticket-suggestion__rows">
                    <div className="create-ticket-suggestion__row">
                      <span>Priority</span>
                      <strong>{prioritySuggestion.value}</strong>
                    </div>
                  </div>

                  {prioritySuggestion.reason ? (
                    <p className="create-ticket-suggestion__explanation">{prioritySuggestion.reason}</p>
                  ) : null}

                  <div className="create-ticket-suggestion__actions">
                    <button className="secondary-button" disabled type="button">
                      {isPriorityAiSelected ? "AI selected" : "Manual override active"}
                    </button>
                    {prioritySelectionSource === "manual" ? (
                      <button
                        className="create-ticket-page__manual-trigger"
                        onClick={handleUseSuggestedPriority}
                        type="button"
                      >
                        Use AI instead
                      </button>
                    ) : null}
                  </div>
                </>
              ) : (
                <div className="empty-inline create-ticket-suggestion__empty">
                  <h4>Priority suggestion pending</h4>
                  <p>Add a title and description to receive a suggested priority.</p>
                </div>
              )}

              <label className="field create-ticket-page__manual-field">
                <span>Override priority manually</span>
                <select onChange={handlePriorityChange} value={priority}>
                  <option value="">Select a priority</option>
                  {PRIORITY_OPTIONS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
            </section>
          </div>
        </aside>
      </section>
    </div>
  );
}

export default CreateTicketPage;
