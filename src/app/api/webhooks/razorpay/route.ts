import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature");
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET || "";

    if (signature) {
      const expectedSignature = crypto
        .createHmac("sha256", webhookSecret)
        .update(rawBody)
        .digest("hex");

      if (expectedSignature !== signature) {
        return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
      }
    }

    const event = JSON.parse(rawBody);
    const eventType = event.event;
    const payload = event.payload;

    if (eventType === "payment.captured") {
      const paymentEntity = payload.payment.entity;
      const bookingId = paymentEntity.notes?.bookingId;

      if (bookingId) {
        const updatedBooking = await db.booking.update({
          where: { id: bookingId },
          data: {
            paymentStatus: "PAID",
            status: "CONFIRMED",
          },
          include: {
            venue: { select: { title: true, ownerId: true } },
          },
        });

        await db.payment.upsert({
          where: { bookingId },
          create: {
            bookingId,
            transactionId: paymentEntity.id,
            amount: paymentEntity.amount / 100,
            provider: "RAZORPAY",
            paymentStatus: "PAID",
          },
          update: {
            transactionId: paymentEntity.id,
            paymentStatus: "PAID",
          },
        });

        // Create Notification for Customer
        await db.notification.create({
          data: {
            userId: updatedBooking.userId,
            title: "Booking Confirmed & Payment Received",
            message: `Your reservation for "${updatedBooking.venue.title}" has been confirmed. Ref: ${updatedBooking.bookingNumber}.`,
          },
        });

        // Create Notification for Venue Owner
        await db.notification.create({
          data: {
            userId: updatedBooking.venue.ownerId,
            title: "New Confirmed Booking",
            message: `New booking confirmed for "${updatedBooking.venue.title}". Ref: ${updatedBooking.bookingNumber}.`,
          },
        });
      }
    } else if (eventType === "payment.failed") {
      const paymentEntity = payload.payment.entity;
      const bookingId = paymentEntity.notes?.bookingId;

      if (bookingId) {
        await db.booking.update({
          where: { id: bookingId },
          data: {
            paymentStatus: "FAILED",
          },
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch (err: unknown) {
    console.error("Razorpay Webhook Error:", err);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }
}
