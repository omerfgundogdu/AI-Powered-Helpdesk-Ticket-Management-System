import helpDeskLogo from "../assets/logo.png";

function AuthLayout({
  title,
  description,
  footer,
  children,
}) {
  return (
    <main className="auth-shell">
      <section className="auth-panel" aria-label="Sign in">
        <div className="auth-brand">
          <div className="auth-brand__mark" aria-hidden="true">
            <img alt="" className="auth-brand__logo" src={helpDeskLogo} />
          </div>
          <div className="auth-brand__copy">
            <strong>HelpDesk</strong>
            <span>Internal Support</span>
          </div>
        </div>

        <div className="auth-panel__content">
          <div className="auth-panel__header">
            <h1>{title}</h1>
            <p>{description}</p>
          </div>

          {children}
        </div>

        {footer ? <p className="auth-panel__support">{footer}</p> : null}
      </section>
    </main>
  );
}

export default AuthLayout;
