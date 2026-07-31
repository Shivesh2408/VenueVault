import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { userDashboardService } from "@/services/user-dashboard.service";
import { CustomerPaymentsClient } from "@/features/dashboard/components/customer-payments-client";

export default async function CustomerPaymentsPage() {
  const session = await auth();

  if (!session || !session.user) {
    redirect("/login?callbackUrl=/dashboard/payments");
  }

  const payments = await userDashboardService.getUserPayments(session.user.id);

  return <CustomerPaymentsClient payments={payments} />;
}
