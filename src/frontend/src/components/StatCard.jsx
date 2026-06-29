import Icon from "./Icon";
import { cn } from "../utils/cn";

function StatCard({ icon, label, value, tone = "accent", meta, className = "" }) {
  return (
    <article className={cn("stat-card", `stat-card--${tone}`, className)}>
      <div className={`stat-card__icon stat-card__icon--${tone}`}>
        <Icon name={icon} />
      </div>
      <div className="stat-card__content">
        <span>{label}</span>
        <strong>{value}</strong>
        {meta ? <small className="stat-card__meta">{meta}</small> : null}
      </div>
    </article>
  );
}

export default StatCard;
