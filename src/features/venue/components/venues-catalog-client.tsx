"use client";

import React, { useState, useEffect, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  Search,
  MapPin,
  Star,
  Users,
  Filter,
  Heart,
  SlidersHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
  Building2,
  Trophy,
  Users2,
  Briefcase,
  Layers,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { getVenuesAction } from "../actions/venue-actions";

interface VenueItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  address: string;
  city: string;
  state: string;
  country: string;
  hourlyPrice: number;
  capacity: number;
  averageRating: number;
  totalReviews: number;
  images: string[];
  coverImage: string;
  categories: string[];
  amenities: string[];
  latitude: number;
  longitude: number;
}

const CATEGORY_PILLS = [
  { id: "all", label: "All Venues", icon: Layers },
  { id: "Sports & Turfs", label: "Sports & Turfs", icon: Trophy },
  { id: "Community Halls", label: "Community Halls", icon: Users2 },
  { id: "Meeting Suites", label: "Meeting Suites", icon: Briefcase },
  { id: "Event Auditoriums", label: "Auditoriums", icon: Building2 },
];

const POPULAR_AMENITIES = [
  "High-Speed Wi-Fi",
  "Free Parking",
  "Air Conditioning",
  "Pro Sound System",
  "Elevator / Lift",
  "Clean Washroom",
];

