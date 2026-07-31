export interface CouponValidationResult {
  valid: boolean;
  code?: string;
  discountType?: "PERCENTAGE" | "FLAT";
  discountValue?: number;
  calculatedDiscount?: number;
  error?: string;
}

const DEMO_COUPONS = [
  {
    code: "WELCOME10",
    discountType: "PERCENTAGE" as const,
    discountValue: 10,
    minBookingAmount: 50,
    maxDiscount: 100,
    description: "10% OFF for First Time Bookers",
  },
  {
    code: "SUMMER50",
    discountType: "FLAT" as const,
    discountValue: 50,
    minBookingAmount: 200,
    maxDiscount: 50,
    description: "Flat $50 OFF on Bookings over $200",
  },
  {
    code: "LUXURY20",
    discountType: "PERCENTAGE" as const,
    discountValue: 20,
    minBookingAmount: 300,
    maxDiscount: 200,
    description: "20% OFF Special Event Spaces",
  },
];

export const couponService = {
  validateCoupon(code: string, subtotal: number): CouponValidationResult {
    const cleanCode = code.trim().toUpperCase();
    const coupon = DEMO_COUPONS.find((c) => c.code === cleanCode);

    if (!coupon) {
      return { valid: false, error: "Invalid promo coupon code." };
    }

    if (subtotal < coupon.minBookingAmount) {
      return {
        valid: false,
        error: `Minimum booking total of $${coupon.minBookingAmount} required to use code ${cleanCode}.`,
      };
    }

    let calculatedDiscount = 0;
    if (coupon.discountType === "PERCENTAGE") {
      calculatedDiscount = (subtotal * coupon.discountValue) / 100;
      if (coupon.maxDiscount && calculatedDiscount > coupon.maxDiscount) {
        calculatedDiscount = coupon.maxDiscount;
      }
    } else {
      calculatedDiscount = coupon.discountValue;
    }

    calculatedDiscount = Math.min(calculatedDiscount, subtotal);

    return {
      valid: true,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      calculatedDiscount: Math.round(calculatedDiscount * 100) / 100,
    };
  },

  getAvailableCoupons() {
    return DEMO_COUPONS;
  },
};
