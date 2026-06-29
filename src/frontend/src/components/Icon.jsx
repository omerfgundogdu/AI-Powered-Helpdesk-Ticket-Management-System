const iconMap = {
  dashboard: (
    <path d="M4 13.5h7.5V4H4v9.5Zm8.5 6.5H20v-7.5h-7.5V20ZM4 20h7.5v-4.5H4V20Zm8.5-8.5H20V4h-7.5v7.5Z" />
  ),
  tickets: (
    <path d="M6 5.5h12a1.5 1.5 0 0 1 1.5 1.5v2.25a2.25 2.25 0 0 0 0 4.5V16A1.5 1.5 0 0 1 18 17.5H6A1.5 1.5 0 0 1 4.5 16v-2.25a2.25 2.25 0 0 0 0-4.5V7A1.5 1.5 0 0 1 6 5.5Z" />
  ),
  create: (
    <>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </>
  ),
  queue: (
    <>
      <path d="M5 7.5h14" />
      <path d="M5 12h10" />
      <path d="M5 16.5h7" />
    </>
  ),
  bell: (
    <>
      <path d="M8 18h8" />
      <path d="M9.5 20a2.5 2.5 0 0 0 5 0" />
      <path d="M18 16.5H6l1.25-1.75V11a4.75 4.75 0 1 1 9.5 0v3.75L18 16.5Z" />
    </>
  ),
  users: (
    <>
      <path d="M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
      <path d="M17 12.5a2.5 2.5 0 1 0 0-5" />
      <path d="M4.5 18c.85-2.3 3.05-3.5 5.5-3.5s4.65 1.2 5.5 3.5" />
      <path d="M16.5 17.25a4.8 4.8 0 0 1 3-1.25" />
    </>
  ),
  user: (
    <>
      <path d="M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />
      <path d="M5.5 19c1-2.6 3.5-4 6.5-4s5.5 1.4 6.5 4" />
    </>
  ),
  departments: (
    <>
      <path d="M4.5 19.5h15" />
      <path d="M6.5 19.5V8.5h11v11" />
      <path d="M9 12h.01" />
      <path d="M12 12h.01" />
      <path d="M15 12h.01" />
      <path d="M9 15h.01" />
      <path d="M12 15h.01" />
      <path d="M15 15h.01" />
      <path d="M9 8.5V5.75h6V8.5" />
    </>
  ),
  mail: (
    <>
      <path d="M5.5 7.5h13A1.5 1.5 0 0 1 20 9v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17V9a1.5 1.5 0 0 1 1.5-1.5Z" />
      <path d="m5 9 7 5 7-5" />
    </>
  ),
  lock: (
    <>
      <path d="M8 11V8.75a4 4 0 1 1 8 0V11" />
      <path d="M7 11h10a1.5 1.5 0 0 1 1.5 1.5v6A1.5 1.5 0 0 1 17 20H7A1.5 1.5 0 0 1 5.5 18.5v-6A1.5 1.5 0 0 1 7 11Z" />
      <path d="M12 14.5v2.5" />
    </>
  ),
  menu: (
    <>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </>
  ),
  logout: (
    <>
      <path d="M9 5.5H6.75A1.75 1.75 0 0 0 5 7.25v9.5c0 .97.78 1.75 1.75 1.75H9" />
      <path d="M13 16.5 18 12l-5-4.5" />
      <path d="M18 12H9" />
    </>
  ),
  search: (
    <>
      <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z" />
      <path d="m20 20-3.75-3.75" />
    </>
  ),
  spark: (
    <>
      <path d="m12 3 1.65 4.35L18 9l-4.35 1.65L12 15l-1.65-4.35L6 9l4.35-1.65L12 3Z" />
      <path d="m18.5 15 .75 2 .75-2 2-.75-2-.75-.75-2-.75 2-2 .75 2 .75Z" />
    </>
  ),
  transfer: (
    <>
      <path d="M7 7h10" />
      <path d="m13.5 3.5 3.5 3.5-3.5 3.5" />
      <path d="M17 17H7" />
      <path d="m10.5 20.5-3.5-3.5 3.5-3.5" />
    </>
  ),
  escalation: (
    <>
      <path d="m12 4 7 14H5l7-14Z" />
      <path d="M12 9.25v4.5" />
      <path d="M12 17h.01" />
    </>
  ),
  send: (
    <>
      <path d="m20 4-8.5 8.5" />
      <path d="M20 4 14 20l-3.5-7.5L3 9l17-5Z" />
    </>
  ),
  attachment: (
    <path d="M8.75 12.25 13.5 7.5a2.5 2.5 0 1 1 3.54 3.54l-6.25 6.25a4 4 0 0 1-5.66-5.66l6.25-6.25" />
  ),
  chevronRight: <path d="m10 7 5 5-5 5" />,
  chevronDown: <path d="m7 10 5 5 5-5" />,
  close: (
    <>
      <path d="m6 6 12 12" />
      <path d="M18 6 6 18" />
    </>
  ),
};

function Icon({ name, className = "", strokeWidth = 1.8 }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={strokeWidth}
    >
      {iconMap[name]}
    </svg>
  );
}

export default Icon;
