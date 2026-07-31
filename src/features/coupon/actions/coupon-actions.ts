"use server";

import { couponService } from "@/services/coupon.service";

export async function validateCouponAction(code: string, subtotal: number) {
  try {
    const result = couponService.validateCoupon(code, subtotal);
    return { success: result.valid, ...result };
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : "Failed to validate coupon.";
    return { success: false, valid: false, error: errorMessage };
  }
}

export async function getAvailableCouponsAction() {
  try {
    const coupons = couponService.getAvailableCoupons();
    return { success: true, coupons };
  } catch (err: unknown) {
    console.error("Get Coupons Error:", err);
    return { success: false, coupons: [] };
  }
}
