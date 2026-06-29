import { cn } from "../utils/cn";

function FilterChipGroup({ ariaLabel, className, onChange, options, value }) {
  return (
    <div aria-label={ariaLabel} className={cn("scope-switcher", className)} role="group">
      {options.map((option) => (
        <button
          aria-pressed={value === option.value}
          className={cn("scope-pill", value === option.value && "scope-pill--active")}
          key={option.value}
          onClick={() => onChange(option.value)}
          type="button"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export default FilterChipGroup;
