import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { CustomerSettingsClient } from "@/features/dashboard/components/customer-settings-client";

export default async function CustomerSettingsPage() {
  const session = await auth();

  if (!session || !session.user) {
    redirect("/login?callbackUrl=/dashboard/settings");
  }

  return <CustomerSettingsClient email={session.user.email || ""} />;
}
