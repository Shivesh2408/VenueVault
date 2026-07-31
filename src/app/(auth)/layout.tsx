import Link from "next/link";
import { Building2 } from "lucide-react";
import { SITE_NAME } from "@/utils/constants";
import { ThemeToggle } from "@/components/common/theme-toggle";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen w-full flex flex-col justify-between bg-muted/20">
      <header className="flex h-16 items-center justify-between px-6 border-b bg-background/80 backdrop-blur">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white font-bold">
            <Building2 className="h-5 w-5" />
          </div>
          <span className="font-bold text-lg">{SITE_NAME}</span>
        </Link>
        <ThemeToggle />
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">{children}</div>
      </main>

      <footer className="py-4 text-center text-xs text-muted-foreground border-t">
        © {new Date().getFullYear()} {SITE_NAME}. Authentication Scaffold (Auth.js Ready).
      </footer>
    </div>
  );
}
