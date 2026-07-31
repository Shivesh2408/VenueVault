import React from "react";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/common/navbar";
import { Footer } from "@/components/common/footer";
import { venueService } from "@/services/venue.service";
import { VenueDetailsClient } from "@/features/venue/components/venue-details-client";

export default async function VenueDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const venue = await venueService.getVenueById(id);

  if (!venue) {
    notFound();
  }

  // Fetch similar venues in the same city or category
  const similarResult = await venueService.getVenues({
    category: venue.categories[0]?.category?.name,
    limit: 4,
  });

  const similarVenues = similarResult.venues.filter((v) => v.id !== venue.id).slice(0, 3);

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 py-10">
        <div className="container mx-auto max-w-7xl px-6 lg:px-10">
          <VenueDetailsClient venue={venue as unknown as React.ComponentProps<typeof VenueDetailsClient>["venue"]} similarVenues={similarVenues} />
        </div>
      </main>
      <Footer />
    </div>
  );
}
