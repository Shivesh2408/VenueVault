"use client";

import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { Logo } from "@/components/common/logo";
import {
  LayoutDashboard,
  Users,
  Building2,
  CalendarCheck,
  CreditCard,
  Star,
  FileText,
  Bell,
  Settings,
  LogOut,
  ShieldCheck,
  BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const ADMIN_NAV = [
  { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Users", href: "/admin/dashboard#users", icon: Users },
  { name: "Venue Owners", href: "/admin/dashboard#owners", icon: ShieldCheck },
  { name: "Venues", href: "/admin/dashboard#venues", icon: Building2 },
  { name: "Bookings", href: "/admin/dashboard#bookings", icon: CalendarCheck },
  { name: "Payments", href: "/admin/dashboard#payments", icon: CreditCard },
  { name: "Reviews", href: "/admin/dashboard#reviews", icon: Star },
  { name: "Reports", href: "/admin/dashboard#reports", icon: FileText },
  { name: "Analytics", href: "/admin/dashboard#analytics", icon: BarChart3 },
  { name: "Notifications", href: "/admin/dashboard#notifications", icon: Bell },
  { name: "Settings", href: "/admin/dashboard#settings", icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-[280px] bg-white border-r border-[#E5E7EB] min-h-screen p-6 flex flex-col justify-between hidden lg:flex text-[#111111] shrink-0">
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <Logo />
          <span className="text-[10px] font-bold uppercase tracking-wider text-white bg-red-600 px-2 py-0.5 rounded-md">
            Admin
          </span>
        </div>

        <nav className="space-y-1.5">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <a
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3.5 px-4 py-3 rounded-2xl text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-[#111111] text-white shadow-md shadow-black/10"
                    : "text-[#64748B] hover:text-[#111111] hover:bg-[#F8FAFC]"
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? "text-[#C89B3C]" : "text-[#64748B]"}`} />
                <span>{item.name}</span>
              </a>
            );
          })}
        </nav>
      </div>

      <div className="pt-6 border-t border-[#E5E7EB]">
        <Button
          variant="outline"
          onClick={() => signOut({ callbackUrl: "/" })}
          className="w-full justify-start gap-3 rounded-2xl text-xs font-semibold border-[#E5E7EB] text-red-600 hover:bg-red-50 hover:text-red-700"
        >
          <LogOut className="h-4 w-4" /> Exit Admin
        </Button>
      </div>
    </aside>
  );
}
