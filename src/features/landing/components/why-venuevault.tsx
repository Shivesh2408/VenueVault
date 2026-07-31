"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ShieldCheck, Zap, MapPin } from "lucide-react";

const APPLE_FEATURE_ROWS = [
  {
    title: "Instant Spatial Reservations",
    subtitle: "Real-Time Synchronization",
    description: "Reserve verified sports turfs, corporate conference suites, and grand auditoriums in seconds. Our direct availability engine guarantees instant confirmation without phone calls or queue waiting.",
    image: "/images/hero/hero-secondary-1.jpg",
    icon: Zap,
    imageLeft: true,
  },
  {
    title: "OpenStreetMap GIS Precision",
    subtitle: "Privacy-Preserving Search",
    description: "Location intelligence powered by OpenStreetMap and React Leaflet provides exact venue coordinates and instant direction routing without intrusive browser tracking or third-party cookies.",
    image: "/images/hero/hero-secondary-2.jpg",
    icon: MapPin,
    imageLeft: false,
  },
  {
    title: "Zero Commission Host Network",
    subtitle: "Direct Owner Payouts",
    description: "Venue owners retain 100% of their hourly rental revenue. Enjoy direct bank payouts, automated slot management, and zero commission deductions on every completed reservation.",
    image: "/images/hero/hero-secondary-3.jpg",
    icon: ShieldCheck,
    imageLeft: true,
  },
];

export function WhyVenueVault() {
  return (
    <section className="py-28 lg:py-36 bg-[#FFFFFF] border-b border-[#ECECEC]">
      <div className="container mx-auto max-w-7xl px-6 lg:px-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-[#C89B3C]">
            Product Architecture
          </span>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#111111]">
            Engineered Like an Instrument.
          </h2>
          <p className="text-base sm:text-lg text-[#6B7280] font-light max-w-2xl mx-auto leading-relaxed">
            Every feature is designed to elevate venue booking into an effortless, friction-free luxury experience.
          </p>
        </div>

        {/* Alternate Row Layout */}
        <div className="space-y-24 lg:space-y-32">
          {APPLE_FEATURE_ROWS.map((row) => {
            const Icon = row.icon;
            return (
              <div
                key={row.title}
                className={`grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center ${
                  row.imageLeft ? "" : "lg:grid-flow-col-dense"
                }`}
              >
                {/* Image Box */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7 }}
                  className={`relative h-[360px] sm:h-[420px] w-full rounded-3xl overflow-hidden border border-[#ECECEC] shadow-xl ${
                    row.imageLeft ? "" : "lg:col-start-2"
                  }`}
                >
                  <Image
                    src={row.image}
                    alt={row.title}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/30 via-transparent to-transparent" />
                </motion.div>

                {/* Text Content */}
                <motion.div
                  initial={{ opacity: 0, x: row.imageLeft ? 30 : -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7 }}
                  className={`space-y-5 ${row.imageLeft ? "" : "lg:col-start-1"}`}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FAFAFA] border border-[#ECECEC] text-[#111111]">
                    <Icon className="h-5 w-5" />
                  </div>

                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-[#C89B3C] block mb-1">
                      {row.subtitle}
                    </span>
                    <h3 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#111111]">
                      {row.title}
                    </h3>
                  </div>

                  <p className="text-base text-[#6B7280] font-light leading-relaxed max-w-lg">
                    {row.description}
                  </p>
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
