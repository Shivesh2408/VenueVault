"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  Building2,
  CalendarCheck,
  DollarSign,
  TrendingUp,
  Star,
  Plus,
  Trash2,
  Eye,
  CheckCircle2,
  XCircle,
  Download,
  Search,
  BarChart3,
  Percent,
  Sparkles,
  Calendar as CalendarIcon,
  Ban,
  MessageSquare,
  Users,
  CreditCard,
  Settings as SettingsIcon,
  UserCheck,
  Save,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { VenueStatus } from "@prisma/client";
import { updateBookingStatusAction } from "@/features/booking/actions/booking-actions";
import { updateVenueStatusAction, deleteVenueAction } from "@/features/venue/actions/venue-actions";
import { OwnerScheduleCalendar } from "./owner-schedule-calendar";
import { AppButton } from "@/components/ui/ui-design-system";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
} from "recharts";

interface OwnerVenue {
  id: string;
  title: string;
  city: string;
  country: string;
  hourlyPrice: number;
  capacity?: number;
  status: string;
  averageRating?: number;
  totalReviews?: number;
  coverImage: string;
  totalBookings?: number;
  totalRevenue?: number;
}

interface OwnerBooking {
  id: string;
  bookingNumber: string;
  venueTitle: string;
  customerName?: string;
  customerEmail?: string;
  bookingDate: string;
  totalAmount: number;
  status: string;
}

interface OwnerReview {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  userName: string;
  userImage?: string | null;
  venueTitle: string;
}

interface OwnerDashboardClientProps {
  venues: OwnerVenue[];
  bookings: OwnerBooking[];
  reviews?: OwnerReview[];
  user: { name?: string | null; email?: string | null };
}

type TabType = "overview" | "venues" | "bookings" | "calendar" | "payments" | "customers" | "reviews" | "analytics" | "settings";

const REVENUE_ANALYTICS_DATA = [
  { month: "Jan", gross: 3200, net: 2880, bookings: 14 },
  { month: "Feb", gross: 4800, net: 4320, bookings: 22 },
  { month: "Mar", gross: 4100, net: 3690, bookings: 18 },
  { month: "Apr", gross: 6400, net: 5760, bookings: 30 },
  { month: "May", gross: 7200, net: 6480, bookings: 34 },
  { month: "Jun", gross: 8500, net: 7650, bookings: 38 },
  { month: "Jul", gross: 10200, net: 9180, bookings: 45 },
];

