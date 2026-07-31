import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { userDashboardService } from "@/services/user-dashboard.service";
import { CustomerProfileClient } from "@/features/dashboard/components/customer-profile-client";

export default async function CustomerProfilePage() {
  const session = await auth();

  if (!session || !session.user) {
    redirect("/login?callbackUrl=/dashboard/profile");
  }

  const profile = await userDashboardService.getUserProfile(session.user.id);

  if (!profile) {
    redirect("/login");
  }

  return (
    <CustomerProfileClient
      profile={{
        id: profile.id,
        fullName: profile.fullName,
        email: profile.email,
        phone: profile.phone || "",
        image: profile.image || "",
        role: profile.role,
        createdAt: profile.createdAt.toISOString(),
      }}
    />
  );
}
