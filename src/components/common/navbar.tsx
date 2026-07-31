"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { NotificationCenter } from "./notification-center";
import {
  ChevronDown,
  Search,
  Plus,
  Crown,
  Trophy,
  Building2,
  Briefcase,
  Sun,
  Grid,
  Sparkles,
  ShieldCheck,
  Building,
  LayoutDashboard,
  CalendarCheck,
  Heart,
  Settings,
  LogOut,
  HelpCircle,
  BookOpen,
  FileText,
  Mail,
  Briefcase as JobIcon,
} from "lucide-react";

const VENUES_DROPDOWN = [
  { label: "Wedding Halls", href: "/venues?category=wedding", icon: Crown, desc: "Ballrooms, grand estates & palaces" },
  { label: "Sports Turfs", href: "/venues?category=sports", icon: Trophy, desc: "Football, cricket & indoor courts" },
  { label: "Banquets", href: "/venues?category=events", icon: Building2, desc: "Gala dinners, receptions & parties" },
  { label: "Corporate Spaces", href: "/venues?category=meeting", icon: Briefcase, desc: "Boardrooms & auditoriums" },
  { label: "Rooftops", href: "/venues?category=luxury", icon: Sun, desc: "Open-sky lounges & cocktail decks" },
  { label: "Outdoor Lawns", href: "/venues?category=outdoor", icon: Grid, desc: "Garden estates & open-air grounds" },
];

const PRICING_DROPDOWN = [
  { label: "Customer Pricing", href: "/venues", icon: Sparkles, desc: "Transparent hourly rates & zero booking fees" },
  { label: "Host Commission", href: "/owner/dashboard", icon: ShieldCheck, desc: "Low owner service fees & instant payouts" },
  { label: "Enterprise", href: "/venues", icon: Building, desc: "Custom corporate event packages" },
];

const FOR_HOSTS_DROPDOWN = [
  { label: "List Your Venue", href: "/owner/venues/create", icon: Plus, desc: "Publish property in under 5 minutes" },
  { label: "Host Pricing", href: "/owner/dashboard", icon: Sparkles, desc: "Calculate potential venue earnings" },
  { label: "Owner Dashboard", href: "/owner/dashboard", icon: LayoutDashboard, desc: "Manage bookings, calendar & payouts" },
  { label: "Documentation", href: "/venues", icon: FileText, desc: "Host policies, rules & payouts guide" },
  { label: "FAQs", href: "/venues", icon: HelpCircle, desc: "Frequently asked host questions" },
];

const COMPANY_DROPDOWN = [
  { label: "About VenueVault", href: "/venues", icon: BookOpen, desc: "Our mission in venue discovery" },
  { label: "Blog & Stories", href: "/venues", icon: FileText, desc: "Event inspiration & planning tips" },
  { label: "Contact Us", href: "/venues", icon: Mail, desc: "24/7 customer & host support" },
  { label: "Careers", href: "/venues", icon: JobIcon, desc: "Join our global remote team" },
];

