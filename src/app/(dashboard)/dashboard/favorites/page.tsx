import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { userDashboardService } from "@/services/user-dashboard.service";
import { CustomerFavoritesClient } from "@/features/dashboard/components/customer-favorites-client";

export default async function CustomerFavoritesPage() {
  const session = await auth();

  if (!session || !session.user) {
    redirect("/login?callbackUrl=/dashboard/favorites");
  }

  const favorites = await userDashboardService.getUserFavorites(session.user.id);

  return <CustomerFavoritesClient favorites={favorites} />;
}
