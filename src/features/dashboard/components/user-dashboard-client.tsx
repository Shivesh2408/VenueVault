"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Calendar,
  Clock,
  MapPin,
  Heart,
  Sparkles,
  CalendarCheck,
  CheckCircle2,
  Building2,
  CreditCard,
} from "lucide-react";
import {
  PageHeader,
  AppStatCard,
  AppCard,
  AppBadge,
  AppButton,
  AppEmptyState,
} from "@/components/ui/ui-design-system";

interface UserDashboardClientProps {
  user: { id?: string; name?: string | null; email?: string | null; role?: string };
  stats: {
    upcomingBookings: number;
    completedBookings: number;
    totalBookings: number;
    favoritesCount: number;
    unreadNotificationsCount: number;
    totalHoursBooked: number;
  };
  upcomingBookings: Array<{
    id: string;
    bookingNumber: string;
    venueId: string;
    venueTitle: string;
    venueAddress: string;
    coverImage: string;
    bookingDate: string;
    startTime: string;
    endTime: string;
    guestCount: number;
    totalAmount: number;
    status: string;
    paymentStatus: string;
  }>;
  favorites: Array<{
    venueId: string;
    title: string;
    city: string;
    country: string;
    hourlyPrice: number;
    averageRating: number;
    coverImage: string;
    categoryName: string;
  }>;
  recentPayments: Array<{
    id: string;
    bookingId: string;
    transactionId: string;
    amount: number;
    provider: string;
    paymentStatus: string;
    createdAt: string;
    venueTitle: string;
  }>;
}

