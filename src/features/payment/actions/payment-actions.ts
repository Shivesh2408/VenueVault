"use server";

import { auth } from "@/lib/auth";
import { paymentService } from "@/services/payment.service";

export async function createPaymentOrderAction(bookingId: string) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, error: "Unauthorized. Please sign in." };
    }

    const orderData = await paymentService.createOrder(bookingId, session.user.id);
    return { success: true, ...orderData };
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : "Failed to create payment order.";
    return { success: false, error: errorMessage };
  }
}

export async function verifyPaymentAction(data: {
  bookingId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, error: "Unauthorized." };
    }

    const result = await paymentService.verifyPayment(data);
    return {
      success: true,
      bookingNumber: result.booking.bookingNumber,
      transactionId: result.payment.transactionId,
      amount: Number(result.payment.amount),
    };
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : "Payment verification failed.";
    return { success: false, error: errorMessage };
  }
}

export async function getPaymentHistoryAction() {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, history: [] };
    }

    const history = await paymentService.getUserPaymentHistory(session.user.id);
    return { success: true, history };
  } catch (err: unknown) {
    console.error("Get Payment History Error:", err);
    return { success: false, history: [] };
  }
}
