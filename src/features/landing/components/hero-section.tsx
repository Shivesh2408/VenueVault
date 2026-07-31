"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, MapPin, Calendar, Users, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <section className="relative min-h-[calc(100vh-4.5rem)] flex flex-col justify-between overflow-hidden bg-[#111111] py-12 lg:py-20">
      {/* Asynchronous Background Image with Smooth Fade-in */}
      <Image
        src="/images/hero/hero-main.jpg"
        alt="Grand Luxury Banquet Venue"
        fill
        priority
        quality={75}
        sizes="100vw"
        onLoad={() => setImageLoaded(true)}
        className={`object-cover object-center brightness-90 transition-opacity duration-700 ${
          imageLoaded ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Soft Darkening Overlay for Text Legibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/95 via-[#111111]/60 to-[#111111]/40" />

      {/* Main Hero Content - Instant Paint */}
      <div className="container relative z-10 mx-auto max-w-7xl px-6 lg:px-10 text-center flex flex-col items-center my-auto">
        {/* Luxury Pill Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 backdrop-blur-md px-5 py-2 text-xs font-semibold uppercase tracking-widest text-white mb-6 shadow-sm">
          <Sparkles className="h-3.5 w-3.5 text-[#D4A93A]" />
          <span>Curated Luxury Spaces</span>
        </div>

        {/* Headline - Instant Visibility */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-extrabold tracking-tight text-white max-w-5xl leading-[1.05]">
          Find the Perfect Venue <br className="hidden sm:block" />
          for Every <span className="text-[#D4A93A]">Celebration.</span>
        </h1>

        {/* Subtitle - Instant Visibility */}
        <p className="mt-6 text-base sm:text-xl text-slate-200 max-w-2xl font-light leading-relaxed">
          Discover handpicked sports arenas, grand wedding halls, corporate suites, and rooftop lounges with instant reservations.
        </p>

        {/* Floating Search Panel - Instant Visibility */}
        <div className="mt-10 w-full max-w-4xl rounded-3xl border border-white/30 bg-white/95 backdrop-blur-2xl p-4 shadow-2xl shadow-black/40 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-left">
          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl border border-[#ECECEC] bg-[#FAFAFA]">
            <MapPin className="h-4 w-4 text-[#111111] shrink-0" />
            <div className="flex flex-col w-full">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">Location</span>
              <input
                type="text"
                placeholder="Where to?"
                className="bg-transparent text-xs font-semibold text-[#111111] focus:outline-none placeholder:text-[#6B7280] w-full"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl border border-[#ECECEC] bg-[#FAFAFA]">
            <Calendar className="h-4 w-4 text-[#111111] shrink-0" />
            <div className="flex flex-col w-full">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">Date</span>
              <input
                type="date"
                className="bg-transparent text-xs font-semibold text-[#111111] focus:outline-none cursor-pointer w-full"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl border border-[#ECECEC] bg-[#FAFAFA]">
            <Users className="h-4 w-4 text-[#111111] shrink-0" />
            <div className="flex flex-col w-full">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">Category</span>
              <select className="bg-transparent text-xs font-semibold text-[#111111] focus:outline-none cursor-pointer w-full">
                <option value="all">All Categories</option>
                <option value="SPORTS">Sports Turf</option>
                <option value="COMMUNITY_HALL">Community Hall</option>
                <option value="MEETING_ROOM">Meeting Suite</option>
                <option value="EVENT_SPACE">Event Space</option>
              </select>
            </div>
          </div>

          <Link href="/venues" className="w-full">
            <Button className="w-full h-full min-h-[48px] bg-[#111111] hover:bg-black text-white font-bold rounded-2xl gap-2 text-sm shadow-md transition-colors">
              <Search className="h-4 w-4 text-[#D4A93A]" /> Search
            </Button>
          </Link>
        </div>
      </div>

      {/* Bottom Metrics Bar - Instant Visibility */}
      <div className="container relative z-10 mx-auto max-w-5xl px-6 lg:px-10 mt-8">
        <div className="grid grid-cols-3 gap-6 py-6 border-t border-white/20 text-center text-white">
          <div>
            <div className="text-2xl sm:text-4xl font-extrabold tracking-tight">1,000+</div>
            <div className="text-xs text-slate-300 font-medium uppercase tracking-wider mt-1">Verified Venues</div>
          </div>
          <div>
            <div className="text-2xl sm:text-4xl font-extrabold tracking-tight">50+</div>
            <div className="text-xs text-slate-300 font-medium uppercase tracking-wider mt-1">Major Cities</div>
          </div>
          <div>
            <div className="text-2xl sm:text-4xl font-extrabold tracking-tight">25K+</div>
            <div className="text-xs text-slate-300 font-medium uppercase tracking-wider mt-1">Completed Bookings</div>
          </div>
        </div>
      </div>
    </section>
  );
}
