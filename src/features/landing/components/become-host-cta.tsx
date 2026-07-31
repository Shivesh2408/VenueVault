"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Building2, ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function BecomeHostCTA() {
  return (
    <section className="py-24 lg:py-36 bg-[#FAFAFA] border-b border-[#ECECEC]">
      <div className="container mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left Text Column */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="space-y-8"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#ECECEC] bg-white px-5 py-2 text-xs font-semibold text-[#111111] shadow-sm">
              <Building2 className="h-4 w-4 text-[#C89B3C]" /> Host Dashboard Portal
            </div>

            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#111111] leading-[1.08]">
              Turn Your Space into a Thriving Business.
            </h2>

            <p className="text-[#6B7280] text-base sm:text-lg font-light leading-relaxed max-w-lg">
              List your sports turf, wedding hall, or executive conference suite on VenueVault. Set custom hourly rates, manage your availability calendar, and receive direct automated payouts.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-3.5 text-sm font-medium text-[#111111]">
                <CheckCircle2 className="h-5 w-5 text-[#C89B3C] shrink-0" /> Keep 100% of revenue with 0% platform commission
              </div>
              <div className="flex items-center gap-3.5 text-sm font-medium text-[#111111]">
                <CheckCircle2 className="h-5 w-5 text-[#C89B3C] shrink-0" /> Automated slot blocking & instant notifications
              </div>
              <div className="flex items-center gap-3.5 text-sm font-medium text-[#111111]">
                <CheckCircle2 className="h-5 w-5 text-[#C89B3C] shrink-0" /> Real-time revenue analytics & host dashboard
              </div>
            </div>

            <div className="pt-4 flex flex-wrap gap-4">
              <Link href="/owner/dashboard">
                <Button size="lg" className="bg-[#111111] hover:bg-[#222222] text-white font-medium rounded-full px-8 py-3.5 text-sm gap-2 shadow-lg transition-colors">
                  List Your Venue Now <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/register">
                <Button size="lg" variant="outline" className="bg-white border-[#ECECEC] text-[#111111] hover:bg-slate-100 font-medium rounded-full px-8 py-3.5 text-sm transition-colors">
                  Create Host Account
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Right Host Photography */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative h-[480px] sm:h-[540px] w-full rounded-3xl overflow-hidden border border-[#ECECEC] bg-white p-3 shadow-2xl"
          >
            <div className="relative h-full w-full rounded-2xl overflow-hidden">
              <Image
                src="/images/cta/host-cta.jpg"
                alt="Confident Venue Owner Host"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/85 via-transparent to-transparent" />
              <div className="absolute bottom-8 left-8 right-8 z-10 text-white flex items-end justify-between">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-[#C89B3C] block mb-1">
                    Verified Venue Partner
                  </span>
                  <h4 className="text-2xl font-bold text-white">The Grand Monarch Management</h4>
                  <p className="text-xs text-slate-300 font-light mt-0.5">Partner since 2024</p>
                </div>
                <div className="bg-[#111111]/80 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/20 text-right">
                  <span className="text-[10px] text-slate-300 block uppercase font-medium tracking-wider">Avg Income</span>
                  <span className="text-base font-extrabold text-[#C89B3C]">$3,600 / mo</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
