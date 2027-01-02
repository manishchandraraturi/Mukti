import { Menu, X } from "lucide-react";
import { useState, type JSX } from "react";
import { Link, NavLink } from "react-router-dom";

export interface TopBarProps {
  demoMode: boolean;
}

const NAV_ITEMS = [
  { to: "/story", label: "Story", end: false },
  { to: "/", label: "Review Queue", end: true },
  { to: "/analyze", label: "New Analysis", end: false },
  { to: "/method", label: "Method", end: false },
];

export function TopBar({ demoMode }: TopBarProps): JSX.Element {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="border-b border-border bg-paper">
      <div className="mx-auto flex h-[var(--topbar-h)] max-w-content items-center justify-between gap-4 px-4 md:px-6">
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="font-display text-xl font-semibold tracking-tight text-ink-900"
          >
            Mukti
          </Link>
          <span aria-hidden="true" className="hidden h-5 w-px bg-border-strong md:inline-block" />
          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  [
                    "rounded-sm px-3 py-1.5 text-[15px] transition-colors duration-[var(--dur-fast)] ease-ledger",
                    isActive
                      ? "bg-surface-sunk font-semibold text-ink-900"
                      : "text-ink-700 hover:bg-surface-sunk hover:text-ink-900",
                  ].join(" ")
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {demoMode ? (
            <span className="inline-flex items-center rounded-pill border border-border-strong bg-saffron-100 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-[0.04em] text-ink-900">
              Demo mode
            </span>
          ) : null}

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-border text-ink-900 hover:bg-surface-sunk md:hidden"
          >
            {menuOpen ? (
              <X size={20} strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Menu size={20} strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-border bg-surface px-4 py-2 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    [
                      "flex min-h-[44px] items-center rounded-sm px-3 text-[15px]",
                      isActive
                        ? "bg-surface-sunk font-semibold text-ink-900"
                        : "text-ink-700 hover:bg-surface-sunk",
                    ].join(" ")
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
