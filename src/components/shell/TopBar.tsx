"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SearchIcon, StreakIcon } from "@/components/ui/icons";
import { NAV_ITEMS } from "./nav-items";
import { useStreak } from "@/lib/streak";

export function TopBar() {
  const pathname = usePathname();
  const streak = useStreak();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg">
      <div className="mx-auto flex h-[60px] max-w-[1240px] items-center gap-4 px-5 md:h-[76px] md:gap-8">
        <Link href="/" className="font-display text-[22px] leading-none whitespace-nowrap md:text-[26px]">
          A Closer Look
        </Link>

        <form action="/explore" role="search" className="relative hidden flex-1 md:block md:max-w-[360px]">
          <label htmlFor="site-search" className="sr-only">
            Search artworks
          </label>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
          <input id="site-search" name="q" type="search" placeholder="Search artists, works, ideas" className="field pl-10 text-[14px]" />
        </form>

        <nav aria-label="Main" className="ml-auto hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`text-[14px] transition-colors duration-200 ${active ? "font-semibold text-ink" : "font-medium text-muted hover:text-ink"}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 text-accent md:ml-0" aria-label={`${streak} day streak`}>
          <StreakIcon />
          <span className="tabular text-[14px] font-semibold">{streak}</span>
        </div>
      </div>
    </header>
  );
}