export function Navbar() {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: session, status } = useSession();

  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/venues?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push("/venues");
    }
  };

  const userName = session?.user?.name || session?.user?.email?.split("@")[0] || "User";
  const userEmail = session?.user?.email || "";
  const userImage = session?.user?.image || "";

  return (
    <header
      className={`sticky top-0 z-50 w-full h-[72px] transition-all duration-200 select-none ${
        scrolled
          ? "bg-white/95 border-b border-[#ECECEC] backdrop-blur-md shadow-sm"
          : "bg-white border-b border-[#ECECEC]"
      }`}
    >
      <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4" ref={navRef}>
        {/* Left: Brand Logo */}
        <div className="flex items-center gap-6 shrink-0">
          <Logo />
        </div>

        {/* Center: Clean Navigation Links with Mega Dropdowns */}
        <nav className="hidden lg:flex items-center gap-7 text-xs font-bold text-[#111111]">
          {/* 1. Venues Dropdown */}
          <div className="relative">
            <button
              onClick={() => setActiveDropdown(activeDropdown === "venues" ? null : "venues")}
              onMouseEnter={() => setActiveDropdown("venues")}
              className="flex items-center gap-1.5 py-2 px-3 rounded-full hover:text-[#D4A93A] transition-colors relative group"
            >
              <span>Venues</span>
              <ChevronDown className={`h-3.5 w-3.5 text-[#6B7280] transition-transform duration-200 ${activeDropdown === "venues" ? "rotate-180 text-[#D4A93A]" : ""}`} />
              <span className={`absolute bottom-0 left-3 right-3 h-0.5 bg-[#D4A93A] rounded-full transition-all duration-200 ${activeDropdown === "venues" ? "opacity-100 scale-x-100" : "opacity-0 scale-x-0 group-hover:opacity-100 group-hover:scale-x-100"}`} />
            </button>

            {activeDropdown === "venues" && (
              <div
                onMouseLeave={() => setActiveDropdown(null)}
                className="absolute top-full left-0 mt-2 w-72 bg-white rounded-[20px] border border-[#ECECEC] shadow-[0_16px_40px_rgba(0,0,0,0.08)] p-3 space-y-1 z-50 animate-in fade-in slide-in-from-top-2 duration-200"
              >
                {VENUES_DROPDOWN.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setActiveDropdown(null)}
                      className="flex items-start gap-3 p-2.5 rounded-[14px] hover:bg-[#FAFAFA] transition-colors group"
                    >
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gray-100 text-[#111111] group-hover:bg-[#111111] group-hover:text-[#D4A93A] transition-colors shrink-0">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-[#111111] block group-hover:text-[#D4A93A] transition-colors">{item.label}</span>
                        <span className="text-[10px] text-[#6B7280] font-medium block truncate">{item.desc}</span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2. Pricing Dropdown */}
          <div className="relative">
            <button
              onClick={() => setActiveDropdown(activeDropdown === "pricing" ? null : "pricing")}
              onMouseEnter={() => setActiveDropdown("pricing")}
              className="flex items-center gap-1.5 py-2 px-3 rounded-full hover:text-[#D4A93A] transition-colors relative group"
            >
              <span>Pricing</span>
              <ChevronDown className={`h-3.5 w-3.5 text-[#6B7280] transition-transform duration-200 ${activeDropdown === "pricing" ? "rotate-180 text-[#D4A93A]" : ""}`} />
              <span className={`absolute bottom-0 left-3 right-3 h-0.5 bg-[#D4A93A] rounded-full transition-all duration-200 ${activeDropdown === "pricing" ? "opacity-100 scale-x-100" : "opacity-0 scale-x-0 group-hover:opacity-100 group-hover:scale-x-100"}`} />
            </button>

            {activeDropdown === "pricing" && (
              <div
                onMouseLeave={() => setActiveDropdown(null)}
                className="absolute top-full left-0 mt-2 w-64 bg-white rounded-[20px] border border-[#ECECEC] shadow-[0_16px_40px_rgba(0,0,0,0.08)] p-3 space-y-1 z-50 animate-in fade-in slide-in-from-top-2 duration-200"
              >
                {PRICING_DROPDOWN.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setActiveDropdown(null)}
                      className="flex items-start gap-3 p-2.5 rounded-[14px] hover:bg-[#FAFAFA] transition-colors group"
                    >
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-[#D4A93A] shrink-0">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-[#111111] block group-hover:text-[#D4A93A] transition-colors">{item.label}</span>
                        <span className="text-[10px] text-[#6B7280] font-medium block truncate">{item.desc}</span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* 3. For Hosts Dropdown */}
          <div className="relative">
            <button
              onClick={() => setActiveDropdown(activeDropdown === "hosts" ? null : "hosts")}
              onMouseEnter={() => setActiveDropdown("hosts")}
              className="flex items-center gap-1.5 py-2 px-3 rounded-full hover:text-[#D4A93A] transition-colors relative group"
            >
              <span>For Hosts</span>
              <ChevronDown className={`h-3.5 w-3.5 text-[#6B7280] transition-transform duration-200 ${activeDropdown === "hosts" ? "rotate-180 text-[#D4A93A]" : ""}`} />
              <span className={`absolute bottom-0 left-3 right-3 h-0.5 bg-[#D4A93A] rounded-full transition-all duration-200 ${activeDropdown === "hosts" ? "opacity-100 scale-x-100" : "opacity-0 scale-x-0 group-hover:opacity-100 group-hover:scale-x-100"}`} />
            </button>

            {activeDropdown === "hosts" && (
              <div
                onMouseLeave={() => setActiveDropdown(null)}
                className="absolute top-full left-0 mt-2 w-72 bg-white rounded-[20px] border border-[#ECECEC] shadow-[0_16px_40px_rgba(0,0,0,0.08)] p-3 space-y-1 z-50 animate-in fade-in slide-in-from-top-2 duration-200"
              >
                {FOR_HOSTS_DROPDOWN.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setActiveDropdown(null)}
                      className="flex items-start gap-3 p-2.5 rounded-[14px] hover:bg-[#FAFAFA] transition-colors group"
                    >
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gray-100 text-[#111111] group-hover:bg-[#111111] group-hover:text-[#D4A93A] transition-colors shrink-0">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-[#111111] block group-hover:text-[#D4A93A] transition-colors">{item.label}</span>
                        <span className="text-[10px] text-[#6B7280] font-medium block truncate">{item.desc}</span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* 4. Company Dropdown */}
          <div className="relative">
            <button
              onClick={() => setActiveDropdown(activeDropdown === "company" ? null : "company")}
              onMouseEnter={() => setActiveDropdown("company")}
              className="flex items-center gap-1.5 py-2 px-3 rounded-full hover:text-[#D4A93A] transition-colors relative group"
            >
              <span>Company</span>
              <ChevronDown className={`h-3.5 w-3.5 text-[#6B7280] transition-transform duration-200 ${activeDropdown === "company" ? "rotate-180 text-[#D4A93A]" : ""}`} />
              <span className={`absolute bottom-0 left-3 right-3 h-0.5 bg-[#D4A93A] rounded-full transition-all duration-200 ${activeDropdown === "company" ? "opacity-100 scale-x-100" : "opacity-0 scale-x-0 group-hover:opacity-100 group-hover:scale-x-100"}`} />
            </button>

            {activeDropdown === "company" && (
              <div
                onMouseLeave={() => setActiveDropdown(null)}
                className="absolute top-full left-0 mt-2 w-64 bg-white rounded-[20px] border border-[#ECECEC] shadow-[0_16px_40px_rgba(0,0,0,0.08)] p-3 space-y-1 z-50 animate-in fade-in slide-in-from-top-2 duration-200"
              >
                {COMPANY_DROPDOWN.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setActiveDropdown(null)}
                      className="flex items-start gap-3 p-2.5 rounded-[14px] hover:bg-[#FAFAFA] transition-colors group"
                    >
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gray-100 text-[#111111] group-hover:bg-[#111111] group-hover:text-[#D4A93A] transition-colors shrink-0">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-[#111111] block group-hover:text-[#D4A93A] transition-colors">{item.label}</span>
                        <span className="text-[10px] text-[#6B7280] font-medium block truncate">{item.desc}</span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </nav>

        {/* Center Compact Search Input (Max 320px) */}
        <form onSubmit={handleSearchSubmit} className="relative hidden md:block w-64 xl:w-[320px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6B7280]" />
          <input
            type="text"
            placeholder="Search venues..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-4 text-xs font-medium rounded-full border border-gray-300 bg-[#FAFAFA] text-[#111111] focus:outline-none focus:ring-1 focus:ring-[#111111] focus:bg-white placeholder:text-[#6B7280] transition-all"
          />
        </form>

        {/* Right Controls */}
        <div className="flex items-center gap-4 shrink-0">
          <ThemeToggle />

          {!mounted || status === "loading" ? (
            /* Instant Loading Skeleton State: Circular avatar skeleton + Gold CTA button */
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-gray-200 animate-pulse shrink-0" />
              <Link href="/owner/venues/create" className="hidden sm:inline-flex">
                <button className="h-10 px-5 text-xs font-extrabold text-black bg-[#D4A93A] hover:bg-[#C89B2A] rounded-full transition-all shadow-md shadow-amber-500/10 flex items-center gap-1.5 shrink-0">
                  <Plus className="h-4 w-4 stroke-[3]" /> List Your Venue
                </button>
              </Link>
            </div>
          ) : status === "authenticated" && session?.user ? (
            /* Authenticated State */
            <div className="flex items-center gap-3">
              <NotificationCenter />

              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-1 pl-3 rounded-full border border-gray-300 hover:bg-gray-50 transition-all"
                >
                  <span className="text-xs font-bold text-[#111111] max-w-[100px] truncate hidden sm:inline">{userName}</span>
                  <Avatar className="h-8 w-8 border border-gray-200">
                    <AvatarImage src={userImage} alt={userName} />
                    <AvatarFallback className="bg-[#111111] text-white font-bold text-xs">
                      {userName.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </button>

                {userMenuOpen && (
                  <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-[20px] border border-[#ECECEC] shadow-[0_16px_40px_rgba(0,0,0,0.08)] p-2 space-y-1 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="px-3 py-2 border-b border-gray-100">
                      <p className="text-xs font-bold text-[#111111] truncate">{userName}</p>
                      <p className="text-[10px] text-[#6B7280] truncate">{userEmail}</p>
                    </div>

                    <Link
                      href="/dashboard"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-[12px] text-xs font-bold text-[#111111] hover:bg-gray-100 transition-colors"
                    >
                      <LayoutDashboard className="h-4 w-4 text-[#D4A93A]" /> Dashboard
                    </Link>

                    <Link
                      href="/dashboard/bookings"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-[12px] text-xs font-bold text-[#111111] hover:bg-gray-100 transition-colors"
                    >
                      <CalendarCheck className="h-4 w-4 text-[#6B7280]" /> My Bookings
                    </Link>

                    <Link
                      href="/dashboard/favorites"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-[12px] text-xs font-bold text-[#111111] hover:bg-gray-100 transition-colors"
                    >
                      <Heart className="h-4 w-4 text-red-500" /> Saved Wishlist
                    </Link>

                    <Link
                      href="/dashboard/settings"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-[12px] text-xs font-bold text-[#111111] hover:bg-gray-100 transition-colors"
                    >
                      <Settings className="h-4 w-4 text-[#6B7280]" /> Account Settings
                    </Link>

                    <div className="pt-1 border-t border-gray-100">
                      <button
                        onClick={() => {
                          setUserMenuOpen(false);
                          signOut({ callbackUrl: "/" });
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[12px] text-xs font-bold text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="h-4 w-4" /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Primary CTA: Gold "+ List Your Venue" button */}
              <Link href="/owner/venues/create" className="hidden sm:inline-flex">
                <button className="h-10 px-5 text-xs font-extrabold text-black bg-[#D4A93A] hover:bg-[#C89B2A] rounded-full transition-all shadow-md shadow-amber-500/10 flex items-center gap-1.5 shrink-0">
                  <Plus className="h-4 w-4 stroke-[3]" /> List Your Venue
                </button>
              </Link>
            </div>
          ) : (
            /* Unauthenticated State: Text-only Login & Premium Gold "+ List Your Venue" CTA */
            <div className="flex items-center gap-3">
              <Link href="/login" className="text-xs font-extrabold text-[#111111] hover:text-[#D4A93A] transition-colors py-2 px-3">
                Login
              </Link>

              <Link href="/owner/venues/create">
                <button className="h-10 px-5 text-xs font-extrabold text-black bg-[#D4A93A] hover:bg-[#C89B2A] rounded-full transition-all shadow-md shadow-amber-500/10 flex items-center gap-1.5 shrink-0">
                  <Plus className="h-4 w-4 stroke-[3]" /> List Your Venue
                </button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
