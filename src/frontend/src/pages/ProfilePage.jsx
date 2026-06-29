import { useEffect, useEffectEvent, useState } from "react";
import Badge from "../components/Badge";
import EmptyState from "../components/EmptyState";
import Icon from "../components/Icon";
import ManagementModal from "../components/ManagementModal";
import { getApiErrorMessage } from "../services/apiClient";
import { changePassword, getProfile } from "../services/profileService";
import { getInitials } from "../utils/format";

const initialPasswordForm = {
  currentPassword: "",
  newPassword: "",
  confirmNewPassword: "",
};
const maskedPasswordValue = "********";

function getDepartmentDisplayName(departmentName) {
  if (!departmentName) {
    return "No department assigned";
  }

  return /department$/i.test(departmentName)
    ? departmentName
    : `${departmentName} Department`;
}

function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [passwordForm, setPasswordForm] = useState(initialPasswordForm);
  const [feedback, setFeedback] = useState(null);
  const [passwordFeedback, setPasswordFeedback] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadProfile = useEffectEvent(async () => {
    setIsLoading(true);
    setFeedback(null);

    try {
      setProfile(await getProfile());
    } catch (error) {
      setFeedback({
        tone: "error",
        message: getApiErrorMessage(error, "Profile details could not be loaded."),
      });
    } finally {
      setIsLoading(false);
    }
  });

  useEffect(() => {
    loadProfile();
  }, []);

  function updatePasswordField(field, value) {
    setPasswordForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function resetPasswordModalState() {
    setPasswordForm(initialPasswordForm);
    setPasswordFeedback(null);
  }

  function handleOpenPasswordModal() {
    resetPasswordModalState();
    setIsPasswordModalOpen(true);
  }

  function handleClosePasswordModal() {
    if (isSubmitting) {
      return;
    }

    setIsPasswordModalOpen(false);
    resetPasswordModalState();
  }

  async function handlePasswordChange(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setPasswordFeedback(null);

    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      setPasswordFeedback({
        tone: "error",
        message: "Confirm password must match the new password.",
      });
      setIsSubmitting(false);
      return;
    }

    if (passwordForm.currentPassword === passwordForm.newPassword) {
      setPasswordFeedback({
        tone: "error",
        message: "Use a password different from the current one.",
      });
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await changePassword(passwordForm);
      setIsPasswordModalOpen(false);
      resetPasswordModalState();
      setFeedback({
        tone: "success",
        message: response.message || "Password changed successfully.",
      });
    } catch (error) {
      setPasswordFeedback({
        tone: "error",
        message: getApiErrorMessage(error, "Password could not be changed."),
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const departmentDisplayName = getDepartmentDisplayName(profile?.departmentName);
  const accountFields = profile
    ? [
        { icon: "user", label: "Name", value: profile.name },
        {
          icon: "mail",
          label: "Email",
          value: profile.email,
          truncate: true,
        },
        { icon: "departments", label: "Department", value: departmentDisplayName },
        { icon: "lock", label: "Password", value: maskedPasswordValue, masked: true },
      ]
    : [];

  return (
    <div className="page-stack profile-page">
      <header aria-label="Account" className="page-header profile-page__header">
        <div className="page-header__copy">
          <span className="eyebrow">Account</span>
        </div>
      </header>

      {feedback ? (
        <div className={feedback.tone === "error" ? "form-alert" : "form-success"}>
          {feedback.message}
        </div>
      ) : null}

      {isLoading ? (
        <div className="profile-page__grid">
          <div className="skeleton profile-page__skeleton" />
        </div>
      ) : profile ? (
        <div className="profile-page__grid">
          <section className="surface-card profile-card">
            <div className="profile-card__content">
              <div className="profile-card__main">
                <div className="profile-card__header">
                  <h2>Account Information</h2>
                </div>

                <dl className="profile-card__details">
                  {accountFields.map((field) => (
                    <div className="profile-card__detail-row" key={field.label}>
                      <div className="profile-card__detail-icon" aria-hidden="true">
                        <Icon name={field.icon} />
                      </div>
                      <dt>{field.label}</dt>
                      <dd
                        className={[
                          field.masked ? "profile-card__masked" : "",
                          field.truncate ? "profile-card__detail-value--truncate" : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                        title={field.truncate ? field.value : undefined}
                      >
                        {field.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="profile-card__footer">
                  <button
                    className="primary-button profile-card__action"
                    onClick={handleOpenPasswordModal}
                    type="button"
                  >
                    Change Password
                  </button>
                </div>
              </div>

              <aside className="profile-card__summary" aria-label="Profile summary">
                <div className="profile-card__avatar">{getInitials(profile.name)}</div>
                <div className="profile-card__summary-copy">
                  <h3>{profile.name}</h3>
                  <p title={profile.email}>{profile.email}</p>
                </div>
                <Badge
                  className="profile-card__summary-badge"
                  tone={profile.departmentName ? "accent" : "neutral"}
                >
                  {departmentDisplayName}
                </Badge>
              </aside>
            </div>
          </section>
        </div>
      ) : (
        <section className="surface-card">
          <EmptyState
            description="Refresh the page to try loading your profile again."
            icon="users"
            title="Profile unavailable"
          />
        </section>
      )}

      {isPasswordModalOpen ? (
        <ManagementModal
          description="For security reasons, enter your current password before choosing a new one."
          isSubmitting={isSubmitting}
          onClose={handleClosePasswordModal}
          onSubmit={handlePasswordChange}
          submitLabel="Update Password"
          title="Change Password"
        >
          {passwordFeedback ? (
            <div className={passwordFeedback.tone === "error" ? "form-alert" : "form-success"}>
              {passwordFeedback.message}
            </div>
          ) : null}

          <div className="profile-password-modal__fields">
            <label className="field">
              <span>Current Password</span>
              <input
                autoComplete="current-password"
                autoFocus
                onChange={(event) =>
                  updatePasswordField("currentPassword", event.target.value)
                }
                required
                type="password"
                value={passwordForm.currentPassword}
              />
            </label>

            <label className="field">
              <span>New Password</span>
              <input
                autoComplete="new-password"
                maxLength={100}
                minLength={6}
                onChange={(event) =>
                  updatePasswordField("newPassword", event.target.value)
                }
                required
                type="password"
                value={passwordForm.newPassword}
              />
            </label>

            <label className="field">
              <span>Confirm New Password</span>
              <input
                autoComplete="new-password"
                maxLength={100}
                minLength={6}
                onChange={(event) =>
                  updatePasswordField("confirmNewPassword", event.target.value)
                }
                required
                type="password"
                value={passwordForm.confirmNewPassword}
              />
            </label>
          </div>
        </ManagementModal>
      ) : null}
    </div>
  );
}

export default ProfilePage;
