"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { Logo } from "@/components/common/logo";
import {
  LayoutDashboard,
  Building2,
  CalendarCheck,
  Calendar,
  CreditCard,
  Users,
  Star,
  BarChart3,
  Settings,
  LogOut,
  Sparkles,
} from "lucide-react";
import { AppButton } from "@/components/ui/ui-design-system";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const OWNER_NAV = [
  { name: "Dashboard", tab: "overview", href: "/owner/dashboard?tab=overview", icon: LayoutDashboard },
  { name: "My Venues", tab: "venues", href: "/owner/dashboard?tab=venues", icon: Building2 },
  { name: "Bookings", tab: "bookings", href: "/owner/dashboard?tab=bookings", icon: CalendarCheck },
  { name: "Calendar", tab: "calendar", href: "/owner/dashboard?tab=calendar", icon: Calendar },
  { name: "Payments", tab: "payments", href: "/owner/dashboard?tab=payments", icon: CreditCard },
  { name: "Customers", tab: "customers", href: "/owner/dashboard?tab=customers", icon: Users },
  { name: "Reviews", tab: "reviews", href: "/owner/dashboard?tab=reviews", icon: Star },
  { name: "Analytics", tab: "analytics", href: "/owner/dashboard?tab=analytics", icon: BarChart3 },
  { name: "Settings", tab: "settings", href: "/owner/dashboard?tab=settings", icon: Settings },
];

export function OwnerSidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  const currentTab = searchParams.get("tab") || "overview";

  const userName = session?.user?.name || session?.user?.email?.split("@")[0] || "Host Partner";
  const userEmail = session?.user?.email || "owner@venuevault.com";
  const userImage = session?.user?.image || "";

  return (
    <aside className="w-[260px] h-screen sticky top-0 bg-white border-r border-[#E5E7EB] p-6 flex flex-col justify-between hidden lg:flex text-[#111111] shrink-0 z-40">
      {/* Top Section: Logo & Nav */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Logo />
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#D4A93A] bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
            Host
          </span>
        </div>

        <nav className="space-y-1.5">
          {OWNER_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === "/owner/dashboard" && currentTab === item.tab;

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-[14px] text-xs font-bold transition-all duration-200 ${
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

      {/* Flex-grow Spacer */}
      <div className="flex-grow min-h-[16px]" />

      {/* Footer Section: Add Venue -> User Profile -> Sign Out */}
      <div className="pt-4 border-t border-[#E5E7EB] space-y-3 shrink-0">
        <Link href="/owner/venues/create" className="block">
          <AppButton variant="gold" className="w-full gap-2 text-xs h-10 shadow-sm">
            <Sparkles className="h-4 w-4 text-black" /> Add New Venue
          </AppButton>
        </Link>

        <div className="flex items-center gap-3 p-2.5 rounded-[14px] bg-[#FAFAFA] border border-[#E5E7EB]">
          <Avatar className="h-8 w-8 border border-[#E5E7EB] shrink-0">
            <AvatarImage src={userImage} alt={userName} />
            <AvatarFallback className="bg-[#111111] text-white font-bold text-[10px]">
              {userName.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-xs font-bold text-[#111111] truncate">{userName}</span>
            <span className="text-[10px] text-[#6B7280] truncate">{userEmail}</span>
          </div>
        </div>

        <AppButton
          variant="ghost"
          onClick={() => signOut({ callbackUrl: "/" })}
          className="w-full justify-start gap-2 h-9 text-xs text-red-600 hover:bg-red-50 hover:text-red-700 border-none shadow-none px-3"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </AppButton>
      </div>
    </aside>
  );
}
