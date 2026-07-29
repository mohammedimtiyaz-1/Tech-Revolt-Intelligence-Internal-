import Link from "next/link";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard" },
  { href: "/latest", label: "Latest Intelligence" },
  { href: "/categories", label: "Categories" },
  { href: "/event-types", label: "Event Types" },
  { href: "/regions", label: "Regions" },
  { href: "/companies", label: "Companies" },
  { href: "/people", label: "People" },
  { href: "/saved", label: "Saved" },
  { href: "/search", label: "Search" },
  { href: "/settings", label: "Settings" },
];

export function Sidebar() {
  return (
    <aside className="w-56 shrink-0 border-r border-border bg-surface flex flex-col">
      <div className="h-14 flex items-center px-4 border-b border-border">
        <span className="text-[13px] font-semibold tracking-tight">
          Tech Revolt <span className="text-foreground-muted font-normal">Intelligence</span>
        </span>
      </div>
      <nav className="flex-1 py-2">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center h-8 px-4 text-[13px] text-foreground-muted hover:text-foreground hover:bg-surface-raised transition-colors duration-100"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
