import crypto from "crypto";
import { db } from "@/lib/db";
import { razorpay } from "@/lib/razorpay";
import { emailService } from "./email.service";

export const paymentService = {
  async createOrder(bookingId: string, userId: string) {
    const booking = await db.booking.findUnique({
      where: { id: bookingId },
      include: { venue: true, user: true },
    });

    if (!booking) {
      throw new Error("Booking not found.");
    }

    if (booking.userId !== userId) {
      throw new Error("Unauthorized booking access.");
    }

    if (booking.paymentStatus === "PAID") {
      throw new Error("This booking is already paid.");
    }

    if (booking.status === "CANCELLED") {
      throw new Error("Cannot pay for a cancelled booking.");
    }

    const amountInPaise = Math.round(Number(booking.totalAmount) * 100);

    const orderOptions = {
      amount: amountInPaise,
      currency: "INR",
      receipt: booking.bookingNumber,
      notes: {
        bookingId: booking.id,
        userId: booking.userId,
        venueTitle: booking.venue.title,
      },
    };

    const order = await razorpay.orders.create(orderOptions);

    return {
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "",
      bookingNumber: booking.bookingNumber,
      venueTitle: booking.venue.title,
      userEmail: booking.user.email,
      userName: booking.user.fullName,
    };
  },

  async verifyPayment({
    bookingId,
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
  }: {
    bookingId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }) {
    const secret = process.env.RAZORPAY_KEY_SECRET || "";
    const generatedSignature = crypto
      .createHmac("sha256", secret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest("hex");

    if (generatedSignature !== razorpaySignature) {
      throw new Error("Payment signature verification failed. Tampering detected.");
    }

    const booking = await db.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      throw new Error("Booking record not found.");
    }

    // Atomic Update in Database
    const result = await db.$transaction(async (tx) => {
      // 1. Update Booking Status to CONFIRMED and PAID
      const updatedBooking = await tx.booking.update({
        where: { id: bookingId },
        data: {
          paymentStatus: "PAID",
          status: "CONFIRMED",
        },
        include: { venue: true, user: true },
      });

      // 2. Upsert Payment Record
      const paymentRecord = await tx.payment.upsert({
        where: { bookingId },
        create: {
          bookingId,
          transactionId: razorpayPaymentId,
          amount: booking.totalAmount,
          provider: "RAZORPAY",
          paymentStatus: "PAID",
        },
        update: {
          transactionId: razorpayPaymentId,
          paymentStatus: "PAID",
          amount: booking.totalAmount,
        },
      });

      // 3. Send Notification to User
      await tx.notification.create({
        data: {
          userId: booking.userId,
          title: "Payment Received & Booking Confirmed!",
          message: `Your payment of $${booking.totalAmount} for ${updatedBooking.venue.title} was processed successfully (Ref: ${booking.bookingNumber}).`,
        },
      });

      return {
        booking: updatedBooking,
        payment: paymentRecord,
      };
    });

    // 4. Send Confirmation & Receipt Emails (Non-blocking)
    try {
      await emailService.sendBookingConfirmationEmail(result.booking.user.email, {
        userName: result.booking.user.fullName,
        venueTitle: result.booking.venue.title,
        bookingNumber: result.booking.bookingNumber,
        totalAmount: Number(result.booking.totalAmount),
        bookingDate: result.booking.bookingDate.toISOString().split("T")[0],
        startTime: result.booking.startTime.toISOString().split("T")[1].slice(0, 5),
        endTime: result.booking.endTime.toISOString().split("T")[1].slice(0, 5),
      });

      await emailService.sendPaymentReceiptEmail(result.booking.user.email, {
        userName: result.booking.user.fullName,
        venueTitle: result.booking.venue.title,
        transactionId: razorpayPaymentId,
        amount: Number(result.booking.totalAmount),
        paymentMethod: "Razorpay",
        paidAt: new Date().toISOString().split("T")[0],
      });
    } catch (e) {
      console.error("Failed to send payment receipt emails:", e);
    }

    return result;
  },

  async getUserPaymentHistory(userId: string) {
    const payments = await db.payment.findMany({
      where: {
        booking: { userId },
      },
      include: {
        booking: {
          include: { venue: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return payments.map((p) => ({
      id: p.id,
      transactionId: p.transactionId,
      bookingNumber: p.booking.bookingNumber,
      venueTitle: p.booking.venue.title,
      amount: Number(p.amount),
      provider: p.provider,
      paymentStatus: p.paymentStatus,
      paidAt: p.createdAt.toISOString(),
    }));
  },
};
