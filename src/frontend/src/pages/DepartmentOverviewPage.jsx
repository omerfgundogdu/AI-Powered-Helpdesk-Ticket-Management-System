import { useState } from "react";
import EmptyState from "../components/EmptyState";
import Icon from "../components/Icon";
import ManagementModal from "../components/ManagementModal";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import { useWorkspace } from "../contexts/WorkspaceContext";
import { getApiErrorMessage } from "../services/apiClient";
import {
  createDepartment,
  deleteDepartment,
  updateDepartment,
} from "../services/departmentService";
import {
  getAdminOverviewMetrics,
  getDepartmentSummaries,
} from "../utils/adminMetrics";

function DepartmentOverviewPage() {
  const { departments, loading, refreshDepartments, tickets, users } = useWorkspace();
  const [feedback, setFeedback] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [departmentName, setDepartmentName] = useState("");
  const [createError, setCreateError] = useState("");
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [editDepartmentName, setEditDepartmentName] = useState("");
  const [editError, setEditError] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [deletingDepartmentId, setDeletingDepartmentId] = useState(null);
  const metrics = getDepartmentSummaries(departments, users, tickets);
  const overview = getAdminOverviewMetrics(users, departments, tickets);
  const assignedUsers = users.filter((user) => user.departmentId != null).length;

  function closeCreateModal() {
    if (isCreating) {
      return;
    }

    setIsCreateOpen(false);
    setDepartmentName("");
    setCreateError("");
  }

  async function handleCreateDepartment(event) {
    event.preventDefault();
    setIsCreating(true);
    setFeedback("");
    setCreateError("");

    try {
      const department = await createDepartment(departmentName.trim());
      await refreshDepartments();
      setFeedback(`Created ${department.name} department.`);
      setIsCreateOpen(false);
      setDepartmentName("");
    } catch (error) {
      setCreateError(
        getApiErrorMessage(error, "The department could not be created."),
      );
    } finally {
      setIsCreating(false);
    }
  }

  function openEditModal(department) {
    setEditingDepartment(department);
    setEditDepartmentName(department.name);
    setEditError("");
  }

  function closeEditModal() {
    if (isUpdating) {
      return;
    }

    setEditingDepartment(null);
    setEditDepartmentName("");
    setEditError("");
  }

  async function handleUpdateDepartment(event) {
    event.preventDefault();
    setIsUpdating(true);
    setFeedback("");
    setEditError("");

    try {
      const department = await updateDepartment(
        editingDepartment.id,
        editDepartmentName.trim(),
      );
      await refreshDepartments();
      setFeedback(`Renamed department to ${department.name}.`);
      setEditingDepartment(null);
      setEditDepartmentName("");
    } catch (error) {
      setEditError(
        getApiErrorMessage(error, "The department could not be updated."),
      );
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleDeleteDepartment(department) {
    const confirmed = window.confirm(
      `Delete ${department.name}? This action cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    setDeletingDepartmentId(department.id);
    setFeedback("");

    try {
      const response = await deleteDepartment(department.id);
      await refreshDepartments();
      setFeedback(response.message || `Deleted ${department.name}.`);
    } catch (error) {
      setFeedback(
        getApiErrorMessage(error, "The department could not be deleted."),
      );
    } finally {
      setDeletingDepartmentId(null);
    }
  }

  return (
    <div className="page-stack department-management-page">
      <PageHeader
        eyebrow="Administration"
        title="Department Management"
        description="Review department membership and ticket workload across the organization."
        actions={
          <button
            className="primary-button"
            onClick={() => {
              setCreateError("");
              setIsCreateOpen(true);
            }}
            type="button"
          >
            Create Department
          </button>
        }
      />

      {feedback ? <div className="form-alert">{feedback}</div> : null}

      <section className="department-management-page__stats">
        <StatCard icon="departments" label="Departments" value={metrics.length} />
        <StatCard icon="users" label="Assigned Users" tone="accent" value={assignedUsers} />
        <StatCard
          icon="tickets"
          label="Active Tickets"
          tone="warning"
          value={overview.activeTickets}
        />
        <StatCard
          icon="spark"
          label="Resolved Tickets"
          tone="success"
          value={overview.resolvedTickets}
        />
      </section>

      {loading.departments && !metrics.length ? (
        <div className="department-management-page__grid">
          <div className="skeleton department-management-page__skeleton" />
          <div className="skeleton department-management-page__skeleton" />
          <div className="skeleton department-management-page__skeleton" />
        </div>
      ) : metrics.length ? (
        <section className="department-management-page__grid">
          {metrics.map((department) => (
            <article className="surface-card department-management-card" key={department.id}>
              <div className="department-management-card__head">
                <div className="department-management-card__icon">
                  <Icon name="departments" />
                </div>
                <div>
                  <span>Department</span>
                  <h3>{department.name}</h3>
                </div>
              </div>

              <dl className="department-management-card__metrics">
                <div>
                  <dt>Users</dt>
                  <dd>{department.userCount}</dd>
                </div>
                <div>
                  <dt>Active Tickets</dt>
                  <dd>{department.activeTickets}</dd>
                </div>
                <div>
                  <dt>Resolved Tickets</dt>
                  <dd>{department.resolvedTickets}</dd>
                </div>
              </dl>

              <div className="management-actions department-management-card__actions">
                <button
                  className="secondary-button"
                  disabled={deletingDepartmentId === department.id}
                  onClick={() => openEditModal(department)}
                  type="button"
                >
                  Edit
                </button>
                <button
                  className="danger-button"
                  disabled={deletingDepartmentId === department.id}
                  onClick={() => handleDeleteDepartment(department)}
                  type="button"
                >
                  {deletingDepartmentId === department.id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <section className="surface-card department-management-page__empty">
          <EmptyState
            description="Configured departments will appear here."
            icon="departments"
            title="No departments found"
          />
        </section>
      )}

      {isCreateOpen ? (
        <ManagementModal
          description="Add a department to the HelpDesk organization."
          isSubmitting={isCreating}
          onClose={closeCreateModal}
          onSubmit={handleCreateDepartment}
          submitLabel="Create Department"
          title="Create Department"
        >
          {createError ? <div className="form-alert">{createError}</div> : null}

          <label className="field">
            <span>Department Name</span>
            <input
              autoFocus
              maxLength={100}
              onChange={(event) => setDepartmentName(event.target.value)}
              required
              value={departmentName}
            />
          </label>
        </ManagementModal>
      ) : null}

      {editingDepartment ? (
        <ManagementModal
          description="Rename this department across the HelpDesk system."
          isSubmitting={isUpdating}
          onClose={closeEditModal}
          onSubmit={handleUpdateDepartment}
          submitLabel="Save Changes"
          title="Edit Department"
        >
          {editError ? <div className="form-alert">{editError}</div> : null}

          <label className="field">
            <span>Department Name</span>
            <input
              autoFocus
              maxLength={100}
              onChange={(event) => setEditDepartmentName(event.target.value)}
              required
              value={editDepartmentName}
            />
          </label>
        </ManagementModal>
      ) : null}
    </div>
  );
}

export default DepartmentOverviewPage;
