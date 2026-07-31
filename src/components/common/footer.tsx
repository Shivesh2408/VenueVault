import Link from "next/link";
import { Logo } from "./logo";
import { ArrowRight } from "lucide-react";
import { SITE_NAME } from "@/utils/constants";
import { Button } from "@/components/ui/button";

export function Footer() {
  return (
    <footer className="w-full border-t border-[#ECECEC] bg-[#FFFFFF] py-20 text-[#6B7280]">
      <div className="container mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-12">
          <div className="md:col-span-2 space-y-5">
            <Logo />
            <p className="text-xs sm:text-sm text-[#6B7280] font-light leading-relaxed max-w-sm">
              The premier spatial booking engine for sports turfs, wedding halls, executive suites, and event auditoriums.
            </p>
            <form action="#" className="pt-2 flex items-center gap-2">
              <input
                type="email"
                placeholder="Enter your email"
                className="h-10 px-4 text-xs rounded-full border border-[#ECECEC] bg-[#FAFAFA] text-[#111111] focus:outline-none focus:ring-1 focus:ring-[#111111] w-60"
              />
              <Button type="submit" size="sm" className="h-10 bg-[#111111] hover:bg-[#222222] text-white rounded-full text-xs px-4 transition-colors">
                Subscribe <ArrowRight className="h-3 w-3 ml-1" />
              </Button>
            </form>
          </div>

          <div>
            <h4 className="font-bold text-sm text-[#111111] mb-4 tracking-tight">Discover</h4>
            <ul className="space-y-3 text-xs font-medium">
              <li><Link href="/venues?category=SPORTS" className="hover:text-[#111111] transition-colors">Sports Turfs</Link></li>
              <li><Link href="/venues?category=COMMUNITY_HALL" className="hover:text-[#111111] transition-colors">Community Halls</Link></li>
              <li><Link href="/venues?category=MEETING_ROOM" className="hover:text-[#111111] transition-colors">Executive Suites</Link></li>
              <li><Link href="/venues?category=EVENT_SPACE" className="hover:text-[#111111] transition-colors">Event Auditoriums</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-sm text-[#111111] mb-4 tracking-tight">Platform</h4>
            <ul className="space-y-3 text-xs font-medium">
              <li><Link href="/dashboard" className="hover:text-[#111111] transition-colors">Customer Portal</Link></li>
              <li><Link href="/owner/dashboard" className="hover:text-[#111111] transition-colors">Host Console</Link></li>
              <li><Link href="/admin/dashboard" className="hover:text-[#111111] transition-colors">Admin Portal</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-sm text-[#111111] mb-4 tracking-tight">Architecture</h4>
            <ul className="space-y-3 text-xs text-[#6B7280] font-light">
              <li>OpenStreetMap + Leaflet</li>
              <li>PostgreSQL (Neon) + Prisma</li>
              <li>Auth.js Session Security</li>
              <li>Vercel Edge Network</li>
            </ul>
          </div>
        </div>

        <div className="mt-20 pt-8 border-t border-[#ECECEC] flex flex-col sm:flex-row items-center justify-between text-xs text-[#6B7280] gap-4">
          <p>© {new Date().getFullYear()} {SITE_NAME}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="#" className="hover:text-[#111111] transition-colors">Privacy Policy</Link>
            <Link href="#" className="hover:text-[#111111] transition-colors">Terms of Service</Link>
            <Link href="#" className="hover:text-[#111111] transition-colors">Security</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
