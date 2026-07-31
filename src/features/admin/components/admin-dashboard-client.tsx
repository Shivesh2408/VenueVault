"use client";

import React, { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Users,
  Building2,
  CalendarCheck,
  DollarSign,
  TrendingUp,
  Search,
  CheckCircle2,
  XCircle,
  Trash2,
  Eye,
  Download,
  BarChart3,
  Send,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { VenueStatus } from "@prisma/client";
import { updateVenueStatusAction } from "@/features/venue/actions/venue-actions";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";

interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  role: string;
  isSuspended?: boolean;
}

interface AdminVenue {
  id: string;
  title: string;
  city: string;
  country: string;
  hourlyPrice: number;
  status: string;
}

interface AdminBooking {
  id: string;
  bookingNumber: string;
  venueTitle: string;
  customerName: string;
  totalAmount: number;
  status: string;
}

interface AdminDashboardClientProps {
  users: AdminUser[];
  venues: AdminVenue[];
  bookings: AdminBooking[];
}

const PLATFORM_ANALYTICS_DATA = [
  { month: "Jan", revenue: 4200, users: 120, venues: 14 },
  { month: "Feb", revenue: 6800, users: 210, venues: 22 },
  { month: "Mar", revenue: 5900, users: 280, venues: 28 },
  { month: "Apr", revenue: 8400, users: 390, venues: 35 },
  { month: "May", revenue: 11200, users: 510, venues: 44 },
  { month: "Jun", revenue: 14500, users: 680, venues: 52 },
  { month: "Jul", revenue: 18900, users: 890, venues: 64 },
];

