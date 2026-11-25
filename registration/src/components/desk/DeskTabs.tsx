import Link from "next/link";

const TABS = [
  { id: "checkin", href: "/desk", label: "Check-in" },
  { id: "dashboard", href: "/desk/dashboard", label: "Dashboard" },
] as const;

/** Switches between the two staff screens. */
export function DeskTabs({ current }: { current: (typeof TABS)[number]["id"] }) {
  return (
    <nav aria-label="Staff desk">
      <ul className="flex gap-1">
        {TABS.map((t) => (
          <li key={t.id}>
            <Link
              href={t.href}
              aria-current={current === t.id ? "page" : undefined}
              className={`flex min-h-11 items-center border-b-[3px] px-2 font-display text-[26px] font-semibold leading-none no-underline ${
                current === t.id ? "border-green text-ink" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {t.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
