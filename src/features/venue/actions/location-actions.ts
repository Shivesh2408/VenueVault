"use server";

import { locationService, LocationIQResult } from "@/services/location.service";

export async function searchLocationAction(query: string): Promise<{ success: boolean; results: LocationIQResult[] }> {
  try {
    const results = await locationService.autocomplete(query);
    return { success: true, results };
  } catch (err: unknown) {
    console.error("Search Location Error:", err);
    return { success: false, results: [] };
  }
}
