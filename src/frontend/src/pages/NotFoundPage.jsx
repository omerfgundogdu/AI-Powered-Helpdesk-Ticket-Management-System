import { Link } from "react-router-dom";
import EmptyState from "../components/EmptyState";

function NotFoundPage() {
  return (
    <section className="surface-card">
      <EmptyState
        description="The page you requested does not exist in this workspace route map."
        title="Page not found"
        action={
          <Link className="primary-button" to="/">
            Back to dashboard
          </Link>
        }
      />
    </section>
  );
}

export default NotFoundPage;
