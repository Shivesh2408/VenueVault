import { Building2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-background gap-4">
      <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-xl shadow-brand-500/30 animate-pulse">
        <Building2 className="h-8 w-8 animate-bounce" />
      </div>
      <p className="text-sm font-medium text-muted-foreground tracking-wide">
        Loading VenueVault...
      </p>
    </div>
  );
}
