import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { userDashboardService } from "@/services/user-dashboard.service";
import { CustomerNotificationsClient } from "@/features/dashboard/components/customer-notifications-client";

export default async function CustomerNotificationsPage() {
  const session = await auth();

  if (!session || !session.user) {
    redirect("/login?callbackUrl=/dashboard/notifications");
  }

  const notifications = await userDashboardService.getUserNotifications(session.user.id);

  return <CustomerNotificationsClient notifications={notifications} />;
}
