import { cn } from "../utils/cn";

function TicketFilterBar({
  className,
  filters,
  onSearchChange,
  searchPlaceholder = "Search tickets",
  searchValue,
}) {
  const columnCount = Math.min(filters.length + 1, 6);

  return (
    <section className={cn("surface-card filter-card ticket-filter-bar", className)}>
      <div className={cn("ticket-filter-bar__grid", `ticket-filter-bar__grid--${columnCount}`)}>
        <label className="field ticket-filter-bar__search">
          <span>Search</span>
          <input
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder}
            type="search"
            value={searchValue}
          />
        </label>

        {filters.map((filter) => (
          <label className="field" key={filter.id}>
            <span>{filter.label}</span>
            <select
              onChange={(event) => filter.onChange(event.target.value)}
              value={filter.value}
            >
              {filter.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
    </section>
  );
}

export default TicketFilterBar;
