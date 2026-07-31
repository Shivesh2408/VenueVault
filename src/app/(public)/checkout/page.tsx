import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { CheckoutClient } from "@/features/booking/components/checkout-client";

interface CheckoutPageProps {
  searchParams: Promise<{
    bookingId?: string;
    venueId?: string;
    date?: string;
    startTime?: string;
    endTime?: string;
    guests?: string;
  }>;
}

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const session = await auth();
  const params = await searchParams;

  if (!session || !session.user) {
    const callbackUrl = encodeURIComponent(
      params.bookingId
        ? `/checkout?bookingId=${params.bookingId}`
        : `/checkout?venueId=${params.venueId || ""}`
    );
    redirect(`/login?callbackUrl=${callbackUrl}`);
  }

  let booking = null;

  // Case A: Existing booking ID passed
  if (params.bookingId) {
    const found = await db.booking.findUnique({
      where: { id: params.bookingId },
      include: {
        venue: {
          include: {
            images: { take: 1 },
          },
        },
      },
    });

    if (found && (found.userId === session.user.id || session.user.role === "ADMIN")) {
      booking = {
        id: found.id,
        bookingNumber: found.bookingNumber,
        venueId: found.venueId,
        venueTitle: found.venue.title,
        venueAddress: `${found.venue.address}, ${found.venue.city}`,
        coverImage: found.venue.images[0]?.imageUrl || "/images/venues/venue-1.jpg",
        hourlyPrice: Number(found.venue.hourlyPrice),
        bookingDate: found.bookingDate.toISOString().split("T")[0],
        startTime: found.startTime.toISOString().split("T")[1].slice(0, 5),
        endTime: found.endTime.toISOString().split("T")[1].slice(0, 5),
        guestCount: found.guestCount,
        subtotal: Number(found.subtotalAmount),
        tax: Number(found.totalAmount) - Number(found.subtotalAmount),
        totalAmount: Number(found.totalAmount),
        status: found.status,
        paymentStatus: found.paymentStatus,
      };
    }
  }

  // Case B: Venue ID and query parameters passed
  if (!booking && params.venueId) {
    const venue = await db.venue.findUnique({
      where: { id: params.venueId },
      include: {
        images: { take: 1 },
      },
    });

    if (venue) {
      const dateStr = params.date || new Date(Date.now() + 86400000).toISOString().split("T")[0];
      const startStr = params.startTime || "10:00";
      const endStr = params.endTime || "12:00";
      const guestCount = parseInt(params.guests || "2", 10);

      const startHour = parseInt(startStr.split(":")[0], 10);
      const endHour = parseInt(endStr.split(":")[0], 10);
      const duration = Math.max(1, endHour - startHour);

      const hourlyPrice = Number(venue.hourlyPrice);
      const subtotal = hourlyPrice * duration;
      const tax = subtotal * 0.05;
      const grandTotal = subtotal + tax;

      // Create a PENDING booking in Neon PostgreSQL
      const bookingNumber = `BK-${Date.now().toString().slice(-6)}`;
      const startDateTime = new Date(`${dateStr}T${startStr}:00.000Z`);
      const endDateTime = new Date(`${dateStr}T${endStr}:00.000Z`);
      const parsedDate = new Date(`${dateStr}T00:00:00.000Z`);

      const newBooking = await db.booking.create({
        data: {
          bookingNumber,
          userId: session.user.id,
          venueId: venue.id,
          guestCount,
          bookingDate: parsedDate,
          startTime: startDateTime,
          endTime: endDateTime,
          subtotalAmount: subtotal,
          discountAmount: 0,
          totalAmount: grandTotal,
          status: "PENDING",
          paymentStatus: "UNPAID",
        },
      });

      booking = {
        id: newBooking.id,
        bookingNumber: newBooking.bookingNumber,
        venueId: venue.id,
        venueTitle: venue.title,
        venueAddress: `${venue.address}, ${venue.city}`,
        coverImage: venue.images[0]?.imageUrl || "/images/venues/venue-1.jpg",
        hourlyPrice,
        bookingDate: dateStr,
        startTime: startStr,
        endTime: endStr,
        guestCount,
        subtotal,
        tax,
        totalAmount: grandTotal,
        status: newBooking.status,
        paymentStatus: newBooking.paymentStatus,
      };
    }
  }

  if (!booking) {
    redirect("/venues");
  }

  return (
    <CheckoutClient
      booking={booking}
      user={{ name: session.user.name, email: session.user.email }}
    />
  );
}
