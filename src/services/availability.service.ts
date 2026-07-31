import { db } from "@/lib/db";
import { DayOfWeek, Prisma } from "@prisma/client";

export interface TimeSlotStatus {
  time: string;
  isAvailable: boolean;
  reason?: "BOOKED" | "CLOSED" | "MAINTENANCE";
}

const DAY_MAP: Record<number, DayOfWeek> = {
  0: "SUNDAY",
  1: "MONDAY",
  2: "TUESDAY",
  3: "WEDNESDAY",
  4: "THURSDAY",
  5: "FRIDAY",
  6: "SATURDAY",
};

export const availabilityService = {
  async getVenueAvailability(venueId: string, dateStr: string) {
    const selectedDate = new Date(`${dateStr}T00:00:00.000Z`);
    const dayOfWeek = DAY_MAP[selectedDate.getUTCDay()];

    // 1. Fetch Venue Operating Hours & Existing Bookings
    const [venue, bookings, operatingHour] = await Promise.all([
      db.venue.findUnique({
        where: { id: venueId },
        select: { id: true, title: true },
      }),
      db.booking.findMany({
        where: {
          venueId,
          bookingDate: selectedDate,
          status: { in: ["PENDING", "CONFIRMED"] },
        },
        select: {
          id: true,
          bookingNumber: true,
          startTime: true,
          endTime: true,
          status: true,
          cancelReason: true,
        },
      }),
      db.venueOperatingHour.findUnique({
        where: {
          venueId_dayOfWeek: {
            venueId,
            dayOfWeek,
          },
        },
      }),
    ]);

    if (!venue) {
      throw new Error("Venue not found.");
    }

    const isClosed = operatingHour?.isClosed ?? false;
    const openTime = operatingHour?.openTime || "08:00";
    const closeTime = operatingHour?.closeTime || "22:00";

    // Generate Hourly Slots
    const openHour = parseInt(openTime.split(":")[0], 10);
    const closeHour = parseInt(closeTime.split(":")[0], 10);

    const slots: TimeSlotStatus[] = [];

    for (let h = openHour; h < closeHour; h++) {
      const slotTimeStr = `${h.toString().padStart(2, "0")}:00`;
      const slotStart = new Date(`${dateStr}T${slotTimeStr}:00.000Z`);
      const slotEnd = new Date(`${dateStr}T${(h + 1).toString().padStart(2, "0")}:00.000Z`);

      let isAvailable = !isClosed;
      let reason: "BOOKED" | "CLOSED" | "MAINTENANCE" | undefined = isClosed ? "CLOSED" : undefined;

      // Check overlap with existing bookings
      const bookingOverlap = bookings.find((b) => {
        const bStart = new Date(b.startTime);
        const bEnd = new Date(b.endTime);
        return bStart < slotEnd && bEnd > slotStart;
      });

      if (bookingOverlap) {
        isAvailable = false;
        reason = bookingOverlap.cancelReason === "MAINTENANCE" ? "MAINTENANCE" : "BOOKED";
      }

      slots.push({
        time: slotTimeStr,
        isAvailable,
        reason,
      });
    }

    return {
      venueId,
      date: dateStr,
      dayOfWeek,
      isClosed,
      openTime,
      closeTime,
      slots,
      bookings: bookings.map((b) => ({
        id: b.id,
        bookingNumber: b.bookingNumber,
        startTime: b.startTime.toISOString().split("T")[1].slice(0, 5),
        endTime: b.endTime.toISOString().split("T")[1].slice(0, 5),
        status: b.status,
        reason: b.cancelReason,
      })),
    };
  },

  async blockVenueSlot(
    venueId: string,
    ownerId: string,
    dateStr: string,
    startTime: string,
    endTime: string,
    reason = "MAINTENANCE"
  ) {
    const venue = await db.venue.findUnique({ where: { id: venueId } });
    if (!venue || (venue.ownerId !== ownerId && ownerId !== "ADMIN")) {
      throw new Error("Unauthorized to modify schedule.");
    }

    const startDateTime = new Date(`${dateStr}T${startTime}:00.000Z`);
    const endDateTime = new Date(`${dateStr}T${endTime}:00.000Z`);
    const parsedBookingDate = new Date(`${dateStr}T00:00:00.000Z`);

    const bookingNumber = `BLOCK-${Date.now().toString().slice(-6)}`;

    return await db.booking.create({
      data: {
        bookingNumber,
        userId: ownerId,
        venueId,
        guestCount: 1,
        bookingDate: parsedBookingDate,
        startTime: startDateTime,
        endTime: endDateTime,
        subtotalAmount: new Prisma.Decimal(0),
        discountAmount: new Prisma.Decimal(0),
        totalAmount: new Prisma.Decimal(0),
        status: "CONFIRMED",
        paymentStatus: "PAID",
        cancelReason: reason,
      },
    });
  },

  async updateOperatingHours(
    venueId: string,
    ownerId: string,
    hours: Array<{ dayOfWeek: DayOfWeek; openTime: string; closeTime: string; isClosed: boolean }>
  ) {
    const venue = await db.venue.findUnique({ where: { id: venueId } });
    if (!venue || (venue.ownerId !== ownerId && ownerId !== "ADMIN")) {
      throw new Error("Unauthorized to modify schedule.");
    }

    return await db.$transaction(
      hours.map((h) =>
        db.venueOperatingHour.upsert({
          where: {
            venueId_dayOfWeek: {
              venueId,
              dayOfWeek: h.dayOfWeek,
            },
          },
          create: {
            venueId,
            dayOfWeek: h.dayOfWeek,
            openTime: h.openTime,
            closeTime: h.closeTime,
            isClosed: h.isClosed,
          },
          update: {
            openTime: h.openTime,
            closeTime: h.closeTime,
            isClosed: h.isClosed,
          },
        })
      )
    );
  },
};
