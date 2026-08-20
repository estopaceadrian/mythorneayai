"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  ChevronDown,
  Flame,
  Globe,
  HelpCircle,
  Menu,
  Search,
  X,
} from "lucide-react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { useUserStore } from "@/lib/user-store";
import { cn } from "@/lib/utils";

const primaryNav = [
  { href: "/learning", label: "My Learning" },
  { href: "/quests", label: "Quests" },
] as const;

function isNavActive(href: string, pathname: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function TopNav({
  variant = "default",
  searchPlaceholder,
}: {
  variant?: "default" | "course";
  searchPlaceholder?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useUserStore((s) => s.user);
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const placeholder =
    searchPlaceholder ??
    (variant === "course" ? "Search in course" : "What do you want to learn?");
  const initial = user?.name.charAt(0).toUpperCase() ?? "A";

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(query.trim() ? `/learning?q=${encodeURIComponent(query.trim())}` : "/learning");
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 shrink-0 border-b border-[var(--color-border)] bg-[var(--color-bg-elevated)]">
      <div className="flex min-h-14 items-center gap-3 px-3 sm:px-5">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-[16px] font-semibold text-[var(--color-accent)]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-accent)] text-white">
            <Flame className="h-4 w-4" />
          </span>
          <span className="hidden sm:inline">JobReady</span>
        </Link>

        {variant === "default" ? (
          <>
            <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
              <ExploreMenu />
              {primaryNav.map((item) => {
                const active = isNavActive(item.href, pathname);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "inline-flex min-h-[44px] items-center px-3 text-[15px] font-medium",
                      active
                        ? "border-b-2 border-[var(--color-accent)] text-[var(--color-foreground)]"
                        : "text-[var(--color-foreground-muted)] hover:text-[var(--color-foreground)]",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center rounded-lg md:hidden"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </>
        ) : null}

        <form onSubmit={submitSearch} className="mx-auto hidden min-w-0 max-w-xl flex-1 sm:flex">
          <label className="sr-only" htmlFor="app-search">
            Search
          </label>
          <div className="flex w-full overflow-hidden rounded-full border border-[var(--color-border)] bg-[var(--color-bg)]">
            <input
              id="app-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={placeholder}
              className="min-h-[44px] min-w-0 flex-1 bg-transparent px-4 text-[15px] outline-none"
            />
            {variant === "course" ? (
              <button
                type="submit"
                className="min-h-[44px] bg-[var(--color-accent)] px-4 text-[15px] font-semibold text-white"
              >
                Search
              </button>
            ) : (
              <button
                type="submit"
                className="m-1 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-accent)] text-white"
                aria-label="Search"
              >
                <Search className="h-4 w-4" />
              </button>
            )}
          </div>
        </form>

        <div className="ml-auto flex shrink-0 items-center gap-0.5">
          <Link
            href="/accessibility-settings"
            className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--color-foreground-muted)] hover:bg-[var(--color-bg-muted)]"
            aria-label="Help and how I learn"
          >
            <HelpCircle className="h-5 w-5" />
          </Link>
          <span
            className="hidden h-11 w-11 items-center justify-center rounded-full text-[var(--color-foreground-muted)] sm:flex"
            aria-hidden="true"
          >
            <Globe className="h-5 w-5" />
          </span>
          <span
            className="hidden h-11 w-11 items-center justify-center rounded-full text-[var(--color-foreground-muted)] sm:flex"
            aria-hidden="true"
          >
            <Bell className="h-5 w-5" />
          </span>
          <Link
            href="/profile"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-foreground)] text-[14px] font-semibold text-white"
            aria-label={user ? `Profile, ${user.name}` : "Profile"}
          >
            {initial}
          </Link>
        </div>
      </div>

      {variant === "default" && menuOpen ? (
        <nav className="border-t border-[var(--color-border)] px-3 py-2 md:hidden" aria-label="Main">
          <Link href="/" className="flex min-h-[44px] items-center px-2 text-[15px] font-medium" onClick={() => setMenuOpen(false)}>
            Explore
          </Link>
          {primaryNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex min-h-[44px] items-center px-2 text-[15px] font-medium"
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/teacher"
            className="flex min-h-[44px] items-center px-2 text-[15px] font-medium"
            onClick={() => setMenuOpen(false)}
          >
            Teacher
          </Link>
        </nav>
      ) : null}
    </header>
  );
}

function ExploreMenu() {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className="inline-flex min-h-[44px] items-center gap-1 px-3 text-[15px] font-medium text-[var(--color-foreground-muted)] hover:text-[var(--color-foreground)]"
        >
          Explore
          <ChevronDown className="h-4 w-4" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          className="z-50 min-w-[200px] rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-1 shadow-lg"
        >
          <DropdownMenu.Item asChild>
            <Link href="/" className="flex min-h-[44px] items-center rounded-lg px-3 text-[15px] outline-none hover:bg-[var(--color-bg-muted)]">
              Home path
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild>
            <Link href="/leaderboard" className="flex min-h-[44px] items-center rounded-lg px-3 text-[15px] outline-none hover:bg-[var(--color-bg-muted)]">
              Leaderboard
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild>
            <Link href="/teacher" className="flex min-h-[44px] items-center rounded-lg px-3 text-[15px] outline-none hover:bg-[var(--color-bg-muted)]">
              Teacher
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild>
            <Link href="/accessibility-settings" className="flex min-h-[44px] items-center rounded-lg px-3 text-[15px] outline-none hover:bg-[var(--color-bg-muted)]">
              How I learn
            </Link>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export function AppShell({
  children,
  variant = "default",
  searchPlaceholder,
}: {
  children: React.ReactNode;
  variant?: "default" | "course";
  searchPlaceholder?: string;
}) {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <TopNav variant={variant} searchPlaceholder={searchPlaceholder} />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">{children}</div>
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  trailing,
}: {
  title: string;
  subtitle?: string;
  trailing?: React.ReactNode;
}) {
  return (
    <header className="flex shrink-0 items-center justify-between gap-4 border-b border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-4 sm:px-6 sm:py-5">
      <div className="min-w-0">
        <h1 className="truncate text-[18px] font-semibold text-[var(--color-foreground)]">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-0.5 line-clamp-2 text-[14px] text-[var(--color-foreground-muted)]">
            {subtitle}
          </p>
        ) : null}
      </div>
      {trailing ? <div className="shrink-0">{trailing}</div> : null}
    </header>
  );
}

export function PageBody({
  children,
  wide,
}: {
  children: React.ReactNode;
  wide?: boolean | "xl";
}) {
  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6">
      <div
        className={cn(
          "mx-auto w-full",
          wide === "xl" ? "max-w-7xl" : wide ? "max-w-5xl" : "max-w-2xl",
        )}
      >
        {children}
      </div>
    </div>
  );
}

export function LoadingScreen({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="flex flex-1 items-center justify-center text-[var(--color-foreground-muted)]">
      <div className="text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-accent)]" />
        <p className="mt-4 text-[18px]">{label}</p>
      </div>
    </div>
  );
}
