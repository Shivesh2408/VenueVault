"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { venueService, GetVenuesParams } from "@/services/venue.service";
import { uploadImageToCloudinary } from "@/lib/cloudinary";
import { createVenueSchema, CreateVenueInput } from "../schemas/venue-schema";
import { VenueStatus } from "@prisma/client";

export async function uploadVenueImageAction(fileBase64: string) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      const errObj = { success: false, message: "Unauthorized. Please sign in." };
      console.log("Returned object:", errObj);
      return errObj;
    }

    const uploadRes = await uploadImageToCloudinary(fileBase64);
    console.log("Cloudinary response:", uploadRes);

    if (!uploadRes || !uploadRes.success || !("url" in uploadRes)) {
      const errObj = {
        success: false,
        message: ("message" in uploadRes && uploadRes.message) || "Image upload failed.",
      };
      console.log("Returned object:", errObj);
      return errObj;
    }

    const successObj = {
      success: true,
      url: uploadRes.url,
      publicId: uploadRes.publicId,
    };
    console.log("Returned object:", successObj);
    return successObj;
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : "Failed to upload image to Cloudinary.";
    const errObj = { success: false, message: errorMessage };
    console.log("Returned object:", errObj);
    return errObj;
  }
}

export async function createVenueAction(data: CreateVenueInput) {
  try {
    console.log("--------------------------------------------------");
    console.log("Incoming venue body:", data);

    const session = await auth();
    console.log("Session:", session);
    console.log("Owner ID:", session?.user?.id);

    if (!session || !session.user) {
      console.error("Authentication Error: User session missing.");
      return { success: false, error: "Unauthorized. Please sign in as a venue owner." };
    }

    // Auto-promote Customer to OWNER if creating a venue
    if (session.user.role === "CUSTOMER") {
      console.log(`Auto-promoting User ${session.user.id} role from CUSTOMER to OWNER...`);
      await db.user.update({
        where: { id: session.user.id },
        data: { role: "OWNER" },
      });
    }

    console.log("Validating payload with Zod createVenueSchema...");
    const validated = createVenueSchema.safeParse(data);
    if (!validated.success) {
      const fieldErrors = validated.error.flatten().fieldErrors;
      const formattedErrors = Object.entries(fieldErrors)
        .map(([field, errs]) => `${field}: ${errs?.join(", ")}`)
        .join("; ");
      console.error("Zod Validation Failed:", formattedErrors);
      return {
        success: false,
        error: `Validation Failed: ${formattedErrors}`,
        fieldErrors,
      };
    }

    console.log("Validated data:", validated.data);

    const newVenue = await venueService.createVenue(session.user.id, validated.data);
    console.log("Prisma created venue response:", newVenue);
    console.log("--------------------------------------------------");

    return {
      success: true,
      venueId: newVenue.id,
      title: newVenue.title,
    };
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    const stackTrace = error instanceof Error ? error.stack : undefined;
    console.error("CREATE VENUE ACTION EXCEPTION:", error);
    console.error("Error Message:", errorMessage);
    console.error("Stack Trace:", stackTrace);
    console.error("--------------------------------------------------");

    return {
      success: false,
      error: `Database/Server Error: ${errorMessage}`,
      stack: process.env.NODE_ENV === "development" ? stackTrace : undefined,
    };
  }
}

export async function updateVenueAction(venueId: string, data: Partial<CreateVenueInput>) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, error: "Unauthorized." };
    }

    const updated = await venueService.updateVenue(venueId, session.user.id, data);
    return { success: true, venueId: updated.id, title: updated.title };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to update venue.";
    return { success: false, error: errorMsg };
  }
}

export async function updateVenueStatusAction(venueId: string, status: VenueStatus) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, error: "Unauthorized." };
    }

    await venueService.updateVenueStatus(venueId, status);
    return { success: true, venueId, status };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to update status.";
    return { success: false, error: errorMsg };
  }
}

export async function deleteVenueAction(venueId: string) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, error: "Unauthorized." };
    }

    await venueService.deleteVenue(venueId, session.user.id);
    return { success: true, venueId };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to delete venue.";
    return { success: false, error: errorMsg };
  }
}

export async function getOwnerVenuesAction() {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, error: "Unauthorized.", venues: [] };
    }

    const venues = await venueService.getOwnerVenues(session.user.id);
    return { success: true, venues };
  } catch (err: unknown) {
    console.error("Get Owner Venues Error:", err);
    return { success: false, error: "Failed to fetch venues.", venues: [] };
  }
}

export async function getVenuesAction(params: GetVenuesParams) {
  try {
    const result = await venueService.getVenues(params);
    return { success: true, ...result };
  } catch (err: unknown) {
    console.error("Get Venues Action Error:", err);
    return {
      success: false,
      venues: [],
      total: 0,
      page: 1,
      totalPages: 1,
    };
  }
}

export async function getVenueFormOptionsAction() {
  try {
    const options = await venueService.getAvailableCategoriesAndAmenities();
    return { success: true, options };
  } catch (err: unknown) {
    console.error("Get Venue Form Options Error:", err);
    return {
      success: false,
      options: {
        categories: [
          { id: "cat-sports", name: "Sports & Turfs" },
          { id: "cat-halls", name: "Community Halls" },
          { id: "cat-meeting", name: "Meeting Suites" },
          { id: "cat-events", name: "Event Auditoriums" },
        ],
        amenities: [
          { id: "am-wifi", name: "High-Speed Wi-Fi", icon: "Wifi" },
          { id: "am-parking", name: "Free Parking", icon: "Car" },
          { id: "am-ac", name: "Air Conditioning", icon: "Wind" },
          { id: "am-lights", name: "LED Floodlights", icon: "Sun" },
        ],
      },
    };
  }
}
