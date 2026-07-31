"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const CATEGORIES = [
  {
    id: "sports",
    title: "Sports & Turfs",
    count: "120+ Spaces",
    image: "/images/categories/category-sports.jpg",
    subtitle: "FIFA-standard turfs & courts",
  },
  {
    id: "community",
    title: "Community Halls",
    count: "85+ Halls",
    image: "/images/categories/category-community.jpg",
    subtitle: "Weddings & grand gatherings",
  },
  {
    id: "meeting",
    title: "Meeting Suites",
    count: "240+ Rooms",
    image: "/images/categories/category-meeting.jpg",
    subtitle: "Executive conference pods",
  },
  {
    id: "events",
    title: "Event Auditoriums",
    count: "95+ Spaces",
    image: "/images/categories/category-events.jpg",
    subtitle: "Rooftops & party auditoriums",
  },
];

export function CategoryShowcase() {
  return (
    <section className="py-24 lg:py-36 bg-[#FFFFFF] border-b border-[#ECECEC]">
      <div className="container mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#C89B3C]">
              Collections
            </span>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#111111] mt-2">
              Explore by Category
            </h2>
          </div>
          <p className="text-sm text-[#6B7280] max-w-md font-light leading-relaxed">
            Curated spaces designed for athletic performance, executive collaboration, and unforgettable events.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {CATEGORIES.map((cat, index) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              <Link href="/venues">
                <div className="group relative h-96 w-full rounded-3xl overflow-hidden border border-[#ECECEC] shadow-sm hover:-translate-y-1 hover:shadow-2xl transition-all duration-500 cursor-pointer">
                  {/* Category Image */}
                  <Image
                    src={cat.image}
                    alt={cat.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />

                  {/* Dark Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/90 via-[#111111]/30 to-transparent" />

                  {/* Top Count Badge */}
                  <div className="absolute top-5 right-5 z-10">
                    <span className="text-[11px] font-semibold text-white bg-[#111111]/70 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20">
                      {cat.count}
                    </span>
                  </div>

                  {/* Bottom Content */}
                  <div className="absolute bottom-6 left-6 right-6 z-10 text-white flex items-end justify-between">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-300 block mb-1">
                        {cat.subtitle}
                      </span>
                      <h3 className="text-xl font-bold text-white group-hover:text-[#C89B3C] transition-colors">
                        {cat.title}
                      </h3>
                    </div>
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 backdrop-blur-md text-white group-hover:bg-[#111111] group-hover:scale-110 transition-all">
                      <ArrowUpRight className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
