import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import { useAuth } from "../contexts/AuthContext";

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { authNotice, isAuthenticating, login, setAuthNotice } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [feedback, setFeedback] = useState(location.state?.message || "");
  const destination = location.state?.from?.pathname || "/";

  useEffect(() => {
    if (authNotice) {
      setFeedback(authNotice);
    }
  }, [authNotice]);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!email.trim() || !password.trim()) {
      setFeedback("Please enter both email and password.");
      return;
    }

    const result = await login({
      email: email.trim(),
      password,
    });

    if (!result.success) {
      setFeedback(result.message);
      return;
    }

    setAuthNotice("");
    navigate(destination, { replace: true });
  }

  return (
    <AuthLayout
      title="Sign in"
      description="Use your company account to access the internal helpdesk workspace."
      footer="Need access? Contact your HelpDesk administrator."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <div
          aria-live="polite"
          className={`auth-feedback${feedback ? "" : " auth-feedback--hidden"}`}
          role={feedback ? "alert" : undefined}
        >
          {feedback || "No current sign-in errors."}
        </div>

        <label className="field">
          <span>Email</span>
          <input
            autoComplete="email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@company.com"
            type="email"
            value={email}
          />
        </label>

        <label className="field">
          <span>Password</span>
          <input
            autoComplete="current-password"
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            type="password"
            value={password}
          />
        </label>

        <button
          className="primary-button auth-submit-button"
          disabled={isAuthenticating}
          type="submit"
        >
          {isAuthenticating ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </AuthLayout>
  );
}

export default LoginPage;
