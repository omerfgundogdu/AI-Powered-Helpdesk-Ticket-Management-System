import { useEffect } from "react";
import Icon from "./Icon";

function ManagementModal({
  children,
  description,
  isSubmitting,
  onClose,
  onSubmit,
  submitLabel,
  title,
}) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape" && !isSubmitting) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSubmitting, onClose]);

  return (
    <div
      className="management-modal"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
      role="presentation"
    >
      <form
        aria-labelledby="management-modal-title"
        aria-modal="true"
        className="management-modal__dialog"
        onSubmit={onSubmit}
        role="dialog"
      >
        <div className="management-modal__head">
          <div>
            <h2 id="management-modal-title">{title}</h2>
            {description ? <p>{description}</p> : null}
          </div>
          <button
            aria-label="Close"
            className="icon-button management-modal__close"
            disabled={isSubmitting}
            onClick={onClose}
            type="button"
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="management-modal__body">{children}</div>

        <div className="management-modal__footer">
          <button
            className="secondary-button"
            disabled={isSubmitting}
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button className="primary-button" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Saving..." : submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ManagementModal;
