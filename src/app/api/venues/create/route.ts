import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { createVenueSchema } from "@/features/venue/schemas/venue-schema";
import { venueService } from "@/services/venue.service";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    console.log("--------------------------------------------------");
    console.log("Incoming venue body:", body);

    const session = await auth();
    console.log("Session:", session);
    console.log("Owner ID:", session?.user?.id);

    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Please log in as a venue owner." },
        { status: 401 }
      );
    }

    // Auto-promote Customer to OWNER role in PostgreSQL if creating a venue
    if (session.user.role === "CUSTOMER") {
      console.log(`Auto-promoting User ${session.user.id} role from CUSTOMER to OWNER...`);
      await db.user.update({
        where: { id: session.user.id },
        data: { role: "OWNER" },
      });
    }

    const validated = createVenueSchema.safeParse(body);
    if (!validated.success) {
      const fieldErrors = validated.error.flatten().fieldErrors;
      const formattedErrors = Object.entries(fieldErrors)
        .map(([k, v]) => `${k}: ${v?.join(", ")}`)
        .join("; ");
      console.error("Zod Validation Failed:", formattedErrors);
      return NextResponse.json(
        {
          success: false,
          error: `Validation Failed: ${formattedErrors}`,
          fieldErrors,
        },
        { status: 400 }
      );
    }

    console.log("Validated data:", validated.data);

    const newVenue = await venueService.createVenue(session.user.id, validated.data);
    console.log("Prisma created venue:", newVenue);
    console.log("--------------------------------------------------");

    return NextResponse.json({
      success: true,
      venueId: newVenue.id,
      title: newVenue.title,
    });
  } catch (error: unknown) {
    console.error("CREATE VENUE API ERROR:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    const stackTrace = error instanceof Error ? error.stack : undefined;

    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
        stack: process.env.NODE_ENV === "development" ? stackTrace : undefined,
      },
      { status: 500 }
    );
  }
}
