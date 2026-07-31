"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { CreditCard, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createPaymentOrderAction, verifyPaymentAction } from "../actions/payment-actions";

interface RazorpayCheckoutButtonProps {
  bookingId: string;
  amount: number;
  onSuccess?: () => void;
}

export function RazorpayCheckoutButton({
  bookingId,
  amount,
  onSuccess,
}: RazorpayCheckoutButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if ((window as unknown as { Razorpay?: unknown }).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    setIsLoading(true);
    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        toast.error("Failed to load Razorpay SDK. Please check your internet connection.");
        setIsLoading(false);
        return;
      }

      const orderRes = await createPaymentOrderAction(bookingId);
      if (!orderRes.success || !("orderId" in orderRes)) {
        toast.error("error" in orderRes && orderRes.error ? orderRes.error : "Failed to initialize payment order.");
        setIsLoading(false);
        return;
      }

      const options = {
        key: orderRes.keyId,
        amount: orderRes.amount,
        currency: orderRes.currency,
        name: "VenueVault Luxury Spaces",
        description: `Reservation Payment for ${orderRes.venueTitle}`,
        order_id: orderRes.orderId,
        prefill: {
          name: orderRes.userName,
          email: orderRes.userEmail,
        },
        theme: {
          color: "#111111",
        },
        handler: async function (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) {
          toast.info("Verifying Razorpay payment signature...");
          const verifyRes = await verifyPaymentAction({
            bookingId,
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          });

          if (verifyRes.success) {
            toast.success(`Payment Verified! Transaction ID: ${verifyRes.transactionId}`);
            if (onSuccess) onSuccess();
          } else {
            toast.error(verifyRes.error || "Payment verification failed.");
          }
        },
        modal: {
          ondismiss: function () {
            toast.info("Payment popup closed.");
            setIsLoading(false);
          },
        },
      };

      const razorpayInstance = new (window as unknown as { Razorpay: new (opts: unknown) => { open: () => void } }).Razorpay(options);
      razorpayInstance.open();
    } catch {
      toast.error("An unexpected error occurred during payment processing.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      onClick={handlePayment}
      disabled={isLoading}
      className="bg-[#111111] hover:bg-[#222222] text-white font-bold rounded-2xl h-11 px-6 text-xs gap-2 shadow-md"
    >
      {isLoading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" /> Processing Payment...
        </>
      ) : (
        <>
          <CreditCard className="h-4 w-4 text-[#C89B3C]" /> Pay ${amount} with Razorpay <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
        </>
      )}
    </Button>
  );
}