export function VenuesCatalogClient() {
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  // Search and Filter State
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "all");
  const [cityFilter, setCityFilter] = useState(searchParams.get("city") || "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [minCapacity, setMinCapacity] = useState(searchParams.get("minCapacity") || "");
  const [minRating, setMinRating] = useState(searchParams.get("minRating") || "");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [isVerifiedOnly, setIsVerifiedOnly] = useState(false);
  const [bookingDate, setBookingDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [sortBy, setSortBy] = useState(searchParams.get("sortBy") || "newest");
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);

  const [venues, setVenues] = useState<VenueItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Fetch Venues on state changes
  useEffect(() => {
    startTransition(async () => {
      const categoryParam = selectedCategory === "all" ? undefined : selectedCategory;
      const res = await getVenuesAction({
        search: search.trim() || undefined,
        category: categoryParam,
        city: cityFilter.trim() || undefined,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        minCapacity: minCapacity ? Number(minCapacity) : undefined,
        minRating: minRating ? Number(minRating) : undefined,
        amenities: selectedAmenities.length > 0 ? selectedAmenities : undefined,
        isVerified: isVerifiedOnly ? true : undefined,
        date: bookingDate || undefined,
        startTime: startTime || undefined,
        endTime: endTime || undefined,
        sortBy: sortBy as "newest" | "price_asc" | "price_desc" | "rating" | "popular",
        page,
        limit: 9,
      });

      if (res.success) {
        setVenues(res.venues || []);
        setTotal(res.total || 0);
        setTotalPages(res.totalPages || 1);
      }
    });
  }, [
    search,
    selectedCategory,
    cityFilter,
    minPrice,
    maxPrice,
    minCapacity,
    minRating,
    selectedAmenities,
    isVerifiedOnly,
    bookingDate,
    startTime,
    endTime,
    sortBy,
    page,
  ]);

  const toggleAmenity = (name: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(name) ? prev.filter((a) => a !== name) : [...prev, name]
    );
    setPage(1);
  };

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((favId) => favId !== id) : [...prev, id]
    );
  };

  const handleResetFilters = () => {
    setSearch("");
    setSelectedCategory("all");
    setCityFilter("");
    setMinPrice("");
    setMaxPrice("");
    setMinCapacity("");
    setMinRating("");
    setSelectedAmenities([]);
    setIsVerifiedOnly(false);
    setBookingDate("");
    setStartTime("");
    setEndTime("");
    setSortBy("newest");
    setPage(1);
  };

  return (
    <div className="space-y-8 text-[#111111]">
      {/* 1. Search Header Bar */}
      <div className="bg-white border border-[#E5E7EB] rounded-3xl p-6 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111111]">
              Explore & Filter Luxury Venues
            </h1>
            <p className="text-xs text-[#64748B] mt-1 font-light">
              Search by city, capacity, price range, amenities, and date availability.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
              <Input
                type="text"
                placeholder="Search by venue name, city, or address..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-10 h-11 rounded-2xl text-xs border-[#E5E7EB] bg-[#F8FAFC]"
              />
            </div>

            <Button
              variant="outline"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden rounded-2xl h-11 px-4 border-[#E5E7EB] text-xs font-semibold gap-2"
            >
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </Button>
          </div>
        </div>

        {/* Category Pills Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none pt-2 border-t border-[#E5E7EB]">
          {CATEGORY_PILLS.map((pill) => {
            const Icon = pill.icon;
            const isSelected = selectedCategory === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(pill.id);
                  setPage(1);
                }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
                  isSelected
                    ? "bg-[#111111] text-white shadow-md"
                    : "bg-[#F8FAFC] border border-[#E5E7EB] text-[#64748B] hover:text-[#111111] hover:bg-white"
                }`}
              >
                <Icon className={`h-4 w-4 ${isSelected ? "text-[#C89B3C]" : "text-[#64748B]"}`} />
                <span>{pill.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Desktop Sidebar Filter (1 col) */}
        <aside className="hidden lg:block space-y-6 bg-white border border-[#E5E7EB] rounded-3xl p-6 h-fit shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-[#E5E7EB]">
            <h3 className="text-base font-bold flex items-center gap-2">
              <Filter className="h-4 w-4 text-[#C89B3C]" /> Search Filters
            </h3>
            <button
              onClick={handleResetFilters}
              className="text-xs text-[#64748B] hover:text-[#111111] font-semibold underline"
            >
              Reset All
            </button>
          </div>

          {/* Sort By Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-[#64748B]">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              className="w-full h-10 px-3 text-xs rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] font-semibold focus:outline-none"
            >
              <option value="newest">Newest Listed</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>

          {/* Date & Time Slot Availability */}
          <div className="space-y-2 pt-2 border-t border-[#E5E7EB]">
            <label className="text-xs font-bold uppercase tracking-wider text-[#64748B]">Date & Slot Availability</label>
            <Input
              type="date"
              value={bookingDate}
              onChange={(e) => setBookingDate(e.target.value)}
              className="h-10 rounded-2xl text-xs border-[#E5E7EB] bg-[#F8FAFC]"
            />
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="h-10 rounded-2xl text-xs border-[#E5E7EB] bg-[#F8FAFC]"
              />
              <Input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="h-10 rounded-2xl text-xs border-[#E5E7EB] bg-[#F8FAFC]"
              />
            </div>
          </div>

          {/* City Filter */}
          <div className="space-y-1.5 pt-2 border-t border-[#E5E7EB]">
            <label className="text-xs font-bold uppercase tracking-wider text-[#64748B]">Filter by City</label>
            <Input
              type="text"
              placeholder="e.g. New York, Austin..."
              value={cityFilter}
              onChange={(e) => {
                setCityFilter(e.target.value);
                setPage(1);
              }}
              className="h-10 rounded-2xl text-xs border-[#E5E7EB] bg-[#F8FAFC]"
            />
          </div>

          {/* Hourly Price Range */}
          <div className="space-y-1.5 pt-2 border-t border-[#E5E7EB]">
            <label className="text-xs font-bold uppercase tracking-wider text-[#64748B]">Hourly Price ($)</label>
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                placeholder="Min $"
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setPage(1);
                }}
                className="h-10 rounded-2xl text-xs border-[#E5E7EB] bg-[#F8FAFC]"
              />
              <Input
                type="number"
                placeholder="Max $"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPage(1);
                }}
                className="h-10 rounded-2xl text-xs border-[#E5E7EB] bg-[#F8FAFC]"
              />
            </div>
          </div>

          {/* Capacity & Rating */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E5E7EB]">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">Min Guests</label>
              <Input
                type="number"
                placeholder="50"
                value={minCapacity}
                onChange={(e) => {
                  setMinCapacity(e.target.value);
                  setPage(1);
                }}
                className="h-10 rounded-2xl text-xs border-[#E5E7EB] bg-[#F8FAFC]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">Min Rating</label>
              <select
                value={minRating}
                onChange={(e) => {
                  setMinRating(e.target.value);
                  setPage(1);
                }}
                className="w-full h-10 px-2 text-xs rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] font-semibold"
              >
                <option value="">Any</option>
                <option value="4.5">4.5+ ★</option>
                <option value="4.0">4.0+ ★</option>
                <option value="3.5">3.5+ ★</option>
              </select>
            </div>
          </div>

          {/* Amenities Filter Checklist */}
          <div className="space-y-2 pt-2 border-t border-[#E5E7EB]">
            <label className="text-xs font-bold uppercase tracking-wider text-[#64748B]">Key Amenities</label>
            <div className="space-y-1.5">
              {POPULAR_AMENITIES.map((am) => {
                const checked = selectedAmenities.includes(am);
                return (
                  <button
                    key={am}
                    type="button"
                    onClick={() => toggleAmenity(am)}
                    className={`w-full flex items-center justify-between p-2 rounded-xl text-xs font-medium border transition-all ${
                      checked ? "border-[#111111] bg-[#111111] text-white" : "border-[#E5E7EB] bg-[#FAFAFA] text-[#64748B]"
                    }`}
                  >
                    <span>{am}</span>
                    {checked && <Check className="h-3.5 w-3.5 text-[#C89B3C]" />}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Mobile Filter Drawer Overlay */}
        {mobileFilterOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden flex justify-end">
            <div className="w-full max-w-xs bg-white h-full p-6 space-y-6 overflow-y-auto">
              <div className="flex items-center justify-between border-b pb-4">
                <h3 className="font-bold text-base flex items-center gap-2">
                  <Filter className="h-4 w-4 text-[#C89B3C]" /> Search Filters
                </h3>
                <button onClick={() => setMobileFilterOpen(false)} className="p-1 rounded-lg hover:bg-slate-100">
                  <X className="h-5 w-5 text-[#111111]" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#64748B]">Sort By</label>
                  <select
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value);
                      setPage(1);
                    }}
                    className="w-full h-10 px-3 text-xs rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] font-semibold"
                  >
                    <option value="newest">Newest Listed</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="rating">Highest Rated</option>
                    <option value="popular">Most Popular</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#64748B]">Filter by City</label>
                  <Input
                    type="text"
                    placeholder="e.g. New York, Austin..."
                    value={cityFilter}
                    onChange={(e) => {
                      setCityFilter(e.target.value);
                      setPage(1);
                    }}
                    className="h-10 rounded-2xl text-xs border-[#E5E7EB] bg-[#F8FAFC]"
                  />
                </div>

                <Button
                  onClick={() => setMobileFilterOpen(false)}
                  className="w-full bg-[#111111] hover:bg-[#222222] text-white font-bold rounded-2xl h-11 text-xs mt-4"
                >
                  Apply Filters
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Venue Catalog Results (3 cols) */}
        <main className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between text-xs text-[#64748B] font-medium">
            <span>Showing <strong className="text-[#111111]">{venues.length}</strong> of {total} verified venues</span>
            <span>Page {page} of {totalPages}</span>
          </div>

          {isPending ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-80 rounded-3xl bg-[#FAFAFA] border border-[#E5E7EB] animate-pulse" />
              ))}
            </div>
          ) : venues.length === 0 ? (
            <Card className="p-12 text-center border border-[#E5E7EB] bg-white rounded-3xl space-y-4 shadow-sm">
              <Building2 className="h-12 w-12 text-[#64748B] mx-auto" />
              <h3 className="text-xl font-bold text-[#111111]">No Venues Match Your Search</h3>
              <p className="text-xs text-[#64748B] max-w-sm mx-auto font-light">
                Try loosening your filters, changing target cities, or clearing selected date/time constraints.
              </p>
              <Button onClick={handleResetFilters} variant="outline" className="rounded-2xl text-xs font-bold border-[#E5E7EB] h-10 px-6">
                Reset All Filters
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {venues.map((venue) => {
                const isFav = favorites.includes(venue.id);
                return (
                  <Link key={venue.id} href={`/venues/${venue.id}`}>
                    <Card className="group border border-[#E5E7EB] bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 h-full flex flex-col">
                      <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                        <Image
                          src={venue.coverImage}
                          alt={venue.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-white bg-[#111111]/80 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20">
                            {venue.categories[0] || "Venue"}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => toggleFavorite(venue.id, e)}
                          className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 backdrop-blur-md text-[#111111] hover:scale-110 transition-transform shadow-md"
                        >
                          <Heart className={`h-4 w-4 ${isFav ? "fill-red-600 text-red-600" : ""}`} />
                        </button>
                      </div>

                      <CardContent className="p-5 flex-1 flex flex-col justify-between space-y-4">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#64748B] flex items-center gap-1 truncate">
                              <MapPin className="h-3.5 w-3.5 text-[#C89B3C] shrink-0" /> {venue.city}, {venue.country}
                            </span>
                            <span className="flex items-center gap-1 text-xs font-extrabold text-[#111111]">
                              <Star className="h-3.5 w-3.5 fill-[#C89B3C] text-[#C89B3C]" /> {venue.averageRating.toFixed(1)}
                            </span>
                          </div>

                          <h3 className="text-base font-extrabold text-[#111111] group-hover:text-red-600 transition-colors mt-2 line-clamp-1">
                            {venue.title}
                          </h3>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-[#E5E7EB]">
                          <div className="flex items-center gap-1.5 text-xs text-[#64748B] font-medium">
                            <Users className="h-3.5 w-3.5 text-[#64748B]" /> {venue.capacity} Guests
                          </div>
                          <div className="text-right">
                            <span className="text-base font-extrabold text-[#111111]">${venue.hourlyPrice}</span>
                            <span className="text-[10px] text-[#64748B] font-light"> / hr</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                className="rounded-xl border-[#E5E7EB] text-xs h-9 px-3"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </Button>

              <span className="text-xs font-bold text-[#111111] px-4">
                {page} / {totalPages}
              </span>

              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                className="rounded-xl border-[#E5E7EB] text-xs h-9 px-3"
              >
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
