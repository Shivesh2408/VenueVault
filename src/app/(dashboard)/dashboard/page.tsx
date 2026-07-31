import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { userDashboardService } from "@/services/user-dashboard.service";
import { UserDashboardClient } from "@/features/dashboard/components/user-dashboard-client";

export default async function DashboardPage() {
  const session = await auth();

  if (!session || !session.user) {
    redirect("/login?callbackUrl=/dashboard");
  }

  // Strict Role-Based Routing
  if (session.user.role === "ADMIN") {
    redirect("/admin/dashboard");
  }

  if (session.user.role === "OWNER") {
    redirect("/owner/dashboard");
  }

  // Fetch 100% Real PostgreSQL Data for Logged-In User
  const [stats, bookings, favorites, payments] = await Promise.all([
    userDashboardService.getUserDashboardStats(session.user.id),
    userDashboardService.getUserBookings(session.user.id),
    userDashboardService.getUserFavorites(session.user.id),
    userDashboardService.getUserPayments(session.user.id),
  ]);

  const upcomingBookings = bookings.filter(
    (b) => b.status === "CONFIRMED" || b.status === "PENDING"
  );

  return (
    <UserDashboardClient
      user={{
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        role: session.user.role,
      }}
      stats={stats}
      upcomingBookings={upcomingBookings}
      favorites={favorites}
      recentPayments={payments.slice(0, 5)}
    />
  );
}
