import Icon from "./Icon";
import { cn } from "../utils/cn";

function EmptyState({ title, description, action, icon = "tickets", className = "" }) {
  return (
    <div className={cn("empty-state", className)}>
      <div className="empty-state__icon">
        <Icon name={icon} />
      </div>
      <h3>{title}</h3>
      {description ? <p>{description}</p> : null}
      {action}
    </div>
  );
}

export default EmptyState;
