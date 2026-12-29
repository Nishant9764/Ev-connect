"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Bell, Building2, CalendarCheck, Car, Heart, IndianRupee, LayoutDashboard, LifeBuoy, LogOut, Map, MapPin, Megaphone, PlugZap, Route, ScrollText, Settings, Star, UserRound, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { api } from "@/lib/api-client";
import { cn } from "@/lib/utils/cn";
import type { Role } from "@/lib/constants";
import { Logo } from "./logo";

const icons = { BarChart3, Bell, Building2, CalendarCheck, Car, Heart, IndianRupee, LayoutDashboard, LifeBuoy, Map, MapPin, Megaphone, PlugZap, Route, ScrollText, Settings, Star, UserRound, Users };
type Item = [path: string, label: string, icon: keyof typeof icons];

const nav: Record<Role, Item[]> = {
  user: [["dashboard", "Home", "LayoutDashboard"], ["map", "Find chargers", "Map"], ["trip", "Trip planner", "Route"], ["bookings", "Bookings", "CalendarCheck"], ["vehicles", "Vehicles", "Car"], ["favourites", "Favourites", "Heart"], ["notifications", "Notifications", "Bell"], ["support", "Support", "LifeBuoy"], ["profile", "Profile", "UserRound"]],
  partner: [["dashboard", "Dashboard", "LayoutDashboard"], ["onboarding", "Business", "Building2"], ["locations", "Locations", "MapPin"], ["chargers", "Chargers", "PlugZap"], ["bookings", "Bookings", "CalendarCheck"], ["earnings", "Earnings", "IndianRupee"], ["analytics", "Analytics", "BarChart3"], ["reviews", "Reviews", "Star"], ["notifications", "Notifications", "Bell"], ["support", "Support", "LifeBuoy"], ["settings", "Settings", "Settings"]],
  admin: [["dashboard", "Overview", "LayoutDashboard"], ["users", "Users", "Users"], ["partners", "Partners", "Building2"], ["locations", "Locations", "MapPin"], ["bookings", "Bookings", "CalendarCheck"], ["reviews", "Reviews", "Star"], ["support", "Support", "LifeBuoy"], ["announcements", "Announce", "Megaphone"], ["audit-logs", "Audit log", "ScrollText"], ["notifications", "Notifications", "Bell"], ["settings", "Settings", "Settings"]],
};

function initialsOf(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "EV";
}

export function AppShell({ role, name, unread, children }: { role: Role; name: string; unread: number; children: React.ReactNode }) {
  const pathname = usePathname();
  async function signOut() {
    const res = await api("/api/auth/logout", "POST");
    if (res.ok) window.location.assign(res.redirect!);
    else toast.error(res.error);
  }
  const roleLabel = role === "user" ? "EV Driver" : role === "partner" ? "Charging Partner" : "Platform Admin";

  return (
    <div className="min-h-screen bg-surface md:grid md:grid-cols-[252px_minmax(0,1fr)]">
      <header className="relative flex min-w-0 flex-wrap items-center gap-2 border-b border-white/10 bg-gradient-to-b from-navy-deep via-navy to-[#08192c] p-3 text-white shadow-[4px_0_30px_-15px_rgba(4,11,20,0.45)] md:sticky md:top-0 md:h-screen md:flex-col md:flex-nowrap md:items-stretch md:overflow-y-auto md:border-b-0 md:border-r md:p-4">
        <div aria-hidden className="pointer-events-none absolute -top-20 left-0 hidden h-56 w-56 rounded-full bg-electric/10 blur-3xl md:block" />

        <div className="relative mr-auto md:mr-0 md:pb-4 md:border-b md:border-white/10">
          <Logo />
          <div className="mt-4 hidden items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.05] p-2.5 md:flex">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-electric to-cyan-glow text-xs font-extrabold text-navy">
              {initialsOf(name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-white">{name}</p>
              <p className="text-[11px] font-medium text-electric/85">{roleLabel}</p>
            </div>
          </div>
        </div>

        <ConfirmDialog
          title="Log out?"
          description="You will need your password to sign in again."
          confirmLabel="Log out"
          onConfirm={signOut}
          trigger={
            <Button
              variant="ghost"
              className="relative min-h-10 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white/80 hover:border-red-400/35 hover:bg-red-500/15 hover:text-red-200 md:order-last md:mt-auto md:justify-start"
            >
              <LogOut aria-hidden className="size-4" />
              Log out
            </Button>
          }
        />

        <nav aria-label="Main" className="relative flex w-full min-w-0 gap-1 overflow-x-auto py-0.5 md:mt-4 md:flex-col md:overflow-visible">
          {nav[role].map(([path, label, icon]) => {
            const Icon = icons[icon];
            const href = `/${role}/${path}`;
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex min-h-10 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3 text-sm font-semibold transition-all duration-200",
                  active
                    ? "bg-gradient-to-r from-electric/20 to-cyan-glow/10 text-electric shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] ring-1 ring-inset ring-electric/30"
                    : "text-white/70 hover:bg-white/[0.06] hover:text-white",
                )}
              >
                <Icon aria-hidden className={cn("size-4 transition-transform duration-200 group-hover:scale-110", active && "text-electric")} />
                {label}
                {path === "notifications" && unread > 0 && (
                  <span className="ml-auto inline-flex min-w-5 items-center justify-center rounded-full bg-electric px-1.5 py-0.5 text-[10px] font-extrabold text-navy shadow-[0_0_12px_rgba(46,230,138,0.65)]">
                    {unread}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto w-full min-w-0 max-w-6xl p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