export function UserDashboardClient({
  user,
  stats,
  upcomingBookings,
  favorites,
  recentPayments,
}: UserDashboardClientProps) {
  const userName = user?.name || user?.email?.split("@")[0] || "Guest";

  return (
    <div className="space-y-8 text-[#111111]">
      <PageHeader
        eyebrow="Overview"
        title={`Welcome Back, ${userName}!`}
        description={
          stats.upcomingBookings > 0
            ? `You have ${stats.upcomingBookings} upcoming venue reservation${stats.upcomingBookings > 1 ? "s" : ""}.`
            : "You don't have any active bookings yet. Explore curated luxury spaces worldwide."
        }
        actions={
          <Link href="/venues">
            <AppButton variant="primary" className="gap-2">
              <Sparkles className="h-4 w-4 text-[#D4A93A]" /> Reserve New Space
            </AppButton>
          </Link>
        }
      />

      {/* 4 Standardized Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <AppStatCard
          title="Upcoming Bookings"
          value={stats.upcomingBookings}
          subtitle="Confirmed reservations"
          icon={CalendarCheck}
        />
        <AppStatCard
          title="Completed Events"
          value={stats.completedBookings}
          subtitle="Successfully attended"
          icon={CheckCircle2}
        />
        <AppStatCard
          title="Saved Wishlist"
          value={stats.favoritesCount}
          subtitle="Favorited venues"
          icon={Heart}
        />
        <AppStatCard
          title="Hours Reserved"
          value={`${stats.totalHoursBooked} hrs`}
          subtitle="Total space duration"
          icon={Clock}
        />
      </div>

      {/* Upcoming Bookings Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-[#111111] tracking-tight">Your Upcoming Reservations</h2>
          <Link href="/dashboard/bookings" className="text-xs font-bold text-[#D4A93A] hover:underline flex items-center gap-1">
            View All ({stats.totalBookings}) →
          </Link>
        </div>

        {upcomingBookings.length === 0 ? (
          <AppEmptyState
            icon={Building2}
            title="No Active Reservations"
            description="You don't have any upcoming bookings scheduled. Explore catalog of verified spaces for meetings, conferences, and celebrations."
            action={
              <Link href="/venues">
                <AppButton variant="secondary" className="gap-2">
                  <Sparkles className="h-4 w-4 text-white" /> Browse Available Venues
                </AppButton>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {upcomingBookings.map((booking) => (
              <AppCard key={booking.id} className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="relative h-20 w-24 rounded-[14px] overflow-hidden bg-slate-100 shrink-0">
                    <Image src={booking.coverImage} alt={booking.venueTitle} fill className="object-cover" />
                  </div>
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <AppBadge variant={booking.status === "CONFIRMED" ? "success" : "warning"}>
                        {booking.status}
                      </AppBadge>
                      <span className="text-[10px] font-mono text-[#6B7280]">{booking.bookingNumber}</span>
                    </div>
                    <h3 className="font-bold text-base text-[#111111] truncate">{booking.venueTitle}</h3>
                    <p className="text-xs text-[#6B7280] flex items-center gap-1 font-medium truncate">
                      <MapPin className="h-3.5 w-3.5 text-[#111111]" /> {booking.venueAddress}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 p-3 rounded-[14px] bg-[#FAFAFA] border border-[#E5E7EB] text-xs font-medium">
                  <div className="flex items-center gap-1.5 text-[#6B7280]">
                    <Calendar className="h-3.5 w-3.5 text-[#111111]" />
                    <span>{booking.bookingDate}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[#6B7280]">
                    <Clock className="h-3.5 w-3.5 text-[#111111]" />
                    <span>{booking.startTime} - {booking.endTime}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div>
                    <span className="text-[10px] text-[#6B7280] uppercase font-bold block">Total Paid</span>
                    <span className="text-lg font-extrabold text-[#111111]">${booking.totalAmount}</span>
                  </div>
                  {(booking.paymentStatus === "UNPAID" || booking.paymentStatus === "PENDING") && (
                    <Link href={`/checkout?bookingId=${booking.id}`}>
                      <AppButton variant="secondary" className="h-10 text-xs px-4">
                        Complete Payment
                      </AppButton>
                    </Link>
                  )}
                </div>
              </AppCard>
            ))}
          </div>
        )}
      </section>

      {/* Grid: Saved Wishlist & Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Wishlist */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-[#111111] tracking-tight">Saved Favorites</h2>
            <Link href="/dashboard/favorites" className="text-xs font-bold text-[#D4A93A] hover:underline">
              Wishlist ({stats.favoritesCount}) →
            </Link>
          </div>

          {favorites.length === 0 ? (
            <AppEmptyState
              icon={Heart}
              title="No Favorites Saved"
              description="Save spaces you love to quickly compare rates and book them anytime."
            />
          ) : (
            <div className="space-y-3">
              {favorites.slice(0, 3).map((fav) => (
                <AppCard key={fav.venueId} className="flex items-center justify-between gap-4 p-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative h-14 w-16 rounded-[14px] overflow-hidden bg-slate-100 shrink-0">
                      <Image src={fav.coverImage} alt={fav.title} fill className="object-cover" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs sm:text-sm text-[#111111] truncate">{fav.title}</h4>
                      <p className="text-[10px] sm:text-xs text-[#6B7280] font-medium truncate">{fav.city}, {fav.country}</p>
                    </div>
                  </div>
                  <Link href={`/venues/${fav.venueId}`}>
                    <AppButton variant="outline" className="h-10 text-xs px-4">
                      Book Now
                    </AppButton>
                  </Link>
                </AppCard>
              ))}
            </div>
          )}
        </section>

        {/* Payments */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-[#111111] tracking-tight">Recent Transactions</h2>
            <Link href="/dashboard/payments" className="text-xs font-bold text-[#D4A93A] hover:underline">
              Payment History →
            </Link>
          </div>

          {recentPayments.length === 0 ? (
            <AppEmptyState
              icon={CreditCard}
              title="No Payment Receipts"
              description="Transactions and invoices will appear here after your first completed booking."
            />
          ) : (
            <div className="space-y-3">
              {recentPayments.slice(0, 3).map((pay) => (
                <AppCard key={pay.id} className="flex items-center justify-between gap-4 p-4">
                  <div className="space-y-1">
                    <h4 className="font-bold text-xs sm:text-sm text-[#111111]">{pay.venueTitle}</h4>
                    <p className="text-[10px] text-[#6B7280] font-mono">Txn ID: {pay.transactionId}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-sm text-[#111111] block">${pay.amount}</span>
                    <AppBadge variant={pay.paymentStatus === "PAID" ? "success" : "warning"} className="text-[9px]">
                      {pay.paymentStatus}
                    </AppBadge>
                  </div>
                </AppCard>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
