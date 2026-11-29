"use client";

import Link from "next/link";
import Image from "next/image";
import { signOut, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronDown, LogOut, Menu, Settings, UserRound, X } from "lucide-react";
import { useAuthStore } from "@/hooks/useAuthStore";
import { cn } from "@/lib/utils";

type AppRole = "user" | "admin" | "superadmin";
type NavItem = { label: string; href: string };

const roleItems: Record<AppRole, NavItem[]> = {
  user: [
    { label: "Explore", href: "/#gallery" },
    { label: "My dashboard", href: "/features/dashboard/user" },
  ],
  admin: [
    { label: "Dashboard", href: "/features/dashboard/admin" },
    { label: "Manage spots", href: "/features/spots/admin" },
  ],
  superadmin: [
    { label: "Dashboard", href: "/features/dashboard/sadmin" },
    { label: "Manage spots", href: "/features/spots/sadmin" },
  ],
};

const roleLabels: Record<AppRole, string> = {
  user: "Traveler account",
  admin: "Partner workspace",
  superadmin: "Operations workspace",
};

function isActive(pathname: string, href: string) {
  const cleanHref = href.split("#")[0];
  return cleanHref !== "/" && pathname.startsWith(cleanHref);
}

export default function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const storedUser = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const role = (session?.user?.userRole ?? storedUser?.role) as AppRole | undefined;
  const authenticated = status === "authenticated" && Boolean(session?.user);
  const items = authenticated && role ? roleItems[role] : [];
  const profileHref = role === "admin"
    ? "/features/profile/admin"
    : role === "superadmin"
      ? "/features/profile/sadmin"
      : "/features/profile/user";

  const handleLogout = async () => {
    setAccountOpen(false);
    setMobileOpen(false);
    logout();
    await signOut({ callbackUrl: "/" });
  };

  const closeMenus = () => {
    setMobileOpen(false);
    setAccountOpen(false);
  };

  const publicItems: NavItem[] = [
    { label: "Explore", href: "/#gallery" },
    { label: "About", href: "/extra/about" },
    { label: "Contact", href: "/extra/contact" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-brand-950/95 text-white shadow-sm backdrop-blur">
      <nav className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8" aria-label="Primary navigation">
        <Link href="/" className="flex shrink-0 items-center gap-3 rounded-lg focus-visible:outline-white" onClick={closeMenus}>
          <Image src="/islogo.png" alt="" width={36} height={36} className="h-9 w-9 rounded-full object-cover" />
          <span className="text-base font-bold tracking-tight sm:text-lg">SafeTrip Explorer</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {(authenticated ? items : publicItems).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white",
                isActive(pathname, item.href) && "bg-white/15 text-white",
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {authenticated ? (
            <div className="relative">
              <button
                type="button"
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                onClick={() => setAccountOpen((open) => !open)}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-white/10 px-3 text-sm font-semibold text-white hover:bg-white/15"
              >
                <UserRound className="h-4 w-4" aria-hidden="true" />
                <span className="max-w-28 truncate">{session?.user?.name || "Account"}</span>
                <ChevronDown className={cn("h-4 w-4 transition-transform", accountOpen && "rotate-180")} aria-hidden="true" />
              </button>
              {accountOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-border bg-surface p-2 text-ink shadow-modal" role="menu">
                  <div className="border-b border-border px-3 py-2">
                    <p className="truncate text-sm font-semibold">{session?.user?.name || "Account"}</p>
                    <p className="truncate text-xs text-ink-muted">{role ? roleLabels[role] : "Account"}</p>
                  </div>
                  <Link href={profileHref} onClick={closeMenus} className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-surface-muted" role="menuitem">
                    <Settings className="h-4 w-4" aria-hidden="true" /> Profile settings
                  </Link>
                  <button type="button" onClick={handleLogout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-danger-700 hover:bg-danger-50" role="menuitem">
                    <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/auth/login" className="rounded-xl px-3 py-2 text-sm font-semibold text-white/90 hover:bg-white/10">Sign in</Link>
              <Link href="/auth/register" className="rounded-xl bg-sun-400 px-4 py-2.5 text-sm font-bold text-brand-950 shadow-sm hover:bg-sun-300">Create account</Link>
            </>
          )}
        </div>

        <button type="button" className="rounded-lg p-2 hover:bg-white/10 md:hidden" aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={mobileOpen} onClick={() => setMobileOpen((open) => !open)}>
          {mobileOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
        </button>
      </nav>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-brand-950 px-4 pb-4 md:hidden">
          <div className="mx-auto max-w-7xl space-y-1 pt-3">
            {(authenticated ? items : publicItems).map((item) => (
              <Link key={item.href} href={item.href} onClick={closeMenus} className="block rounded-xl px-3 py-3 text-sm font-semibold text-white/85 hover:bg-white/10">
                {item.label}
              </Link>
            ))}
            {authenticated ? (
              <>
                <Link href={profileHref} onClick={closeMenus} className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold text-white/85 hover:bg-white/10"><Settings className="h-4 w-4" aria-hidden="true" /> Profile settings</Link>
                <button type="button" onClick={handleLogout} className="flex w-full items-center gap-2 rounded-xl px-3 py-3 text-left text-sm font-semibold text-sun-300 hover:bg-white/10"><LogOut className="h-4 w-4" aria-hidden="true" /> Sign out</button>
              </>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link href="/auth/login" onClick={closeMenus} className="flex-1 rounded-xl border border-white/30 px-3 py-3 text-center text-sm font-semibold">Sign in</Link>
                <Link href="/auth/register" onClick={closeMenus} className="flex-1 rounded-xl bg-sun-400 px-3 py-3 text-center text-sm font-bold text-brand-950">Create account</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
