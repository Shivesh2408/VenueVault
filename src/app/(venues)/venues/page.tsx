import React, { Suspense } from "react";
import { Navbar } from "@/components/common/navbar";
import { Footer } from "@/components/common/footer";
import { VenuesCatalogClient } from "@/features/venue/components/venues-catalog-client";

export default function VenuesCatalogPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 py-10">
        <div className="container mx-auto max-w-7xl px-6 lg:px-10">
          <Suspense fallback={<div className="h-96 rounded-3xl bg-slate-100 animate-pulse" />}>
            <VenuesCatalogClient />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  );
}
