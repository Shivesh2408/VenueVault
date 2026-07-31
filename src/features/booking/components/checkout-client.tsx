"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Building2,
  Calendar,
  Clock,
  Users,
  MapPin,
  ShieldCheck,
  Lock,
  Loader2,
  CreditCard,
  ArrowLeft,
  Sparkles,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface CheckoutClientProps {
  booking: {
    id: string;
    bookingNumber: string;
    venueId: string;
    venueTitle: string;
    venueAddress: string;
    coverImage: string;
    hourlyPrice: number;
    bookingDate: string;
    startTime: string;
    endTime: string;
    guestCount: number;
    subtotal: number;
    tax: number;
    totalAmount: number;
    status: string;
    paymentStatus: string;
  };
  user: { name?: string | null; email?: string | null };
}

export function CheckoutClient({ booking, user }: CheckoutClientProps) {
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);

  // Load Razorpay Script
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handlePayNow = async () => {
    setIsProcessing(true);
    try {
      // 1. Call POST /api/payments/create-order
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId: booking.id }),
      });

      const orderData = await orderRes.json().catch(() => null);

      if (!orderRes.ok || !orderData || !orderData.success) {
        toast.error(orderData?.error || "Failed to create payment order.");
        setIsProcessing(false);
        return;
      }

      // 2. Open Razorpay Checkout Modal
      const options = {
        key: orderData.key || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "",
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "VenueVault Luxury Spaces",
        description: `Reservation for ${booking.venueTitle}`,
        image: booking.coverImage,
        order_id: orderData.orderId,
        handler: async function (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) {
          try {
            // 3. Verify Razorpay HMAC signature via POST /api/payments/verify
            const verifyRes = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                bookingId: booking.id,
              }),
            });

            const verifyData = await verifyRes.json();
            if (verifyRes.ok && verifyData && verifyData.success) {
              toast.success(`Payment verified! Reservation ${verifyData.bookingNumber} confirmed.`);
              router.push("/dashboard/bookings");
            } else {
              toast.error(verifyData?.error || "Payment verification failed.");
            }
          } catch {
            toast.error("Payment verification error.");
          } finally {
            setIsProcessing(false);
          }
        },
        prefill: {
          name: user.name || "Venue Guest",
          email: user.email || "guest@venuevault.com",
        },
        theme: {
          color: "#111111",
        },
        modal: {
          ondismiss: function () {
            toast.error("Payment cancelled by user.");
            setIsProcessing(false);
          },
        },
      };

      if (typeof window !== "undefined" && (window as unknown as { Razorpay: new (opts: typeof options) => { open: () => void } }).Razorpay) {
        const RazorpayConstruct = (window as unknown as { Razorpay: new (opts: typeof options) => { open: () => void } }).Razorpay;
        const rzp = new RazorpayConstruct(options);
        rzp.open();
      } else {
        toast.error("Razorpay SDK script not loaded yet. Please try again.");
        setIsProcessing(false);
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      toast.error(`Checkout Exception: ${errorMsg}`);
      setIsProcessing(false);
    }
  };

  const startHour = parseInt(booking.startTime.split(":")[0], 10);
  const endHour = parseInt(booking.endTime.split(":")[0], 10);
  const durationHours = Math.max(1, endHour - startHour);

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-12 px-4 sm:px-6 lg:px-8 text-[#111111]">
      <div className="max-w-4xl mx-auto space-y-8">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#64748B] hover:text-[#111111] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Space Details
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E7EB] pb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[10px] font-bold text-[#C89B3C] uppercase tracking-wider mb-2">
              <Sparkles className="h-3 w-3" /> Secure Payment Checkout
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#111111]">Confirm Your Booking</h1>
          </div>
          <Badge className="bg-[#111111] text-white font-mono text-xs px-3 py-1">
            Ref: {booking.bookingNumber}
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Venue Summary & Reservation Info */}
          <div className="lg:col-span-7 space-y-6">
            <Card className="p-6 border border-[#E5E7EB] bg-white rounded-3xl space-y-6 shadow-sm">
              <div className="flex items-center gap-5">
                <div className="relative h-24 w-28 rounded-2xl overflow-hidden shrink-0 bg-slate-100">
                  <Image src={booking.coverImage} alt={booking.venueTitle} fill className="object-cover" />
                </div>
                <div className="space-y-1">
                  <h2 className="font-extrabold text-lg text-[#111111]">{booking.venueTitle}</h2>
                  <p className="text-xs text-[#64748B] flex items-center gap-1 font-light">
                    <MapPin className="h-3.5 w-3.5 text-[#111111]" /> {booking.venueAddress}
                  </p>
                  <p className="text-xs font-bold text-[#C89B3C] pt-1">
                    ${booking.hourlyPrice} <span className="text-[10px] text-[#64748B] font-normal">/ hour</span>
                  </p>
                </div>
              </div>

              <div className="border-t border-[#E5E7EB] pt-6 space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">Reservation Details</h3>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E5E7EB] space-y-1">
                    <span className="text-[10px] font-bold uppercase text-[#64748B] flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-[#111111]" /> Date
                    </span>
                    <p className="text-xs font-bold text-[#111111]">{booking.bookingDate}</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E5E7EB] space-y-1">
                    <span className="text-[10px] font-bold uppercase text-[#64748B] flex items-center gap-1">
                      <Clock className="h-3 w-3 text-[#111111]" /> Slot Time
                    </span>
                    <p className="text-xs font-bold text-[#111111]">{booking.startTime} - {booking.endTime} ({durationHours} hrs)</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E5E7EB] space-y-1">
                    <span className="text-[10px] font-bold uppercase text-[#64748B] flex items-center gap-1">
                      <Users className="h-3 w-3 text-[#111111]" /> Guest Count
                    </span>
                    <p className="text-xs font-bold text-[#111111]">{booking.guestCount} Guests</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E5E7EB] space-y-1">
                    <span className="text-[10px] font-bold uppercase text-[#64748B] flex items-center gap-1">
                      <Building2 className="h-3 w-3 text-[#111111]" /> Status
                    </span>
                    <p className="text-xs font-bold text-amber-600 uppercase">{booking.paymentStatus}</p>
                  </div>
                </div>
              </div>
            </Card>

            <div className="flex items-center gap-3 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
              <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0" />
              <span>100% Booking Guarantee. Free cancellation up to 24 hours before your slot start time.</span>
            </div>
          </div>

          {/* Right Column: Price Breakdown & Razorpay Payment Button */}
          <div className="lg:col-span-5 space-y-6">
            <Card className="p-8 border border-[#E5E7EB] bg-white rounded-3xl space-y-6 shadow-lg">
              <h3 className="text-base font-bold text-[#111111] border-b border-[#E5E7EB] pb-4 flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-[#C89B3C]" /> Payment Summary
              </h3>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between text-[#64748B]">
                  <span>Hourly Rate (${booking.hourlyPrice} × {durationHours} hrs)</span>
                  <span className="font-semibold text-[#111111]">${booking.subtotal}</span>
                </div>

                <div className="flex justify-between text-[#64748B]">
                  <span>Local Service Taxes & GST (5%)</span>
                  <span className="font-semibold text-[#111111]">${booking.tax.toFixed(2)}</span>
                </div>

                <div className="border-t border-[#E5E7EB] pt-4 flex justify-between items-center text-sm font-extrabold text-[#111111]">
                  <span>Grand Total</span>
                  <span className="text-2xl text-[#111111]">${booking.totalAmount}</span>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  onClick={handlePayNow}
                  disabled={isProcessing}
                  className="w-full bg-[#111111] hover:bg-[#222222] text-white font-extrabold rounded-2xl h-12 text-sm gap-2 shadow-xl shadow-black/10"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-[#C89B3C]" /> Processing Payment...
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4 text-[#C89B3C]" /> Pay Now via Razorpay (${booking.totalAmount})
                    </>
                  )}
                </Button>
              </div>

              <div className="text-center text-[10px] text-[#64748B] space-y-1">
                <p>256-Bit TLS Encrypted Razorpay Gateway</p>
                <p>Supports Cards, UPI, NetBanking, and Digital Wallets</p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
