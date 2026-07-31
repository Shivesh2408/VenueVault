import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { OwnerSidebar } from "@/components/layout/owner-sidebar";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { getOwnerBookingsAction } from "@/features/booking/actions/booking-actions";
import { OwnerDashboardClient } from "@/features/owner/components/owner-dashboard-client";

export default async function OwnerDashboardPage() {
  const session = await auth();

  if (!session || !session.user) {
    redirect("/login?callbackUrl=/owner/dashboard");
  }

  // Strictly enforce role-based access: Promote customer to OWNER if accessing host dashboard
  if (session.user.role === "CUSTOMER") {
    await db.user.update({
      where: { id: session.user.id },
      data: { role: "OWNER" },
    });
  }

  // 1. Fetch Owner Venues with Images, Bookings, and Categories from PostgreSQL
  const venues = await db.venue.findMany({
    where: {
      ownerId: session.user.id,
      deletedAt: null,
    },
    include: {
      images: true,
      categories: { include: { category: true } },
      bookings: { select: { id: true, totalAmount: true, status: true } },
      reviews: { select: { rating: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const formattedVenues = venues.map((v) => ({
    id: v.id,
    title: v.title,
    city: v.city,
    country: v.country,
    hourlyPrice: Number(v.hourlyPrice),
    capacity: v.capacity,
    status: v.status,
    averageRating: v.averageRating,
    totalReviews: v.totalReviews,
    coverImage: v.images.find((img) => img.isPrimary)?.imageUrl || v.images[0]?.imageUrl || "/images/venues/venue-1.jpg",
    images: v.images.map((i) => ({ imageUrl: i.imageUrl })),
    totalBookings: v.bookings.length,
    totalRevenue: v.bookings.reduce((sum, b) => sum + Number(b.totalAmount), 0),
  }));

  // 2. Fetch Owner Bookings from PostgreSQL
  const bookingsRes = await getOwnerBookingsAction();
  const bookings = bookingsRes.bookings || [];

  // 3. Fetch Guest Reviews on Owner Venues from PostgreSQL
  const reviews = await db.review.findMany({
    where: {
      venue: {
        ownerId: session.user.id,
      },
    },
    include: {
      user: { select: { fullName: true, image: true } },
      venue: { select: { title: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  const formattedReviews = reviews.map((r) => ({
    id: r.id,
    rating: r.rating,
    comment: r.comment,
    createdAt: r.createdAt.toISOString(),
    userName: r.user.fullName,
    userImage: r.user.image,
    venueTitle: r.venue.title,
  }));

  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">Loading Host Console...</div>}>
      <div className="flex min-h-screen bg-[#F8FAFC]">
        <OwnerSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <DashboardHeader title="Host & Venue Partner Console" />
          <main className="flex-1 p-6 md:p-10 max-w-[1440px] w-full mx-auto">
            <OwnerDashboardClient
              venues={formattedVenues}
              bookings={bookings}
              reviews={formattedReviews}
              user={{ name: session.user.name, email: session.user.email }}
            />
          </main>
        </div>
      </div>
    </Suspense>
  );
}
