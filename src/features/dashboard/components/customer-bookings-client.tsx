"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import {
  CalendarCheck,
  Clock,
  MapPin,
  Search,
  ArrowUpRight,
} from "lucide-react";
import {
  PageHeader,
  AppCard,
  AppBadge,
  AppButton,
  AppEmptyState,
} from "@/components/ui/ui-design-system";
import { updateBookingStatusAction } from "@/features/booking/actions/booking-actions";

interface BookingItem {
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
  paymentMethod: string;
  transactionId?: string | null;
  createdAt: string;
}

interface CustomerBookingsClientProps {
  bookings: BookingItem[];
}

export function CustomerBookingsClient({ bookings: initialBookings }: CustomerBookingsClientProps) {
  const [bookings, setBookings] = useState(initialBookings);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const handleCancelBooking = async (bookingId: string) => {
    try {
      const res = await updateBookingStatusAction(bookingId, "CANCELLED", "Cancelled by customer");
      if (res.success) {
        setBookings((prev) =>
          prev.map((b) => (b.id === bookingId ? { ...b, status: "CANCELLED" } : b))
        );
        toast.success("Booking cancelled successfully.");
      } else {
        toast.error(res.error || "Failed to cancel booking.");
      }
    } catch {
      toast.error("Error cancelling booking.");
    }
  };

  const filteredBookings = bookings.filter((b) => {
    const matchesSearch =
      b.venueTitle.toLowerCase().includes(search.toLowerCase()) ||
      b.bookingNumber.toLowerCase().includes(search.toLowerCase()) ||
      b.venueAddress.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === "ALL" || b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-8 text-[#111111]">
      <PageHeader
        eyebrow="Reservations"
        title="My Venue Bookings"
        description="Track all your active, completed, and pending space reservations."
      />

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B7280]" />
          <input
            type="text"
            placeholder="Search venue or booking ref..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-11 pl-10 pr-4 text-xs font-medium rounded-[14px] border border-[#E5E7EB] bg-white text-[#111111] focus:outline-none focus:ring-1 focus:ring-[#111111]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0">
          {["ALL", "CONFIRMED", "PENDING", "COMPLETED", "CANCELLED"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 rounded-[14px] text-xs font-bold transition-all duration-200 ${
                statusFilter === status
                  ? "bg-[#111111] text-white shadow-[0_4px_14px_rgba(0,0,0,0.12)]"
                  : "bg-white text-[#6B7280] border border-[#E5E7EB] hover:bg-[#FAFAFA]"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings List */}
      {filteredBookings.length === 0 ? (
        <AppEmptyState
          icon={CalendarCheck}
          title="No Bookings Found"
          description={
            search || statusFilter !== "ALL"
              ? "No reservations match your search criteria or status filter."
              : "You haven't booked any venues yet. Explore luxury spaces across top categories."
          }
          action={
            <Link href="/venues">
              <AppButton variant="primary">Explore Venues</AppButton>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <AppCard key={booking.id} className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 p-6">
              <div className="flex items-center gap-5">
                <div className="relative h-24 w-28 rounded-[14px] overflow-hidden bg-slate-100 shrink-0">
                  <Image src={booking.coverImage} alt={booking.venueTitle} fill className="object-cover" />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <AppBadge variant="primary" className="text-[10px]">
                      {booking.bookingNumber}
                    </AppBadge>
                    <AppBadge
                      variant={
                        booking.status === "CONFIRMED"
                          ? "success"
                          : booking.status === "PENDING"
                          ? "warning"
                          : "danger"
                      }
                    >
                      {booking.status}
                    </AppBadge>
                    <AppBadge variant="outline" className="text-[10px]">
                      Payment: {booking.paymentStatus}
                    </AppBadge>
                  </div>
                  <h3 className="text-lg font-extrabold text-[#111111]">{booking.venueTitle}</h3>
                  <p className="text-xs text-[#6B7280] flex items-center gap-1.5 font-medium">
                    <MapPin className="h-3.5 w-3.5 text-[#111111]" /> {booking.venueAddress}
                  </p>
                  <p className="text-xs text-[#6B7280] flex items-center gap-1.5 font-medium">
                    <Clock className="h-3.5 w-3.5 text-[#111111]" /> Date: {new Date(booking.bookingDate).toLocaleDateString()} • Slot: {new Date(booking.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(booking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between lg:justify-end gap-6 pt-4 lg:pt-0 border-t lg:border-t-0 border-[#E5E7EB]">
                <div className="text-left lg:text-right">
                  <span className="text-xs text-[#6B7280] block font-medium">Total Amount</span>
                  <span className="text-2xl font-extrabold text-[#111111]">${booking.totalAmount}</span>
                </div>
                <div className="flex items-center gap-2">
                  {(booking.paymentStatus === "UNPAID" || booking.paymentStatus === "PENDING") && booking.status !== "CANCELLED" && (
                    <Link href={`/checkout?bookingId=${booking.id}`}>
                      <AppButton variant="secondary" className="h-10 text-xs px-4">
                        Complete Payment
                      </AppButton>
                    </Link>
                  )}
                  <Link href={`/venues/${booking.venueId}`}>
                    <AppButton variant="outline" className="h-10 text-xs px-4 gap-1">
                      View Space <ArrowUpRight className="h-3.5 w-3.5" />
                    </AppButton>
                  </Link>
                  {booking.status !== "CANCELLED" && booking.status !== "COMPLETED" && (
                    <AppButton
                      variant="danger"
                      onClick={() => handleCancelBooking(booking.id)}
                      className="h-10 text-xs px-4"
                    >
                      Cancel
                    </AppButton>
                  )}
                </div>
              </div>
            </AppCard>
          ))}
        </div>
      )}
    </div>
  );
}
