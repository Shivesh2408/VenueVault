import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import Razorpay from "razorpay";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ success: false, error: "Unauthorized. Please sign in." }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const { bookingId } = body;

    let targetBooking = null;

    if (bookingId) {
      targetBooking = await db.booking.findUnique({
        where: { id: bookingId },
        include: { venue: { select: { title: true } } },
      });
    }

    if (!targetBooking) {
      return NextResponse.json({ success: false, error: "Booking reference not found." }, { status: 404 });
    }

    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
    const keySecret = process.env.RAZORPAY_KEY_SECRET || "";

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    // Convert total USD to INR / paise (1 USD = 83 INR approx, 100 paise per INR)
    const amountInSubunits = Math.round(Number(targetBooking.totalAmount) * 83 * 100);

    const orderOptions = {
      amount: amountInSubunits,
      currency: "INR",
      receipt: targetBooking.bookingNumber,
      notes: {
        bookingId: targetBooking.id,
        bookingNumber: targetBooking.bookingNumber,
        venueTitle: targetBooking.venue.title,
        userId: session.user.id,
      },
    };

    const order = await razorpay.orders.create(orderOptions);

    return NextResponse.json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: keyId,
      bookingId: targetBooking.id,
      bookingNumber: targetBooking.bookingNumber,
      venueTitle: targetBooking.venue.title,
      displayAmountUsd: Number(targetBooking.totalAmount),
    });
  } catch (error: unknown) {
    console.error("Razorpay Create Order Error:", error);
    const errorMsg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
