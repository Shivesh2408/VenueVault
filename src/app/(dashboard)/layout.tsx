"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Logo } from "@/components/common/logo";
import {
  LayoutDashboard,
  CalendarCheck,
  Heart,
  CreditCard,
  Bell,
  User,
  Settings,
  LogOut,
  Search,
  Menu,
  X,
  Sparkles,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AppButton } from "@/components/ui/ui-design-system";

const SIDEBAR_NAV = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Bookings", href: "/dashboard/bookings", icon: CalendarCheck },
  { name: "Favorites", href: "/dashboard/favorites", icon: Heart },
  { name: "Payments", href: "/dashboard/payments", icon: CreditCard },
  { name: "Notifications", href: "/dashboard/notifications", icon: Bell },
  { name: "Profile", href: "/dashboard/profile", icon: User },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  const userName = session?.user?.name || session?.user?.email?.split("@")[0] || "Guest User";
  const userEmail = session?.user?.email || "Signed in";
  const userImage = session?.user?.image || "";

  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex text-[#111111]">
      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Desktop & Mobile Left Sidebar (280px) */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-[280px] bg-white border-r border-[#E5E7EB] flex flex-col justify-between p-6 transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="space-y-8">
          {/* Header & Logo */}
          <div className="flex items-center justify-between">
            <Logo />
            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-1.5 rounded-xl text-[#6B7280] hover:bg-[#FAFAFA]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {SIDEBAR_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3.5 px-4 py-3 rounded-[14px] text-xs font-bold transition-all duration-200 ${
                    isActive
                      ? "bg-[#111111] text-white shadow-[0_4px_14px_rgba(0,0,0,0.12)]"
                      : "text-[#6B7280] hover:text-[#111111] hover:bg-[#FAFAFA]"
                  }`}
                >
                  <Icon className={`h-4 w-4 ${isActive ? "text-[#D4A93A]" : "text-[#6B7280]"}`} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Card & Logout */}
        <div className="pt-6 border-t border-[#E5E7EB] space-y-4">
          <div className="flex items-center gap-3 p-3 rounded-[14px] bg-[#FAFAFA] border border-[#E5E7EB]">
            <Avatar className="h-9 w-9 border border-[#E5E7EB]">
              <AvatarImage src={userImage} alt={userName} />
              <AvatarFallback className="bg-[#111111] text-white font-bold text-xs">
                {userName.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-xs font-bold text-[#111111] truncate">{userName}</span>
              <span className="text-[10px] text-[#6B7280] truncate">{userEmail}</span>
            </div>
          </div>

          <AppButton
            variant="outline"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="w-full justify-start gap-3 text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-200 text-xs"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </AppButton>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-[280px] flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-20 bg-white/80 border-b border-[#E5E7EB] backdrop-blur-md px-6 lg:px-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-[14px] border border-[#E5E7EB] bg-white text-[#111111]"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div>
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#111111] flex items-center gap-2">
                Good Evening 👋 <span className="hidden sm:inline text-[#6B7280] font-normal text-xs">| {userName}</span>
              </h2>
              <p className="text-xs text-[#6B7280] hidden sm:block font-medium">{currentDate}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative hidden md:block w-64 lg:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B7280]" />
              <input
                type="text"
                placeholder="Search bookings, venues..."
                className="w-full h-11 pl-10 pr-4 text-xs font-medium rounded-[14px] border border-[#E5E7EB] bg-[#FAFAFA] text-[#111111] focus:outline-none focus:ring-1 focus:ring-[#111111] placeholder:text-[#6B7280]"
              />
            </div>

            <Link href="/dashboard/notifications" className="relative flex h-11 w-11 items-center justify-center rounded-[14px] border border-[#E5E7EB] bg-white text-[#111111] hover:bg-[#FAFAFA] transition-colors">
              <Bell className="h-4 w-4 text-[#111111]" />
              <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-[#D4A93A]" />
            </Link>

            <Link href="/venues" className="hidden sm:inline-flex">
              <AppButton variant="secondary" className="gap-1.5 text-xs">
                <Sparkles className="h-4 w-4 text-white" /> Explore Spaces
              </AppButton>
            </Link>
          </div>
        </header>

        {/* Dynamic Page Children Container */}
        <main className="flex-1 p-6 lg:p-10 max-w-[1440px] w-full mx-auto space-y-8">
          {children}
        </main>
      </div>
    </div>
  );
}
