"use server";

import { auth } from "@/lib/auth";
import { availabilityService } from "@/services/availability.service";
import { DayOfWeek } from "@prisma/client";

export async function getVenueAvailabilityAction(venueId: string, dateStr: string) {
  try {
    const data = await availabilityService.getVenueAvailability(venueId, dateStr);
    return { success: true, ...data };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to fetch availability.";
    return { success: false, error: errorMsg };
  }
}

export async function blockVenueSlotAction(
  venueId: string,
  dateStr: string,
  startTime: string,
  endTime: string,
  reason = "MAINTENANCE"
) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, error: "Unauthorized." };
    }

    const blocked = await availabilityService.blockVenueSlot(
      venueId,
      session.user.id,
      dateStr,
      startTime,
      endTime,
      reason
    );
    return { success: true, bookingId: blocked.id };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to block slot.";
    return { success: false, error: errorMsg };
  }
}

export async function updateOperatingHoursAction(
  venueId: string,
  hours: Array<{ dayOfWeek: DayOfWeek; openTime: string; closeTime: string; isClosed: boolean }>
) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, error: "Unauthorized." };
    }

    await availabilityService.updateOperatingHours(venueId, session.user.id, hours);
    return { success: true };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to update operating hours.";
    return { success: false, error: errorMsg };
  }
}
