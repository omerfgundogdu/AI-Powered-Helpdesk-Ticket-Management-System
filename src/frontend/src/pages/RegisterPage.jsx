import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import { useAuth } from "../contexts/AuthContext";

function RegisterPage() {
  const navigate = useNavigate();
  const { isAuthenticating, register } = useAuth();
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [feedback, setFeedback] = useState("");

  function updateField(field, value) {
    setFormState((previous) => ({ ...previous, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      !formState.name.trim() ||
      !formState.email.trim() ||
      !formState.password.trim()
    ) {
      setFeedback("Please complete all fields.");
      return;
    }

    if (formState.password.length < 6) {
      setFeedback("Passwords must be at least 6 characters long.");
      return;
    }

    if (formState.password !== formState.confirmPassword) {
      setFeedback("Passwords do not match.");
      return;
    }

    const result = await register({
      name: formState.name.trim(),
      email: formState.email.trim(),
      password: formState.password,
    });

    if (!result.success) {
      setFeedback(result.message);
      return;
    }

    navigate("/login", {
      replace: true,
      state: {
        message: "Registration completed. You can sign in with your new account.",
      },
    });
  }

  return (
    <AuthLayout
      eyebrow="Customer Request Intake"
      title="Launch a polished support experience without touching the backend."
      description="Create your account to submit tickets, follow updates, and keep your requests in one streamlined workspace."
      panelTitle="Create your account"
      panelDescription="Register a new user and start using the HelpDesk platform."
      footerPrompt="Already have an account?"
      footerLinkLabel="Sign in"
      footerLinkTo="/login"
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {feedback ? <div className="form-alert">{feedback}</div> : null}

        <label className="field">
          <span>Full Name</span>
          <input
            autoComplete="name"
            onChange={(event) => updateField("name", event.target.value)}
            placeholder="Jamie Rivera"
            type="text"
            value={formState.name}
          />
        </label>

        <label className="field">
          <span>Email</span>
          <input
            autoComplete="email"
            onChange={(event) => updateField("email", event.target.value)}
            placeholder="jamie@company.com"
            type="email"
            value={formState.email}
          />
        </label>

        <label className="field">
          <span>Password</span>
          <input
            autoComplete="new-password"
            onChange={(event) => updateField("password", event.target.value)}
            placeholder="Choose a secure password"
            type="password"
            value={formState.password}
          />
        </label>

        <label className="field">
          <span>Confirm Password</span>
          <input
            autoComplete="new-password"
            onChange={(event) => updateField("confirmPassword", event.target.value)}
            placeholder="Re-enter your password"
            type="password"
            value={formState.confirmPassword}
          />
        </label>

        <button className="primary-button primary-button--full" disabled={isAuthenticating} type="submit">
          {isAuthenticating ? "Creating account..." : "Create account"}
        </button>
      </form>
    </AuthLayout>
  );
}

export default RegisterPage;
