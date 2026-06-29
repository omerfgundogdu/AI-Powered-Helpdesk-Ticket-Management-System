import { useEffect, useEffectEvent, useState } from "react";
import EmptyState from "../components/EmptyState";
import ManagementModal from "../components/ManagementModal";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import { useWorkspace } from "../contexts/WorkspaceContext";
import { getApiErrorMessage } from "../services/apiClient";
import {
  createUser,
  deleteUser,
  updateUser,
} from "../services/userService";

const initialCreateUserForm = {
  name: "",
  email: "",
  password: "",
  role: "User",
  departmentId: "",
};

function UserManagementPage() {
  const { departments, loading, refreshDepartments, refreshUsers, users } = useWorkspace();
  const [feedback, setFeedback] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [createForm, setCreateForm] = useState(initialCreateUserForm);
  const [createError, setCreateError] = useState("");
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [editError, setEditError] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [deletingUserId, setDeletingUserId] = useState(null);

  const primeDirectory = useEffectEvent(async () => {
    try {
      await Promise.all([refreshDepartments(), refreshUsers()]);
    } catch {
      // Per-page feedback is handled by explicit save actions.
    }
  });

  useEffect(() => {
    primeDirectory();
  }, []);

  function updateCreateField(field, value) {
    setCreateForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function closeCreateModal() {
    if (isCreating) {
      return;
    }

    setIsCreateOpen(false);
    setCreateForm(initialCreateUserForm);
    setCreateError("");
  }

  async function handleCreateUser(event) {
    event.preventDefault();
    setIsCreating(true);
    setFeedback("");
    setCreateError("");

    if (createForm.role === "Admin") {
      setCreateError("Admin accounts cannot be created from User Management.");
      setIsCreating(false);
      return;
    }

    try {
      const createdUser = await createUser({
        name: createForm.name.trim(),
        email: createForm.email.trim(),
        password: createForm.password,
        role: createForm.role,
        departmentId: createForm.departmentId
          ? Number(createForm.departmentId)
          : null,
      });

      await refreshUsers();
      setFeedback(`Created account for ${createdUser.name}.`);
      setIsCreateOpen(false);
      setCreateForm(initialCreateUserForm);
    } catch (error) {
      setCreateError(getApiErrorMessage(error, "The user could not be created."));
    } finally {
      setIsCreating(false);
    }
  }

  function openEditModal(user) {
    if (user.role === "Admin") {
      return;
    }

    setEditingUser(user);
    setEditForm({
      name: user.name,
      email: user.email,
      role: user.role,
      departmentId: user.departmentId ? String(user.departmentId) : "",
    });
    setEditError("");
  }

  function closeEditModal() {
    if (isUpdating) {
      return;
    }

    setEditingUser(null);
    setEditForm(null);
    setEditError("");
  }

  function updateEditField(field, value) {
    setEditForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleUpdateUser(event) {
    event.preventDefault();
    setIsUpdating(true);
    setFeedback("");
    setEditError("");

    if (editingUser.role === "Admin" || editForm.role === "Admin") {
      setEditError("Admin accounts cannot be edited from User Management.");
      setIsUpdating(false);
      return;
    }

    try {
      const updatedUser = await updateUser(editingUser.id, {
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        role: editForm.role,
        departmentId: editForm.departmentId ? Number(editForm.departmentId) : null,
      });
      await refreshUsers();
      setFeedback(`Updated ${updatedUser.name}.`);
      setEditingUser(null);
      setEditForm(null);
    } catch (error) {
      setEditError(getApiErrorMessage(error, "User changes could not be saved."));
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleDeleteUser(user) {
    if (user.role === "Admin") {
      return;
    }

    const confirmed = window.confirm(
      `Delete ${user.name}? This action cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    setDeletingUserId(user.id);
    setFeedback("");

    try {
      const response = await deleteUser(user.id);
      await refreshUsers();
      setFeedback(response.message || `Deleted ${user.name}.`);
    } catch (error) {
      setFeedback(getApiErrorMessage(error, "The user could not be deleted."));
    } finally {
      setDeletingUserId(null);
    }
  }

  const managedUsers = users.filter((user) => user.role !== "Admin");
  const userCount = managedUsers.filter((user) => user.role === "User").length;
  const agentCount = managedUsers.filter((user) => user.role === "Agent").length;
  const supervisorCount = managedUsers.filter(
    (user) => user.role === "Supervisor",
  ).length;

  return (
    <div className="page-stack user-management-page">
      <PageHeader
        eyebrow="Admin Control"
        title="User Management"
        description="Manage account roles and department membership across the HelpDesk directory."
        actions={
          <button
            className="primary-button"
            onClick={() => {
              setCreateError("");
              setIsCreateOpen(true);
            }}
            type="button"
          >
            Create User
          </button>
        }
      />

      {feedback ? <div className="form-alert">{feedback}</div> : null}

      <section className="user-management-page__stats">
        <StatCard icon="users" label="Managed Accounts" value={managedUsers.length} />
        <StatCard icon="users" label="Users" tone="success" value={userCount} />
        <StatCard icon="tickets" label="Agents" tone="accent" value={agentCount} />
        <StatCard icon="dashboard" label="Supervisors" tone="warning" value={supervisorCount} />
      </section>

      <section className="surface-card user-management-page__directory">
        <div className="section-head">
          <div>
            <span className="eyebrow">Directory</span>
            <h3>User Directory</h3>
          </div>
          <span className="section-head__meta">
            {loading.users
              ? "Refreshing directory..."
              : `${managedUsers.length} managed accounts`}
          </span>
        </div>

        {loading.users && !managedUsers.length ? (
          <div className="stack-skeleton user-management-page__loading">
            <div className="skeleton skeleton--block" />
            <div className="skeleton skeleton--block" />
            <div className="skeleton skeleton--block" />
          </div>
        ) : managedUsers.length ? (
          <div className="table-shell user-management-page__table">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Department</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {managedUsers.map((user) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.role}</td>
                    <td>
                      {departments.find(
                        (department) => department.id === user.departmentId,
                      )?.name || "No department"}
                    </td>
                    <td>
                      <div className="management-actions">
                        <button
                          className="secondary-button"
                          disabled={deletingUserId === user.id}
                          onClick={() => openEditModal(user)}
                          type="button"
                        >
                          Edit
                        </button>
                        <button
                          className="danger-button"
                          disabled={deletingUserId === user.id}
                          onClick={() => handleDeleteUser(user)}
                          type="button"
                        >
                          {deletingUserId === user.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            className="empty-state--compact"
            description="User accounts will appear here when they are created."
            icon="users"
            title="No users found"
          />
        )}
      </section>

      {isCreateOpen ? (
        <ManagementModal
          description="Create an account and assign its initial role and department."
          isSubmitting={isCreating}
          onClose={closeCreateModal}
          onSubmit={handleCreateUser}
          submitLabel="Create User"
          title="Create User"
        >
          {createError ? <div className="form-alert">{createError}</div> : null}

          <div className="management-modal__grid">
            <label className="field">
              <span>Name</span>
              <input
                autoFocus
                maxLength={100}
                onChange={(event) => updateCreateField("name", event.target.value)}
                required
                value={createForm.name}
              />
            </label>

            <label className="field">
              <span>Email</span>
              <input
                maxLength={150}
                onChange={(event) => updateCreateField("email", event.target.value)}
                required
                type="email"
                value={createForm.email}
              />
            </label>

            <label className="field">
              <span>Password</span>
              <input
                maxLength={100}
                minLength={6}
                onChange={(event) => updateCreateField("password", event.target.value)}
                required
                type="password"
                value={createForm.password}
              />
            </label>

            <label className="field">
              <span>Role</span>
              <select
                onChange={(event) => updateCreateField("role", event.target.value)}
                value={createForm.role}
              >
                <option value="User">User</option>
                <option value="Agent">Agent</option>
                <option value="Supervisor">Supervisor</option>
              </select>
            </label>

            <label className="field management-modal__field--full">
              <span>Department</span>
              <select
                onChange={(event) =>
                  updateCreateField("departmentId", event.target.value)
                }
                value={createForm.departmentId}
              >
                <option value="">No department</option>
                {departments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </ManagementModal>
      ) : null}

      {editingUser && editForm ? (
        <ManagementModal
          description="Update this account's identity, role, and department."
          isSubmitting={isUpdating}
          onClose={closeEditModal}
          onSubmit={handleUpdateUser}
          submitLabel="Save Changes"
          title="Edit User"
        >
          {editError ? <div className="form-alert">{editError}</div> : null}

          <div className="management-modal__grid">
            <label className="field">
              <span>Name</span>
              <input
                autoFocus
                maxLength={100}
                onChange={(event) => updateEditField("name", event.target.value)}
                required
                value={editForm.name}
              />
            </label>

            <label className="field">
              <span>Email</span>
              <input
                maxLength={150}
                onChange={(event) => updateEditField("email", event.target.value)}
                required
                type="email"
                value={editForm.email}
              />
            </label>

            <label className="field">
              <span>Role</span>
              <select
                onChange={(event) => updateEditField("role", event.target.value)}
                value={editForm.role}
              >
                <option value="User">User</option>
                <option value="Agent">Agent</option>
                <option value="Supervisor">Supervisor</option>
              </select>
            </label>

            <label className="field">
              <span>Department</span>
              <select
                onChange={(event) =>
                  updateEditField("departmentId", event.target.value)
                }
                value={editForm.departmentId}
              >
                <option value="">No department</option>
                {departments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </ManagementModal>
      ) : null}
    </div>
  );
}

export default UserManagementPage;
