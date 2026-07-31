import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { AdminDashboardClient } from "@/features/admin/components/admin-dashboard-client";

export default async function AdminDashboardPage() {
  const session = await auth();

  if (!session || !session.user) {
    redirect("/login?callbackUrl=/admin/dashboard");
  }

  // Ensure Admin Role
  if (session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  // Query platform users, venues, and bookings from database
  const [users, venues, bookings] = await Promise.all([
    db.user.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    db.venue.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        title: true,
        city: true,
        country: true,
        hourlyPrice: true,
        status: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    db.booking.findMany({
      select: {
        id: true,
        bookingNumber: true,
        totalAmount: true,
        status: true,
        paymentStatus: true,
        createdAt: true,
        venue: { select: { title: true } },
        user: { select: { fullName: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const formattedVenues = venues.map((v) => ({
    ...v,
    hourlyPrice: Number(v.hourlyPrice),
  }));

  const formattedBookings = bookings.map((b) => ({
    id: b.id,
    bookingNumber: b.bookingNumber,
    venueTitle: b.venue.title,
    customerName: b.user.fullName,
    customerEmail: b.user.email,
    totalAmount: Number(b.totalAmount),
    status: b.status,
    paymentStatus: b.paymentStatus,
    createdAt: b.createdAt.toISOString(),
  }));

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardHeader title="System Administration Control Panel" />
        <main className="flex-1 p-6 md:p-10 max-w-[1440px] w-full mx-auto">
          <AdminDashboardClient
            users={users}
            venues={formattedVenues}
            bookings={formattedBookings}
          />
        </main>
      </div>
    </div>
  );
}
