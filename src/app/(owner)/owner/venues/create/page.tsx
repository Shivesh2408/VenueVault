import { OwnerSidebar } from "@/components/layout/owner-sidebar";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { CreateVenueForm } from "@/features/venue/components/create-venue-form";

export default function CreateVenuePage() {
  return (
    <div className="flex min-h-screen">
      <OwnerSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardHeader title="Create New Venue Listing" />
        <main className="flex-1 p-6 md:p-8 space-y-8 bg-muted/10">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Add Venue Details</h2>
            <p className="text-sm text-muted-foreground">
              Fill in all information, operating schedule, pricing, and rules to submit your venue for publishing.
            </p>
          </div>

          <CreateVenueForm />
        </main>
      </div>
    </div>
  );
}
