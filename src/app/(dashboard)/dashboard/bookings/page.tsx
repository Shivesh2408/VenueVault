import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { userDashboardService } from "@/services/user-dashboard.service";
import { CustomerBookingsClient } from "@/features/dashboard/components/customer-bookings-client";

export default async function CustomerBookingsPage() {
  const session = await auth();

  if (!session || !session.user) {
    redirect("/login?callbackUrl=/dashboard/bookings");
  }

  const bookings = await userDashboardService.getUserBookings(session.user.id);

  return <CustomerBookingsClient bookings={bookings} />;
}
