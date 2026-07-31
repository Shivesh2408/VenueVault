"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Star, MapPin, Users, Heart, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const MOCK_VENUES = [
  {
    id: "v1",
    title: "Apex Arena Football Turf",
    category: "SPORTS",
    city: "New York",
    pricePerHour: 80,
    capacity: 20,
    rating: 4.9,
    reviews: 42,
    address: "742 Evergreen Terrace",
    image: "/images/venues/venue-1.jpg",
  },
  {
    id: "v2",
    title: "Grand Horizon Community Hall",
    category: "COMMUNITY HALL",
    city: "San Francisco",
    pricePerHour: 250,
    capacity: 200,
    rating: 4.8,
    reviews: 28,
    address: "100 Market Street",
    image: "/images/venues/venue-2.jpg",
  },
  {
    id: "v3",
    title: "Innovate Executive Suite",
    category: "MEETING POD",
    city: "Austin",
    pricePerHour: 60,
    capacity: 12,
    rating: 4.9,
    reviews: 54,
    address: "500 Congress Ave",
    image: "/images/venues/venue-3.jpg",
  },
  {
    id: "v4",
    title: "Skyline Terrace Rooftop Lounge",
    category: "EVENT SPACE",
    city: "Chicago",
    pricePerHour: 180,
    capacity: 80,
    rating: 4.95,
    reviews: 67,
    address: "350 N Orleans St",
    image: "/images/venues/venue-4.jpg",
  },
  {
    id: "v5",
    title: "The Monarch Luxury Banquet",
    category: "BANQUET HALL",
    city: "Los Angeles",
    pricePerHour: 320,
    capacity: 350,
    rating: 4.88,
    reviews: 89,
    address: "90210 Wilshire Blvd",
    image: "/images/venues/venue-5.jpg",
  },
  {
    id: "v6",
    title: "Botanical Garden Pavilion",
    category: "OUTDOOR",
    city: "Miami",
    pricePerHour: 210,
    capacity: 150,
    rating: 4.92,
    reviews: 35,
    address: "1111 Lincoln Rd",
    image: "/images/venues/venue-6.jpg",
  },
];

export function FeaturedVenues() {
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section className="py-24 lg:py-36 bg-[#FAFAFA] border-b border-[#ECECEC]">
      <div className="container mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#C89B3C]">
              Featured Selection
            </span>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#111111] mt-2">
              Exceptional Spaces
            </h2>
          </div>
          <Link href="/venues">
            <Button variant="outline" className="gap-2 text-xs font-semibold border-[#ECECEC] rounded-full bg-white hover:bg-[#111111] hover:text-white text-[#111111] transition-all px-6">
              Explore All Venues <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {MOCK_VENUES.map((venue, index) => (
            <motion.div
              key={venue.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.08 }}
            >
              <Card className="overflow-hidden border border-[#ECECEC] bg-white rounded-3xl group hover:-translate-y-1 hover:shadow-2xl transition-all duration-500">
                {/* Large Aspect Ratio Photo */}
                <div className="h-64 w-full relative overflow-hidden">
                  <Image
                    src={venue.image}
                    alt={venue.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/60 via-transparent to-transparent z-10" />

                  {/* Wishlist Heart Button */}
                  <button
                    onClick={(e) => toggleFavorite(venue.id, e)}
                    className="absolute top-4 right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 backdrop-blur-md text-[#111111] hover:scale-110 transition-transform shadow-md"
                    title="Add to Wishlist"
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        favorites[venue.id] ? "fill-red-500 text-red-500" : "text-[#111111]"
                      }`}
                    />
                  </button>

                  {/* Category Badge */}
                  <div className="absolute top-4 left-4 z-20">
                    <Badge className="bg-white/90 text-[#111111] backdrop-blur-md text-[10px] font-bold tracking-wider uppercase border-0 px-3 py-1">
                      {venue.category}
                    </Badge>
                  </div>

                  {/* Rating Badge with Gold Star */}
                  <div className="absolute bottom-4 left-4 z-20 flex items-center gap-1.5 text-white text-xs font-bold bg-[#111111]/80 backdrop-blur-md px-3 py-1 rounded-full border border-white/20">
                    <Star className="h-3.5 w-3.5 fill-[#C89B3C] text-[#C89B3C]" />
                    <span>{venue.rating}</span>
                    <span className="text-[10px] font-normal text-slate-300">({venue.reviews})</span>
                  </div>
                </div>

                <CardContent className="p-6 space-y-4">
                  <div>
                    <h3 className="font-bold text-xl text-[#111111] group-hover:text-[#C89B3C] transition-colors">
                      {venue.title}
                    </h3>
                    <p className="text-xs text-[#6B7280] flex items-center gap-1.5 mt-1.5 font-light">
                      <MapPin className="h-3.5 w-3.5 text-[#111111]" /> {venue.address}, {venue.city}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-[#ECECEC]">
                    <div className="flex items-center gap-1.5 text-xs text-[#6B7280] font-medium">
                      <Users className="h-3.5 w-3.5 text-[#6B7280]" /> Up to {venue.capacity} guests
                    </div>

                    <div className="text-right">
                      <span className="text-xl font-extrabold text-[#111111]">${venue.pricePerHour}</span>
                      <span className="text-xs text-[#6B7280]"> / hr</span>
                    </div>
                  </div>

                  <Link href={`/venues/${venue.id}`}>
                    <Button className="w-full mt-2 rounded-full text-xs font-semibold gap-1 bg-[#111111] hover:bg-[#222222] text-white transition-colors py-3">
                      View Details <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
