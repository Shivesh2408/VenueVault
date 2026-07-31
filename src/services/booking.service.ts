import { db } from "@/lib/db";
import { CreateBookingInput } from "@/features/booking/schemas/booking-schema";
import { Prisma, BookingStatus } from "@prisma/client";

export const bookingService = {
  async createBooking(userId: string, input: CreateBookingInput) {
    const { venueId, bookingDate, startTime, endTime, guestCount } = input;

    // 1. Fetch Venue Details
    const venue = await db.venue.findUnique({
      where: { id: venueId },
    });

    if (!venue || venue.status !== "PUBLISHED" || venue.deletedAt) {
      throw new Error("Venue is not available for booking.");
    }

    if (venue.ownerId === userId) {
      throw new Error("You cannot book your own venue.");
    }

    if (guestCount > venue.capacity) {
      throw new Error(`Guest count exceeds maximum venue capacity of ${venue.capacity} guests.`);
    }

    // 2. Parse Date & Time Boundaries
    const dateStr = bookingDate.split("T")[0];
    const startDateTime = new Date(`${dateStr}T${startTime}:00.000Z`);
    const endDateTime = new Date(`${dateStr}T${endTime}:00.000Z`);
    const parsedBookingDate = new Date(`${dateStr}T00:00:00.000Z`);

    const durationHours = (endDateTime.getTime() - startDateTime.getTime()) / (1000 * 60 * 60);
    if (durationHours <= 0) {
      throw new Error("End time must be after start time.");
    }

    // 3. Price Calculations
    const hourlyRate = Number(venue.hourlyPrice);
    const subtotal = hourlyRate * durationHours;
    const discount = durationHours >= 8 ? subtotal * 0.2 : durationHours >= 4 ? subtotal * 0.1 : 0;
    const tax = (subtotal - discount) * 0.05;
    const grandTotal = subtotal - discount + tax;

    // 4. Atomic Prisma Transaction & Overlap Check
    return await db.$transaction(async (tx) => {
      const overlapping = await tx.booking.findFirst({
        where: {
          venueId,
          bookingDate: parsedBookingDate,
          status: { in: ["PENDING", "CONFIRMED"] },
          AND: [
            { startTime: { lt: endDateTime } },
            { endTime: { gt: startDateTime } },
          ],
        },
      });

      if (overlapping) {
        throw new Error("This venue is already booked for the selected date and time slot.");
      }

      const bookingNumber = `VV-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

      return await tx.booking.create({
        data: {
          bookingNumber,
          userId,
          venueId,
          guestCount,
          bookingDate: parsedBookingDate,
          startTime: startDateTime,
          endTime: endDateTime,
          subtotalAmount: new Prisma.Decimal(subtotal),
          discountAmount: new Prisma.Decimal(discount),
          totalAmount: new Prisma.Decimal(grandTotal),
          status: "PENDING",
          paymentStatus: "UNPAID",
        },
        include: {
          venue: true,
          user: {
            select: { fullName: true, email: true },
          },
        },
      });
    });
  },

  async getUserBookings(userId: string) {
    return await db.booking.findMany({
      where: { userId },
      include: {
        venue: {
          include: {
            images: true,
          },
        },
        payment: true,
      },
      orderBy: { createdAt: "desc" },
    });
  },

  async getOwnerBookings(ownerId: string) {
    return await db.booking.findMany({
      where: {
        venue: {
          ownerId,
        },
      },
      include: {
        venue: true,
        user: {
          select: { fullName: true, email: true, image: true, phone: true },
        },
        payment: true,
      },
      orderBy: { createdAt: "desc" },
    });
  },

  async getAllBookings() {
    return await db.booking.findMany({
      include: {
        venue: true,
        user: {
          select: { fullName: true, email: true },
        },
        payment: true,
      },
      orderBy: { createdAt: "desc" },
    });
  },

  async updateBookingStatus(bookingId: string, status: BookingStatus, reason?: string) {
    return await db.booking.update({
      where: { id: bookingId },
      data: {
        status,
        ...(status === "CANCELLED" ? { cancelledAt: new Date(), cancelReason: reason || "Cancelled by user" } : {}),
      },
    });
  },
};