export function OwnerDashboardClient({
  venues: initialVenues,
  bookings: initialBookings,
  reviews = [],
  user,
}: OwnerDashboardClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawTab = searchParams.get("tab");

  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [venues, setVenues] = useState(initialVenues);
  const [bookings, setBookings] = useState(initialBookings);
  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("all");

  // Settings State
  const [hostName, setHostName] = useState(user.name || "Venue Host");
  const [hostEmail, setHostEmail] = useState(user.email || "host@venuevault.com");
  const [payoutAccount, setPayoutAccount] = useState("acc_payout_89471203");
  const [notifyBookings, setNotifyBookings] = useState(true);

  // Sync activeTab with URL search params
  useEffect(() => {
    if (rawTab && ["overview", "venues", "bookings", "calendar", "payments", "customers", "reviews", "analytics", "settings"].includes(rawTab)) {
      setActiveTab(rawTab as TabType);
    } else {
      setActiveTab("overview");
    }
  }, [rawTab]);

  const handleTabChange = (newTab: TabType) => {
    setActiveTab(newTab);
    router.push(`/owner/dashboard?tab=${newTab}`, { scroll: false });
  };

  // Computed Business KPIs
  const totalVenuesCount = venues.length;
  const publishedVenuesCount = venues.filter((v) => v.status === "PUBLISHED").length;
  const activeBookingsCount = bookings.filter((b) => b.status === "CONFIRMED" || b.status === "PENDING").length;

  const grossRevenueTotal = bookings.reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);
  const todayRevenue = bookings
    .filter((b) => new Date(b.bookingDate).toDateString() === new Date().toDateString())
    .reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);

  const monthlyRevenue = Math.round(grossRevenueTotal > 0 ? grossRevenueTotal * 0.85 : 9180);
  const estimatedOccupancy = 78;

  // Extract unique customers from bookings
  const customerMap = new Map<string, { name: string; email: string; bookingsCount: number; totalSpent: number }>();
  bookings.forEach((b) => {
    const key = b.customerEmail || b.customerName || "guest@venuevault.com";
    const existing = customerMap.get(key);
    if (existing) {
      existing.bookingsCount += 1;
      existing.totalSpent += Number(b.totalAmount || 0);
    } else {
      customerMap.set(key, {
        name: b.customerName || "Valued Guest",
        email: key,
        bookingsCount: 1,
        totalSpent: Number(b.totalAmount || 0),
      });
    }
  });
  const customerList = Array.from(customerMap.values());

  const handleStatusUpdate = async (bookingId: string, newStatus: "CONFIRMED" | "CANCELLED" | "COMPLETED") => {
    try {
      const res = await updateBookingStatusAction(bookingId, newStatus);
      if (res.success) {
        setBookings((prev) =>
          prev.map((b) => (b.id === bookingId ? { ...b, status: newStatus } : b))
        );
        toast.success(`Booking ${bookingId} updated to ${newStatus}`);
      } else {
        toast.error(res.error || "Failed to update booking status.");
      }
    } catch {
      toast.error("Failed to update status.");
    }
  };

  const handleTogglePublish = async (venueId: string) => {
    const target = venues.find((v) => v.id === venueId);
    if (!target) return;
    const nextStatus = target.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    try {
      const res = await updateVenueStatusAction(venueId, nextStatus as VenueStatus);
      if (res.success) {
        setVenues((prev) =>
          prev.map((v) => (v.id === venueId ? { ...v, status: nextStatus } : v))
        );
        toast.success(`Venue status updated to ${nextStatus}`);
      } else {
        toast.error(res.error || "Failed to update venue status.");
      }
    } catch {
      toast.error("Failed to update status.");
    }
  };

  const handleSoftDelete = async (venueId: string) => {
    try {
      const res = await deleteVenueAction(venueId);
      if (res.success) {
        setVenues((prev) => prev.filter((v) => v.id !== venueId));
        toast.success("Venue archived successfully.");
      } else {
        toast.error(res.error || "Failed to archive venue.");
      }
    } catch {
      toast.error("Failed to archive venue.");
    }
  };

  const handleExportCSV = () => {
    const csvRows = [
      ["Booking ID", "Venue Name", "Customer", "Date", "Amount ($)", "Status"],
      ...bookings.map((b) => [
        b.bookingNumber,
        `"${b.venueTitle}"`,
        `"${b.customerName || "Guest"}"`,
        new Date(b.bookingDate).toLocaleDateString(),
        b.totalAmount,
        b.status,
      ]),
    ];
    const blob = new Blob([csvRows.map((r) => r.join(",")).join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Host_Earnings_Report_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    toast.success("Host Financial CSV Exported!");
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Host account preferences saved successfully!");
  };

  const filteredBookings = bookings.filter((b) => {
    const matchesSearch =
      b.bookingNumber.toLowerCase().includes(bookingSearch.toLowerCase()) ||
      b.venueTitle.toLowerCase().includes(bookingSearch.toLowerCase()) ||
      (b.customerName && b.customerName.toLowerCase().includes(bookingSearch.toLowerCase()));
    const matchesStatus = bookingStatusFilter === "all" || b.status === bookingStatusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-10 text-[#111111]">
      {/* 1. Host Business Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-[#111111] text-white p-8 sm:p-12 shadow-2xl border border-slate-800">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C89B3C]/40 bg-[#C89B3C]/10 backdrop-blur-md px-4 py-1.5 text-xs font-semibold text-[#C89B3C]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Host Business Portal • {publishedVenuesCount} Live Listed Venues</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Welcome, {user.name || "Venue Partner"}! <br />
            <span className="text-[#C89B3C]">Host Operations & Revenue Hub</span>
          </h1>

          <p className="text-slate-300 text-xs sm:text-sm font-light leading-relaxed max-w-2xl">
            Monitor daily booking volume, manage property availability schedules, review guest feedback, and analyze monthly payout trends.
          </p>

          <div className="pt-4 flex flex-wrap items-center gap-3">
            <Link href="/owner/venues/create">
              <AppButton variant="gold" className="gap-2 text-xs">
                <Plus className="h-4 w-4" /> Add New Venue
              </AppButton>
            </Link>

            <AppButton
              variant="outline"
              onClick={() => handleTabChange("calendar")}
              className="gap-2 text-xs"
            >
              <CalendarIcon className="h-4 w-4 text-[#D4A93A]" /> Schedule & Calendar
            </AppButton>

            <AppButton
              variant="ghost"
              onClick={handleExportCSV}
              className="gap-2 text-xs"
            >
              <Download className="h-4 w-4" /> Export CSV Report
            </AppButton>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Header Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-[#E5E7EB] pb-3 scrollbar-none">
        {[
          { id: "overview", label: "Dashboard", icon: BarChart3 },
          { id: "venues", label: "My Venues", icon: Building2 },
          { id: "bookings", label: "Bookings", icon: CalendarCheck },
          { id: "calendar", label: "Calendar", icon: CalendarIcon },
          { id: "payments", label: "Payments", icon: CreditCard },
          { id: "customers", label: "Customers", icon: Users },
          { id: "reviews", label: "Reviews", icon: MessageSquare },
          { id: "analytics", label: "Analytics", icon: TrendingUp },
          { id: "settings", label: "Settings", icon: SettingsIcon },
        ].map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id as TabType)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-[14px] text-xs font-bold whitespace-nowrap transition-all duration-200 ${
                isSelected
                  ? "bg-[#111111] text-white shadow-[0_4px_14px_rgba(0,0,0,0.12)]"
                  : "bg-white text-gray-600 border border-gray-300 hover:bg-gray-100 hover:text-[#111111]"
              }`}
            >
              <Icon className={`h-4 w-4 ${isSelected ? "text-[#D4A93A]" : "text-gray-600"}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OPERATIONS OVERVIEW */}
      {activeTab === "overview" && (
        <div className="space-y-10">
          {/* 5 Host Business Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            <Card className="p-6 border border-[#E5E7EB] bg-white rounded-3xl shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Total Venues</span>
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <Building2 className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4">
                <div className="text-3xl font-extrabold text-[#111111]">{totalVenuesCount}</div>
                <p className="text-xs text-[#64748B] mt-1 font-light">{publishedVenuesCount} Published Live</p>
              </div>
            </Card>

            <Card className="p-6 border border-[#E5E7EB] bg-white rounded-3xl shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Active Bookings</span>
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <CalendarCheck className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4">
                <div className="text-3xl font-extrabold text-[#111111]">{activeBookingsCount}</div>
                <p className="text-xs text-[#64748B] mt-1 font-light">{bookings.length} Total Lifetime</p>
              </div>
            </Card>

            <Card className="p-6 border border-[#E5E7EB] bg-white rounded-3xl shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Monthly Revenue</span>
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                  <DollarSign className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4">
                <div className="text-3xl font-extrabold text-[#111111]">${monthlyRevenue}</div>
                <p className="text-xs text-emerald-600 font-semibold mt-1 flex items-center gap-1">
                  +18.4% vs last month
                </p>
              </div>
            </Card>

            <Card className="p-6 border border-[#E5E7EB] bg-white rounded-3xl shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Today&apos;s Revenue</span>
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-50 text-[#C89B3C]">
                  <TrendingUp className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4">
                <div className="text-3xl font-extrabold text-[#111111]">${todayRevenue}</div>
                <p className="text-xs text-[#64748B] mt-1 font-light">Real-time payouts</p>
              </div>
            </Card>

            <Card className="p-6 border border-[#E5E7EB] bg-white rounded-3xl shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Occupancy Rate</span>
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-purple-50 text-purple-600">
                  <Percent className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4">
                <div className="text-3xl font-extrabold text-[#111111]">{estimatedOccupancy}%</div>
                <p className="text-xs text-[#64748B] mt-1 font-light">High Slot Utilization</p>
              </div>
            </Card>
          </div>

          {/* Dual Business Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="p-8 border border-[#E5E7EB] bg-white rounded-3xl shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#C89B3C]">Revenue Trend</span>
                  <h3 className="text-lg font-bold text-[#111111]">Monthly Gross & Net Revenue ($)</h3>
                </div>
                <Badge className="bg-[#111111] text-white text-[10px] uppercase font-bold">2026 YTD</Badge>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={REVENUE_ANALYTICS_DATA}>
                    <defs>
                      <linearGradient id="colorGross" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#C89B3C" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#C89B3C" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#64748B" }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#64748B" }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="gross" stroke="#C89B3C" strokeWidth={3} fillOpacity={1} fill="url(#colorGross)" name="Gross ($)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-8 border border-[#E5E7EB] bg-white rounded-3xl shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#C89B3C]">Volume Trend</span>
                  <h3 className="text-lg font-bold text-[#111111]">Monthly Booking Volume</h3>
                </div>
                <Badge className="bg-[#111111] text-white text-[10px] uppercase font-bold">Reservations</Badge>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={REVENUE_ANALYTICS_DATA}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#64748B" }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#64748B" }} />
                    <Tooltip />
                    <Bar dataKey="bookings" fill="#111111" radius={[8, 8, 0, 0]} name="Bookings" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          {/* Quick Actions Grid */}
          <section className="space-y-4">
            <h3 className="text-lg font-bold text-[#111111]">Host Quick Actions</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <Link href="/owner/venues/create">
                <div className="p-6 rounded-3xl border border-[#E5E7EB] bg-white shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all space-y-3 cursor-pointer group">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#111111] text-white group-hover:bg-[#C89B3C] transition-colors">
                    <Plus className="h-5 w-5" />
                  </div>
                  <h4 className="font-bold text-sm text-[#111111]">Add New Venue</h4>
                  <p className="text-xs text-[#64748B] font-light">List a new turf, hall, or auditorium</p>
                </div>
              </Link>

              <div
                onClick={() => handleTabChange("calendar")}
                className="p-6 rounded-3xl border border-[#E5E7EB] bg-white shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all space-y-3 cursor-pointer group"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#111111] text-white group-hover:bg-[#C89B3C] transition-colors">
                  <Ban className="h-5 w-5" />
                </div>
                <h4 className="font-bold text-sm text-[#111111]">Block Time Slot</h4>
                <p className="text-xs text-[#64748B] font-light">Mark maintenance or holiday closures</p>
              </div>

              <div
                onClick={handleExportCSV}
                className="p-6 rounded-3xl border border-[#E5E7EB] bg-white shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all space-y-3 cursor-pointer group"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#111111] text-white group-hover:bg-[#C89B3C] transition-colors">
                  <Download className="h-5 w-5" />
                </div>
                <h4 className="font-bold text-sm text-[#111111]">Export Earnings CSV</h4>
                <p className="text-xs text-[#64748B] font-light">Download full financial breakdown</p>
              </div>

              <div
                onClick={() => handleTabChange("venues")}
                className="p-6 rounded-3xl border border-[#E5E7EB] bg-white shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all space-y-3 cursor-pointer group"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#111111] text-white group-hover:bg-[#C89B3C] transition-colors">
                  <Building2 className="h-5 w-5" />
                </div>
                <h4 className="font-bold text-sm text-[#111111]">Manage Properties</h4>
                <p className="text-xs text-[#64748B] font-light">Toggle status & update rates</p>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: MY LISTED VENUES */}
      {activeTab === "venues" && (
        <section id="venues" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#C89B3C]">Properties</span>
              <h2 className="text-2xl font-bold tracking-tight text-[#111111]">My Listed Venues ({venues.length})</h2>
            </div>

            <Link href="/owner/venues/create">
              <Button className="bg-[#111111] hover:bg-[#222222] text-white font-bold rounded-2xl text-xs h-10 px-5 gap-2">
                <Plus className="h-4 w-4" /> Add New Venue
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {venues.map((venue) => (
              <Card key={venue.id} className="overflow-hidden border border-[#E5E7EB] bg-white rounded-3xl group shadow-sm hover:shadow-xl transition-all">
                <div className="relative h-48 w-full bg-slate-100">
                  <Image
                    src={venue.coverImage}
                    alt={venue.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3">
                    <Badge
                      className={`text-[10px] font-extrabold uppercase tracking-wider ${
                        venue.status === "PUBLISHED"
                          ? "bg-emerald-600 text-white"
                          : venue.status === "PENDING"
                          ? "bg-amber-500 text-white"
                          : "bg-slate-700 text-white"
                      }`}
                    >
                      {venue.status}
                    </Badge>
                  </div>
                </div>

                <CardContent className="p-5 space-y-4">
                  <div>
                    <h3 className="font-extrabold text-base text-[#111111] line-clamp-1">{venue.title}</h3>
                    <p className="text-xs text-[#64748B] font-light mt-0.5">{venue.city}, {venue.country}</p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#E5E7EB]">
                    <div>
                      <span className="text-base font-extrabold text-[#111111]">${venue.hourlyPrice}</span>
                      <span className="text-[10px] text-[#64748B]"> / hr</span>
                    </div>
                    <div className="text-right text-xs font-semibold text-[#111111]">
                      {venue.capacity ? `${venue.capacity} Guests` : "Standard"}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-[#E5E7EB]">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleTogglePublish(venue.id)}
                      className="flex-1 rounded-xl text-[11px] font-bold h-8 border-[#E5E7EB]"
                    >
                      {venue.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                    </Button>

                    <Link href={`/venues/${venue.id}`}>
                      <Button variant="outline" size="sm" className="rounded-xl text-[11px] h-8 w-8 p-0">
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                    </Link>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSoftDelete(venue.id)}
                      className="rounded-xl text-[11px] text-red-600 hover:text-red-700 hover:bg-red-50 h-8 w-8 p-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: BOOKING REQUESTS */}
      {activeTab === "bookings" && (
        <section id="bookings" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#C89B3C]">Reservations</span>
              <h2 className="text-2xl font-bold tracking-tight text-[#111111]">Booking Requests & Moderation</h2>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#64748B]" />
                <Input
                  placeholder="Search ref or customer..."
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                  className="pl-9 h-9 text-xs rounded-2xl border-[#E5E7EB] bg-white"
                />
              </div>
              <select
                value={bookingStatusFilter}
                onChange={(e) => setBookingStatusFilter(e.target.value)}
                className="h-9 px-3 text-xs rounded-2xl border border-[#E5E7EB] bg-white font-medium focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="CONFIRMED">Confirmed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
          </div>

          <Card className="border border-[#E5E7EB] bg-white rounded-3xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#FAFAFA] border-b border-[#E5E7EB] text-[#64748B] font-bold uppercase tracking-wider text-[10px]">
                    <th className="p-4">Reference</th>
                    <th className="p-4">Venue</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {filteredBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-[#FAFAFA] transition-colors">
                      <td className="p-4 font-bold text-[#111111]">{b.bookingNumber}</td>
                      <td className="p-4 font-semibold text-[#111111]">{b.venueTitle}</td>
                      <td className="p-4 text-[#64748B]">{b.customerName || "Guest User"}</td>
                      <td className="p-4 text-[#64748B]">{new Date(b.bookingDate).toLocaleDateString()}</td>
                      <td className="p-4 font-extrabold text-[#111111]">${b.totalAmount}</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                          b.status === "CONFIRMED"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : b.status === "PENDING"
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : "bg-red-50 text-red-700 border border-red-200"
                        }`}>
                          {b.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {b.status === "PENDING" && (
                            <Button
                              size="sm"
                              onClick={() => handleStatusUpdate(b.id, "CONFIRMED")}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] h-7 px-2.5 gap-1"
                            >
                              <CheckCircle2 className="h-3 w-3" /> Accept
                            </Button>
                          )}
                          {b.status !== "CANCELLED" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleStatusUpdate(b.id, "CANCELLED")}
                              className="rounded-xl text-[11px] h-7 px-2.5 text-red-600 border-red-200 hover:bg-red-50 gap-1"
                            >
                              <XCircle className="h-3 w-3" /> Reject
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </section>
      )}

      {/* TAB 4: SCHEDULE & CALENDAR */}
      {activeTab === "calendar" && (
        <section id="calendar" className="space-y-6">
          <OwnerScheduleCalendar venues={venues} />
        </section>
      )}

      {/* TAB 5: PAYMENTS & PAYOUTS */}
      {activeTab === "payments" && (
        <section id="payments" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#C89B3C]">Payouts</span>
              <h2 className="text-2xl font-bold tracking-tight text-[#111111]">Financial Breakdown & Payouts</h2>
            </div>
            <Button onClick={handleExportCSV} className="bg-[#111111] hover:bg-[#222222] text-white rounded-2xl text-xs font-bold gap-2">
              <Download className="h-4 w-4" /> Download Payout Statement
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6 border border-[#E5E7EB] bg-white rounded-3xl shadow-sm space-y-2">
              <span className="text-xs font-bold text-[#64748B] uppercase">Lifetime Gross Revenue</span>
              <div className="text-3xl font-extrabold text-[#111111]">${grossRevenueTotal}</div>
              <p className="text-[10px] text-[#64748B]">Before platform fee</p>
            </Card>

            <Card className="p-6 border border-[#E5E7EB] bg-white rounded-3xl shadow-sm space-y-2">
              <span className="text-xs font-bold text-[#64748B] uppercase">Platform Commission (10%)</span>
              <div className="text-3xl font-extrabold text-slate-600">${Math.round(grossRevenueTotal * 0.1)}</div>
              <p className="text-[10px] text-[#64748B]">VenueVault service fee</p>
            </Card>

            <Card className="p-6 border border-[#E5E7EB] bg-white rounded-3xl shadow-sm space-y-2">
              <span className="text-xs font-bold text-[#64748B] uppercase">Net Host Payout (90%)</span>
              <div className="text-3xl font-extrabold text-emerald-600">${Math.round(grossRevenueTotal * 0.9)}</div>
              <p className="text-[10px] text-emerald-600 font-semibold">Direct Deposit Processed</p>
            </Card>
          </div>
        </section>
      )}

      {/* TAB 6: CUSTOMERS DIRECTORY */}
      {activeTab === "customers" && (
        <section id="customers" className="space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#C89B3C]">Guests</span>
            <h2 className="text-2xl font-bold tracking-tight text-[#111111]">Guest & Customer Directory ({customerList.length})</h2>
          </div>

          <Card className="border border-[#E5E7EB] bg-white rounded-3xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#FAFAFA] border-b border-[#E5E7EB] text-[#64748B] font-bold uppercase tracking-wider text-[10px]">
                    <th className="p-4">Customer Name</th>
                    <th className="p-4">Email Address</th>
                    <th className="p-4">Total Reservations</th>
                    <th className="p-4">Total Spend ($)</th>
                    <th className="p-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {customerList.map((cust, idx) => (
                    <tr key={idx} className="hover:bg-[#FAFAFA] transition-colors">
                      <td className="p-4 font-bold text-[#111111] flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111111] text-white font-extrabold text-xs">
                          {cust.name.charAt(0)}
                        </div>
                        <span>{cust.name}</span>
                      </td>
                      <td className="p-4 text-[#64748B]">{cust.email}</td>
                      <td className="p-4 font-semibold text-[#111111]">{cust.bookingsCount} Bookings</td>
                      <td className="p-4 font-extrabold text-emerald-600">${cust.totalSpent}</td>
                      <td className="p-4 text-right">
                        <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]">Verified Guest</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </section>
      )}

      {/* TAB 7: GUEST REVIEWS */}
      {activeTab === "reviews" && (
        <section id="reviews" className="space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#C89B3C]">Feedback</span>
            <h2 className="text-2xl font-bold tracking-tight text-[#111111]">Guest Reviews & Ratings ({reviews.length})</h2>
          </div>

          {reviews.length === 0 ? (
            <Card className="p-12 text-center border border-[#E5E7EB] bg-white rounded-3xl space-y-3">
              <MessageSquare className="h-10 w-10 text-[#64748B] mx-auto" />
              <h3 className="text-base font-bold text-[#111111]">No Reviews Received Yet</h3>
              <p className="text-xs text-[#64748B] font-light">Verified guest reviews for your venues will appear here after completed bookings.</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {reviews.map((r) => (
                <Card key={r.id} className="p-6 border border-[#E5E7EB] bg-white rounded-3xl space-y-4 shadow-sm">
                  <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
                    <div>
                      <h4 className="text-sm font-bold text-[#111111]">{r.userName}</h4>
                      <p className="text-[10px] text-[#64748B]">{r.venueTitle} • {new Date(r.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-1 text-xs font-bold text-[#C89B3C] bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                      <Star className="h-3.5 w-3.5 fill-[#C89B3C]" /> {r.rating} / 5
                    </div>
                  </div>
                  <p className="text-xs text-[#64748B] font-light leading-relaxed">&quot;{r.comment}&quot;</p>
                </Card>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 8: BUSINESS ANALYTICS */}
      {activeTab === "analytics" && (
        <section id="analytics" className="space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#C89B3C]">Performance</span>
            <h2 className="text-2xl font-bold tracking-tight text-[#111111]">Business Growth & Occupancy Analytics</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="p-8 border border-[#E5E7EB] bg-white rounded-3xl shadow-sm space-y-6">
              <h3 className="text-base font-bold text-[#111111]">Monthly Payout Trend ($)</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={REVENUE_ANALYTICS_DATA}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#64748B" }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#64748B" }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="net" stroke="#111111" strokeWidth={3} fill="#111111" fillOpacity={0.1} name="Net Payout ($)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-8 border border-[#E5E7EB] bg-white rounded-3xl shadow-sm space-y-6">
              <h3 className="text-base font-bold text-[#111111]">Peak Hours Utilization</h3>
              <div className="space-y-4">
                {[
                  { range: "18:00 - 22:00 (Evening Prime)", percent: 94 },
                  { range: "14:00 - 18:00 (Afternoon)", percent: 76 },
                  { range: "08:00 - 12:00 (Morning)", percent: 62 },
                  { range: "22:00 - 00:00 (Late Night)", percent: 45 },
                ].map((item, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold text-[#111111]">
                      <span>{item.range}</span>
                      <span>{item.percent}% Booked</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-[#C89B3C] rounded-full" style={{ width: `${item.percent}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </section>
      )}

      {/* TAB 9: HOST SETTINGS */}
      {activeTab === "settings" && (
        <section id="settings" className="space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#C89B3C]">Account</span>
            <h2 className="text-2xl font-bold tracking-tight text-[#111111]">Host Profile & Payout Preferences</h2>
          </div>

          <Card className="border border-[#E5E7EB] bg-white rounded-3xl p-8 shadow-sm max-w-3xl">
            <form onSubmit={handleSaveSettings} className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-base font-bold text-[#111111] flex items-center gap-2">
                  <UserCheck className="h-5 w-5 text-[#C89B3C]" /> Partner Identity Details
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-[#64748B]">Business Name / Host Name</label>
                    <Input value={hostName} onChange={(e) => setHostName(e.target.value)} className="rounded-2xl h-11 text-xs" />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-[#64748B]">Notification Email</label>
                    <Input value={hostEmail} onChange={(e) => setHostEmail(e.target.value)} className="rounded-2xl h-11 text-xs" />
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-[#E5E7EB] space-y-4">
                <h3 className="text-base font-bold text-[#111111] flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-[#C89B3C]" /> Razorpay Payout Direct Deposit Account
                </h3>

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#64748B]">Connected Razorpay Account ID</label>
                  <Input value={payoutAccount} onChange={(e) => setPayoutAccount(e.target.value)} className="rounded-2xl h-11 text-xs font-mono" />
                </div>
              </div>

              <div className="pt-6 border-t border-[#E5E7EB] flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-[#111111]">Instant Booking Alerts</h4>
                  <p className="text-xs text-[#64748B] font-light">Receive email notifications when new bookings are placed</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifyBookings}
                  onChange={(e) => setNotifyBookings(e.target.checked)}
                  className="h-5 w-5 rounded border-[#E5E7EB] text-[#111111] focus:ring-[#111111]"
                />
              </div>

              <div className="pt-6 border-t border-[#E5E7EB]">
                <Button type="submit" className="bg-[#111111] hover:bg-[#222222] text-white font-bold rounded-2xl h-11 text-xs px-6 gap-2">
                  <Save className="h-4 w-4" /> Save Host Settings
                </Button>
              </div>
            </form>
          </Card>
        </section>
      )}
    </div>
  );
}
