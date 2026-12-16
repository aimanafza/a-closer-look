"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExploreIcon, TimelineIcon, TodayIcon } from "@/components/ui/icons";
import { NAV_ITEMS } from "./nav-items";

const ICONS = { "/": TodayIcon, "/timeline": TimelineIcon, "/explore": ExploreIcon } as const;

/** Mobile only: a flat square bar at the bottom (design.md section 5). */
export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-3">
        {NAV_ITEMS.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = ICONS[item.href];
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-[60px] flex-col items-center justify-center gap-1 text-[12px] ${active ? "font-semibold text-ink" : "font-medium text-muted"}`}
              >
                <Icon />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
