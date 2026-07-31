"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  Calendar,
  Clock,
  Users,
  Phone,
  MessageSquare,
  Sparkles,
  X,
  Loader2,
  Building2,
  Tag,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createBookingSchema, CreateBookingInput } from "../schemas/booking-schema";
import { createBookingAction } from "../actions/booking-actions";
import { validateCouponAction } from "@/features/coupon/actions/coupon-actions";

interface BookingModalProps {
  venueId: string;
  venueTitle: string;
  hourlyPrice: number;
  maxCapacity: number;
  isOpen: boolean;
  onClose: () => void;
}

export function BookingModal({
  venueId,
  venueTitle,
  hourlyPrice,
  maxCapacity,
  isOpen,
  onClose,
}: BookingModalProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);

  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split("T")[0];

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CreateBookingInput>({
    resolver: zodResolver(createBookingSchema),
    defaultValues: {
      venueId,
      bookingDate: tomorrowStr,
      startTime: "10:00",
      endTime: "12:00",
      guestCount: Math.min(10, maxCapacity),
      contactPhone: "+1 (555) 000-0000",
      specialRequest: "",
    },
  });

  const formValues = watch();

  const startHour = parseInt((formValues.startTime || "10:00").split(":")[0], 10);
  const endHour = parseInt((formValues.endTime || "12:00").split(":")[0], 10);
  const duration = Math.max(1, endHour - startHour);

  const subtotal = hourlyPrice * duration;
  const durationDiscount = duration >= 8 ? subtotal * 0.2 : duration >= 4 ? subtotal * 0.1 : 0;
  const couponDiscount = appliedCoupon ? appliedCoupon.discount : 0;
  const totalDiscount = durationDiscount + couponDiscount;

  const taxableAmount = Math.max(0, subtotal - totalDiscount);
  const tax = taxableAmount * 0.05;
  const grandTotal = taxableAmount + tax;

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    const res = await validateCouponAction(couponInput, subtotal);
    if (res.valid && res.calculatedDiscount) {
      setAppliedCoupon({ code: res.code!, discount: res.calculatedDiscount });
      toast.success(`Promo code "${res.code}" applied! Save $${res.calculatedDiscount}`);
    } else {
      toast.error(res.error || "Invalid coupon code.");
    }
  };

  if (!isOpen) return null;

  const onSubmit = async (data: CreateBookingInput) => {
    setIsSubmitting(true);
    try {
      const res = await createBookingAction(data);
      if (!res.success) {
        toast.error(res.error || "Booking failed.");
      } else {
        toast.success(`Booking created! Proceeding to Payment Checkout...`);
        onClose();
        router.push(`/checkout?bookingId=${res.bookingId}`);
      }
    } catch {
      toast.error("An error occurred while creating your reservation.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 text-[#111111]">
      <div className="bg-white rounded-3xl border border-[#E5E7EB] shadow-2xl max-w-xl w-full p-6 sm:p-8 space-y-6 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full text-[#64748B] hover:bg-slate-100 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-[#C89B3C]" />
                <h2 className="text-xl font-bold text-[#111111]">Reserve Space</h2>
              </div>
              <p className="text-xs text-[#64748B] font-light">{venueTitle}</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="bookingDate" className="text-xs font-bold uppercase tracking-wider text-[#111111]">
                  Reservation Date
                </Label>
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
                  <Input
                    id="bookingDate"
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    className="pl-10 rounded-2xl h-11 text-xs border-[#E5E7EB] bg-[#FAFAFA]"
                    {...register("bookingDate")}
                  />
                </div>
                {errors.bookingDate && <p className="text-xs text-red-600 font-medium">{errors.bookingDate.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startTime" className="text-xs font-bold uppercase tracking-wider text-[#111111]">
                    Start Time
                  </Label>
                  <div className="relative">
                    <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
                    <Input
                      id="startTime"
                      type="time"
                      className="pl-10 rounded-2xl h-11 text-xs border-[#E5E7EB] bg-[#FAFAFA]"
                      {...register("startTime")}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="endTime" className="text-xs font-bold uppercase tracking-wider text-[#111111]">
                    End Time
                  </Label>
                  <div className="relative">
                    <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
                    <Input
                      id="endTime"
                      type="time"
                      className="pl-10 rounded-2xl h-11 text-xs border-[#E5E7EB] bg-[#FAFAFA]"
                      {...register("endTime")}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="guestCount" className="text-xs font-bold uppercase tracking-wider text-[#111111]">
                    Guest Count (Max {maxCapacity})
                  </Label>
                  <div className="relative">
                    <Users className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
                    <Input
                      id="guestCount"
                      type="number"
                      max={maxCapacity}
                      className="pl-10 rounded-2xl h-11 text-xs border-[#E5E7EB] bg-[#FAFAFA]"
                      {...register("guestCount")}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contactPhone" className="text-xs font-bold uppercase tracking-wider text-[#111111]">
                    Contact Phone
                  </Label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
                    <Input
                      id="contactPhone"
                      placeholder="+1 (555) 000-0000"
                      className="pl-10 rounded-2xl h-11 text-xs border-[#E5E7EB] bg-[#FAFAFA]"
                      {...register("contactPhone")}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="specialRequest" className="text-xs font-bold uppercase tracking-wider text-[#111111]">
                  Special Requests (Optional)
                </Label>
                <div className="relative">
                  <MessageSquare className="absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
                  <textarea
                    id="specialRequest"
                    rows={2}
                    placeholder="e.g. Need additional dugout chairs or sound equipment setup..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] text-xs focus:outline-none focus:ring-1 focus:ring-[#111111]"
                    {...register("specialRequest")}
                  />
                </div>
              </div>

              {/* Promo Code Coupon Input */}
              <div className="pt-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-[#111111]">
                  Promo Code / Discount Coupon
                </Label>
                <div className="flex gap-2 mt-1">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
                    <Input
                      placeholder="e.g. WELCOME10, SUMMER50"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      className="pl-10 rounded-2xl h-10 text-xs uppercase"
                    />
                  </div>
                  <Button
                    type="button"
                    onClick={handleApplyCoupon}
                    variant="outline"
                    className="rounded-2xl h-10 px-4 text-xs font-bold border-[#E5E7EB]"
                  >
                    Apply
                  </Button>
                </div>
                {appliedCoupon && (
                  <p className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 mt-1">
                    <Check className="h-3 w-3" /> Code <strong>{appliedCoupon.code}</strong> applied (-${appliedCoupon.discount})
                  </p>
                )}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAFAFA] border border-[#E5E7EB] space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#64748B]">${hourlyPrice} x {duration} hour(s)</span>
                <span className="font-bold text-[#111111]">${subtotal}</span>
              </div>
              {durationDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Duration Discount</span>
                  <span>-${durationDiscount}</span>
                </div>
              )}
              {appliedCoupon && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Coupon ({appliedCoupon.code})</span>
                  <span>-${appliedCoupon.discount}</span>
                </div>
              )}
              <div className="flex justify-between text-[#64748B]">
                <span>Taxes & Service Fee (5%)</span>
                <span className="font-bold text-[#111111]">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm font-extrabold pt-2 border-t border-[#E5E7EB] text-[#111111]">
                <span>Grand Total</span>
                <span>${grandTotal.toFixed(2)}</span>
              </div>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#111111] hover:bg-[#222222] text-white font-bold rounded-2xl h-12 text-sm shadow-md gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Processing Booking...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-[#C89B3C]" /> Confirm & Complete Reservation (${grandTotal.toFixed(2)})
                </>
              )}
            </Button>
          </form>
      </div>
    </div>
  );
}
