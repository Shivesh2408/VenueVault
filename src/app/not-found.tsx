import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Building2, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-background px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted text-muted-foreground mb-4">
        <Building2 className="h-8 w-8" />
      </div>
      <h1 className="text-4xl font-extrabold tracking-tight mb-2">404 - Page Not Found</h1>
      <p className="text-muted-foreground max-w-md mb-6">
        The venue or page you are looking for does not exist or has been moved.
      </p>
      <Link href="/">
        <Button variant="brand" className="gap-2">
          <Home className="h-4 w-4" />
          Back to Homepage
        </Button>
      </Link>
    </div>
  );
}
