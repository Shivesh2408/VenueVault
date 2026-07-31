"use server";

import { auth } from "@/lib/auth";
import { bookingService } from "@/services/booking.service";
import { createBookingSchema, CreateBookingInput } from "../schemas/booking-schema";
import { BookingStatus } from "@prisma/client";

export async function createBookingAction(data: CreateBookingInput) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, error: "Unauthorized. Please sign in to book spaces." };
    }

    const validated = createBookingSchema.safeParse(data);
    if (!validated.success) {
      return {
        success: false,
        error: "Validation failed",
        fieldErrors: validated.error.flatten().fieldErrors,
      };
    }

    const newBooking = await bookingService.createBooking(session.user.id, validated.data);

    return {
      success: true,
      bookingId: newBooking.id,
      bookingNumber: newBooking.bookingNumber,
      venueTitle: newBooking.venue.title,
      totalAmount: Number(newBooking.totalAmount),
    };
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : "Failed to process booking.";
    return {
      success: false,
      error: errorMessage,
    };
  }
}

export async function getUserBookingsAction() {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, bookings: [] };
    }

    const bookings = await bookingService.getUserBookings(session.user.id);
    return {
      success: true,
      bookings: bookings.map((b) => ({
        id: b.id,
        bookingNumber: b.bookingNumber,
        venueTitle: b.venue.title,
        venueAddress: b.venue.address,
        venueCity: b.venue.city,
        coverImage: b.venue.images[0]?.imageUrl || "/images/venues/venue-1.jpg",
        bookingDate: b.bookingDate.toISOString(),
        startTime: b.startTime.toISOString(),
        endTime: b.endTime.toISOString(),
        totalAmount: Number(b.totalAmount),
        status: b.status,
        paymentStatus: b.paymentStatus,
        createdAt: b.createdAt.toISOString(),
      })),
    };
  } catch (err: unknown) {
    console.error("Get User Bookings Action Error:", err);
    return { success: false, bookings: [] };
  }
}

export async function getOwnerBookingsAction() {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, bookings: [] };
    }

    const bookings = await bookingService.getOwnerBookings(session.user.id);
    return {
      success: true,
      bookings: bookings.map((b) => ({
        id: b.id,
        bookingNumber: b.bookingNumber,
        venueTitle: b.venue.title,
        customerName: b.user.fullName,
        customerEmail: b.user.email,
        bookingDate: b.bookingDate.toISOString(),
        startTime: b.startTime.toISOString(),
        endTime: b.endTime.toISOString(),
        totalAmount: Number(b.totalAmount),
        guestCount: b.guestCount,
        status: b.status,
        paymentStatus: b.paymentStatus,
      })),
    };
  } catch (err: unknown) {
    console.error("Get Owner Bookings Action Error:", err);
    return { success: false, bookings: [] };
  }
}

export async function updateBookingStatusAction(bookingId: string, status: BookingStatus, reason?: string) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, error: "Unauthorized." };
    }

    await bookingService.updateBookingStatus(bookingId, status, reason);
    return { success: true };
  } catch (err: unknown) {
    console.error("Update Booking Status Error:", err);
    return { success: false, error: "Failed to update booking status." };
  }
}
