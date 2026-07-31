import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ success: false, error: "Unauthorized. Please sign in." }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !bookingId) {
      return NextResponse.json(
        { success: false, error: "Missing required payment verification parameters." },
        { status: 400 }
      );
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET || "";

    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      console.error("Signature Mismatch! Expected:", expectedSignature, "Received:", razorpay_signature);
      return NextResponse.json(
        { success: false, error: "Payment verification failed. Invalid HMAC signature." },
        { status: 400 }
      );
    }

    // Update Booking status in Neon PostgreSQL
    const booking = await db.booking.update({
      where: { id: bookingId },
      data: {
        status: "CONFIRMED",
        paymentStatus: "PAID",
      },
      include: {
        venue: { select: { title: true, ownerId: true } },
      },
    });

    // Create Payment Record in Neon PostgreSQL
    await db.payment.upsert({
      where: { bookingId },
      create: {
        bookingId,
        transactionId: razorpay_payment_id,
        amount: booking.totalAmount,
        provider: "RAZORPAY",
        paymentStatus: "PAID",
      },
      update: {
        transactionId: razorpay_payment_id,
        amount: booking.totalAmount,
        paymentStatus: "PAID",
      },
    });

    // Create Notification for Customer
    await db.notification.create({
      data: {
        userId: session.user.id,
        title: "Booking Confirmed & Paid",
        message: `Your reservation for "${booking.venue.title}" is confirmed! Ref: ${booking.bookingNumber}.`,
      },
    });

    // Create Notification for Venue Owner
    await db.notification.create({
      data: {
        userId: booking.venue.ownerId,
        title: "New Confirmed Booking",
        message: `New paid booking for "${booking.venue.title}". Ref: ${booking.bookingNumber}.`,
      },
    });

    return NextResponse.json({
      success: true,
      bookingId: booking.id,
      bookingNumber: booking.bookingNumber,
      venueTitle: booking.venue.title,
    });
  } catch (error: unknown) {
    console.error("Payment Verification Exception:", error);
    const errorMsg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
