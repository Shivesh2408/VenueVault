import { NextRequest, NextResponse } from "next/server";
import { availabilityService } from "@/services/availability.service";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const venueId = searchParams.get("venueId");
    const date = searchParams.get("date");

    if (!venueId || !date) {
      return NextResponse.json(
        { success: false, error: "venueId and date query params are required" },
        { status: 400 }
      );
    }

    const data = await availabilityService.getVenueAvailability(venueId, date);
    return NextResponse.json({ success: true, ...data });
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
