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

export function AppShell({ role, name, unread, children }: { role: Role; name: string; unread: number; children: React.ReactNode }) {
  const pathname = usePathname();
  async function signOut() {
    const res = await api("/api/auth/logout", "POST");
    if (res.ok) window.location.assign(res.redirect!);
    else toast.error(res.error);
  }
  return (
    <div className="min-h-screen md:grid md:grid-cols-[232px_minmax(0,1fr)]">
      <header className="flex min-w-0 flex-wrap items-center gap-2 bg-navy p-3 text-white md:sticky md:top-0 md:h-screen md:flex-col md:flex-nowrap md:items-stretch md:overflow-y-auto md:p-4">
        <div className="mr-auto md:mr-0"><Logo /><p className="hidden text-xs capitalize text-white/60 md:block">{name} · {role === "user" ? "driver" : role}</p></div>
        <ConfirmDialog title="Log out?" description="You will need your password to sign in again." confirmLabel="Log out" onConfirm={signOut}
          trigger={<Button variant="ghost" className="md:order-last md:mt-auto md:justify-start"><LogOut aria-hidden className="size-4" />Log out</Button>} />
        <nav aria-label="Main" className="flex w-full min-w-0 gap-1 overflow-x-auto md:mt-3 md:flex-col md:overflow-visible">
          {nav[role].map(([path, label, icon]) => {
            const Icon = icons[icon], href = `/${role}/${path}`, active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link key={href} href={href} aria-current={active ? "page" : undefined}
                className={cn("flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-control px-3 text-sm font-semibold", active ? "bg-white/10 text-electric" : "hover:bg-white/5")}>
                <Icon aria-hidden className="size-4" />{label}
                {path === "notifications" && unread > 0 && <span className="ml-auto rounded-full bg-electric px-1.5 text-xs text-navy">{unread}</span>}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto w-full min-w-0 max-w-6xl p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