export function AdminDashboardClient({
  users: initialUsers,
  venues: initialVenues,
  bookings: initialBookings,
}: AdminDashboardClientProps) {
  const [users, setUsers] = useState(initialUsers);
  const [venues, setVenues] = useState(initialVenues);
  const bookings = initialBookings;
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "owners" | "venues" | "bookings" | "payments" | "reports" | "analytics" | "notifications">("overview");

  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("all");
  const [venueSearch, setVenueSearch] = useState("");

  const [broadcastTitle, setBroadcastTitle] = useState("");
  const [broadcastMessage, setBroadcastMessage] = useState("");
  const [broadcastTarget, setBroadcastTarget] = useState("ALL");

  // Computed KPIs
  const totalUsers = users.length;
  const totalOwners = users.filter((u) => u.role === "OWNER").length;
  const totalVenues = venues.length;
  const pendingVenues = venues.filter((v) => v.status === "PENDING").length;
  const totalBookingsCount = bookings.length;
  const grossRevenue = bookings.reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);

  const handleUserStatusToggle = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          const nextState = !u.isSuspended;
          toast.success(nextState ? `User suspended` : `User activated`);
          return { ...u, isSuspended: nextState };
        }
        return u;
      })
    );
  };

  const handleSoftDeleteUser = (userId: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    toast.success("User soft deleted");
  };

  const handleVenueStatusChange = async (venueId: string, newStatus: string) => {
    try {
      const res = await updateVenueStatusAction(venueId, newStatus as VenueStatus);
      if (res.success) {
        setVenues((prev) =>
          prev.map((v) => (v.id === venueId ? { ...v, status: newStatus } : v))
        );
        toast.success(`Venue status updated to ${newStatus}`);
      } else {
        toast.error(res.error || "Failed to update venue status.");
      }
    } catch {
      toast.error("Failed to update status.");
    }
  };

  const handleBroadcastNotification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle || !broadcastMessage) {
      toast.error("Please fill in notification title and message.");
      return;
    }
    toast.success(`Broadcast sent successfully to ${broadcastTarget} users!`);
    setBroadcastTitle("");
    setBroadcastMessage("");
  };

  const handleExportCSV = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      "ID,Name,Email,Role,Status\n" +
      users.map((u) => `${u.id},${u.fullName},${u.email},${u.role},${u.isSuspended ? "Suspended" : "Active"}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `venuevault_admin_users_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Exported users report to CSV");
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      (u.fullName || "").toLowerCase().includes(userSearch.toLowerCase()) ||
      (u.email || "").toLowerCase().includes(userSearch.toLowerCase());
    const matchesRole = userRoleFilter === "all" || u.role === userRoleFilter;
    return matchesSearch && matchesRole;
  });

  const filteredVenues = venues.filter((v) =>
    (v.title || "").toLowerCase().includes(venueSearch.toLowerCase()) ||
    (v.city || "").toLowerCase().includes(venueSearch.toLowerCase())
  );

  return (
    <div className="space-y-8 text-[#111111] pb-16">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#111111]">
            Platform Administration
          </h1>
          <p className="text-xs text-[#64748B] mt-1 font-light">
            Ecosystem overview, user management, venue approvals, and revenue analytics.
          </p>
        </div>

        <Button onClick={handleExportCSV} variant="outline" className="rounded-2xl border-[#E5E7EB] text-xs font-semibold gap-2 h-11 px-5">
          <Download className="h-4 w-4" /> Export Platform Report
        </Button>
      </div>

      {/* Admin Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-[#E5E7EB]">
        {[
          { id: "overview", label: "Overview" },
          { id: "users", label: `Users (${totalUsers})` },
          { id: "owners", label: `Owners (${totalOwners})` },
          { id: "venues", label: `Venues (${totalVenues})` },
          { id: "bookings", label: `Bookings (${totalBookingsCount})` },
          { id: "payments", label: "Payments" },
          { id: "analytics", label: "Analytics" },
          { id: "notifications", label: "Broadcast Alert" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? "bg-red-600 text-white shadow-md"
                : "bg-[#FAFAFA] border border-[#E5E7EB] text-[#64748B] hover:text-[#111111]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6 border border-[#E5E7EB] bg-white rounded-3xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Total Users</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-[#111111]">{totalUsers}</div>
            <p className="text-xs text-[#64748B] mt-1 font-light">{totalOwners} venue owners</p>
          </div>
        </Card>

        <Card className="p-6 border border-[#E5E7EB] bg-white rounded-3xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Platform Revenue</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <DollarSign className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-[#111111]">${grossRevenue}</div>
            <p className="text-xs text-emerald-600 font-semibold mt-1 flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5" /> +24.8% growth
            </p>
          </div>
        </Card>

        <Card className="p-6 border border-[#E5E7EB] bg-white rounded-3xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Total Venues</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Building2 className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-[#111111]">{totalVenues}</div>
            <p className="text-xs text-amber-600 font-semibold mt-1">{pendingVenues} pending approval</p>
          </div>
        </Card>

        <Card className="p-6 border border-[#E5E7EB] bg-white rounded-3xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Total Bookings</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-50 text-[#C89B3C]">
              <CalendarCheck className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-[#111111]">{totalBookingsCount}</div>
            <p className="text-xs text-[#64748B] mt-1 font-light">Completed transactions</p>
          </div>
        </Card>
      </div>

      {/* USER MANAGEMENT TAB */}
      {(activeTab === "overview" || activeTab === "users") && (
        <section id="users" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#C89B3C]">Accounts</span>
              <h2 className="text-2xl font-bold tracking-tight text-[#111111]">User Directory & Moderation</h2>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#64748B]" />
                <Input
                  placeholder="Search user name or email..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="pl-9 h-9 text-xs rounded-2xl border-[#E5E7EB] bg-white"
                />
              </div>
              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                className="h-9 px-3 text-xs rounded-2xl border border-[#E5E7EB] bg-white font-medium"
              >
                <option value="all">All Roles</option>
                <option value="CUSTOMER">Customers</option>
                <option value="OWNER">Owners</option>
                <option value="ADMIN">Admins</option>
              </select>
            </div>
          </div>

          <Card className="border border-[#E5E7EB] bg-white rounded-3xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#FAFAFA] border-b border-[#E5E7EB] text-[#64748B] font-bold uppercase tracking-wider text-[10px]">
                    <th className="p-4">Full Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Role</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-[#FAFAFA] transition-colors">
                      <td className="p-4 font-bold text-[#111111]">{u.fullName}</td>
                      <td className="p-4 text-[#64748B]">{u.email}</td>
                      <td className="p-4">
                        <Badge className={`text-[10px] font-bold uppercase tracking-wider ${
                          u.role === "ADMIN" ? "bg-red-600 text-white" : u.role === "OWNER" ? "bg-[#111111] text-white" : "bg-slate-100 text-[#111111]"
                        }`}>
                          {u.role}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                          u.isSuspended ? "bg-red-50 text-red-700 border border-red-200" : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        }`}>
                          {u.isSuspended ? "Suspended" : "Active"}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleUserStatusToggle(u.id)}
                            className="rounded-xl text-[11px] h-7 px-2.5 border-[#E5E7EB]"
                          >
                            {u.isSuspended ? "Activate" : "Suspend"}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleSoftDeleteUser(u.id)}
                            className="rounded-xl text-[11px] h-7 p-2 text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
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

      {/* VENUE APPROVALS TAB */}
      {(activeTab === "overview" || activeTab === "venues") && (
        <section id="venues" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#C89B3C]">Approval Queue</span>
              <h2 className="text-2xl font-bold tracking-tight text-[#111111]">Venue Moderation & Listings</h2>
            </div>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#64748B]" />
              <Input
                placeholder="Search venue name or city..."
                value={venueSearch}
                onChange={(e) => setVenueSearch(e.target.value)}
                className="pl-9 h-9 text-xs rounded-2xl border-[#E5E7EB] bg-white"
              />
            </div>
          </div>

          <Card className="border border-[#E5E7EB] bg-white rounded-3xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#FAFAFA] border-b border-[#E5E7EB] text-[#64748B] font-bold uppercase tracking-wider text-[10px]">
                    <th className="p-4">Venue Title</th>
                    <th className="p-4">Location</th>
                    <th className="p-4">Hourly Price</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Moderation Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {filteredVenues.map((v) => (
                    <tr key={v.id} className="hover:bg-[#FAFAFA]">
                      <td className="p-4 font-bold text-[#111111]">{v.title}</td>
                      <td className="p-4 text-[#64748B]">{v.city}, {v.country}</td>
                      <td className="p-4 font-extrabold text-[#111111]">${v.hourlyPrice}</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                          v.status === "PUBLISHED" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}>
                          {v.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link href={`/venues/${v.id}`}>
                            <Button size="sm" variant="outline" className="rounded-xl text-[11px] h-7 px-2.5 border-[#E5E7EB] gap-1">
                              <Eye className="h-3 w-3" /> View
                            </Button>
                          </Link>
                          {v.status !== "PUBLISHED" && (
                            <Button
                              size="sm"
                              onClick={() => handleVenueStatusChange(v.id, "PUBLISHED")}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] h-7 px-2.5 gap-1"
                            >
                              <CheckCircle2 className="h-3 w-3" /> Approve
                            </Button>
                          )}
                          {v.status === "PUBLISHED" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleVenueStatusChange(v.id, "REJECTED")}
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

      {/* NOTIFICATION BROADCAST TAB */}
      {activeTab === "notifications" && (
        <section id="notifications" className="space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#C89B3C]">Broadcast</span>
            <h2 className="text-2xl font-bold tracking-tight text-[#111111]">Platform Notification Center</h2>
          </div>

          <Card className="p-8 border border-[#E5E7EB] bg-white rounded-3xl shadow-sm max-w-2xl space-y-6">
            <form onSubmit={handleBroadcastNotification} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#111111]">Target Audience</label>
                <select
                  value={broadcastTarget}
                  onChange={(e) => setBroadcastTarget(e.target.value)}
                  className="w-full h-11 px-4 text-xs font-semibold rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA]"
                >
                  <option value="ALL">All Registered Users</option>
                  <option value="OWNER">Venue Owners Only</option>
                  <option value="CUSTOMER">Customers / Bookers Only</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#111111]">Notification Title</label>
                <Input
                  placeholder="e.g. Scheduled System Upgrade & Maintenance"
                  value={broadcastTitle}
                  onChange={(e) => setBroadcastTitle(e.target.value)}
                  className="rounded-2xl h-11 text-xs"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#111111]">Notification Message</label>
                <textarea
                  rows={4}
                  placeholder="Write message content to dispatch to user notification feeds..."
                  value={broadcastMessage}
                  onChange={(e) => setBroadcastMessage(e.target.value)}
                  className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] p-3 text-xs focus:outline-none focus:ring-1 focus:ring-[#111111]"
                />
              </div>

              <Button type="submit" className="bg-red-600 hover:bg-red-700 text-white font-bold rounded-2xl h-11 text-xs gap-2 px-8 shadow-md">
                <Send className="h-4 w-4" /> Broadcast Notification Now
              </Button>
            </form>
          </Card>
        </section>
      )}

      {/* ANALYTICS TAB */}
      {(activeTab === "overview" || activeTab === "analytics") && (
        <section id="analytics" className="space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#C89B3C]">Ecosystem</span>
            <h2 className="text-2xl font-bold tracking-tight text-[#111111]">Platform Revenue & Growth Analytics</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="p-6 border border-[#E5E7EB] bg-white rounded-3xl shadow-sm space-y-4">
              <h3 className="text-base font-bold text-[#111111] flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[#C89B3C]" /> Platform Gross Revenue ($)
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={PLATFORM_ANALYTICS_DATA}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="revenue" fill="#DC2626" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-6 border border-[#E5E7EB] bg-white rounded-3xl shadow-sm space-y-4">
              <h3 className="text-base font-bold text-[#111111] flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#C89B3C]" /> User Base Growth
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={PLATFORM_ANALYTICS_DATA}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="users" stroke="#111111" strokeWidth={3} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </section>
      )}
    </div>
  );
}
