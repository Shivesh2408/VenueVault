"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  MapPin,
  Star,
  Users,
  CheckCircle2,
  Share2,
  Heart,
  Sparkles,
  ArrowLeft,
  X,
  Wifi,
  Car,
  Wind,
  Sun,
  Volume2,
  Utensils,
  ShieldCheck,
  Tv,
  Mic,
  ArrowUp,
  Zap,
  Cpu,
  Trees,
  Camera,
  Accessibility,
  Check,
  Loader2,
  Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { createReviewAction } from "@/features/review/actions/review-actions";
import { VenueMap } from "@/components/maps/venue-map";
import { BookingModal } from "@/features/booking/components/booking-modal";
import { toast } from "sonner";

interface VenueDetailsProps {
  venue: {
    id: string;
    title: string;
    description: string;
    address: string;
    city: string;
    state: string;
    country: string;
    contactEmail?: string | null;
    contactPhone?: string | null;
    hourlyPrice: number;
    capacity: number;
    averageRating: number;
    totalReviews: number;
    latitude: number;
    longitude: number;
    createdAt: Date;
    images: { id: string; imageUrl: string; isPrimary: boolean }[];
    categories: { category: { id: string; name: string } }[];
    amenities: { amenity: { id: string; name: string; icon?: string | null } }[];
    operatingHours: { id: string; dayOfWeek: string; openTime: string; closeTime: string; isClosed: boolean }[];
    rules: { id: string; rule: string }[];
    owner: { id: string; fullName: string; email: string; image?: string | null };
    reviews: { id: string; rating: number; comment: string; createdAt: Date; user: { fullName: string; image?: string | null } }[];
  };
  similarVenues: {
    id: string;
    title: string;
    coverImage: string;
    city: string;
    hourlyPrice: number;
    capacity: number;
    averageRating: number;
  }[];
}

const AMENITY_ICON_MAP: Record<string, React.ElementType> = {
  "am-wifi": Wifi,
  "am-parking": Car,
  "am-ac": Wind,
  "am-lights": Sun,
  "am-sound": Volume2,
  "am-catering": Utensils,
  "am-security": ShieldCheck,
  "am-projector": Tv,
  "am-stage": Mic,
  "am-lift": ArrowUp,
  "am-power": Zap,
  "am-generator": Cpu,
  "am-garden": Trees,
  "am-cctv": Camera,
  "am-wheelchair": Accessibility,
};

export function VenueDetailsClient({ venue, similarVenues }: VenueDetailsProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isFav, setIsFav] = useState(false);
  const [hoursToBook, setHoursToBook] = useState(2);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  // Review state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) {
      toast.error("Please write a comment for your review.");
      return;
    }
    setIsSubmittingReview(true);
    try {
      const res = await createReviewAction({
        venueId: venue.id,
        rating: reviewRating,
        comment: reviewComment,
      });
      if (res.success) {
        toast.success("Review submitted successfully! Thank you for your feedback.");
        setReviewComment("");
      } else {
        toast.error(res.error || "Failed to submit review.");
      }
    } catch {
      toast.error("An error occurred while submitting your review.");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const images = venue.images.map((img) => img.imageUrl);
  const primaryCover = venue.images.find((img) => img.isPrimary)?.imageUrl || images[0] || "/images/venues/venue-1.jpg";
  const galleryThumbnails = images.length > 1 ? images.slice(1, 5) : [primaryCover];

  const todayDayName = new Date().toLocaleDateString("en-US", { weekday: "long" }).toUpperCase();
  const todayHours = venue.operatingHours.find((oh) => oh.dayOfWeek === todayDayName);

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Venue link copied to clipboard!");
    }
  };

  return (
    <div className="space-y-10 max-w-7xl mx-auto text-[#111111]">
      {/* Booking Modal */}
      <BookingModal
        venueId={venue.id}
        venueTitle={venue.title}
        hourlyPrice={venue.hourlyPrice}
        maxCapacity={venue.capacity}
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
      />

      {/* Back Button */}
      <Link href="/venues" className="inline-flex items-center gap-2 text-xs font-semibold text-[#64748B] hover:text-[#111111]">
        <ArrowLeft className="h-4 w-4" /> Back to Venues Discovery
      </Link>

      {/* Lightbox Image Modal */}
      {selectedImage && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute top-6 right-6 p-2 text-white hover:bg-white/10 rounded-full"
          >
            <X className="h-6 w-6" />
          </button>
          <div className="relative w-full max-w-5xl h-[80vh]">
            <Image src={selectedImage} alt="Expanded Venue View" fill className="object-contain rounded-2xl" />
          </div>
        </div>
      )}

      {/* Header & Title Block */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              {venue.categories.map((c) => (
                <Badge key={c.category.id} className="bg-[#111111] text-white text-[10px] uppercase font-bold tracking-wider rounded-full px-3 py-1">
                  {c.category.name}
                </Badge>
              ))}
              <span className="flex items-center gap-1 text-xs font-bold text-[#C89B3C] bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                <Star className="h-3.5 w-3.5 fill-[#C89B3C]" /> {venue.averageRating || 4.9} ({venue.totalReviews || 12} reviews)
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111]">{venue.title}</h1>
            <p className="text-xs text-[#64748B] flex items-center gap-1.5 mt-2 font-light">
              <MapPin className="h-4 w-4 text-[#111111]" /> {venue.address}, {venue.city}, {venue.state}, {venue.country}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button onClick={handleShare} variant="outline" size="sm" className="rounded-2xl border-[#E5E7EB] text-xs font-semibold gap-1.5">
              <Share2 className="h-4 w-4" /> Share
            </Button>
            <Button
              onClick={() => setIsFav(!isFav)}
              variant="outline"
              size="sm"
              className={`rounded-2xl border-[#E5E7EB] text-xs font-semibold gap-1.5 ${isFav ? "text-red-600 border-red-200 bg-red-50" : ""}`}
            >
              <Heart className={`h-4 w-4 ${isFav ? "fill-red-600" : ""}`} /> {isFav ? "Saved" : "Save"}
            </Button>
          </div>
        </div>

        {/* Image Gallery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 h-96 sm:h-[450px]">
          <div
            onClick={() => setSelectedImage(primaryCover)}
            className="md:col-span-3 relative rounded-3xl overflow-hidden cursor-pointer group border border-[#E5E7EB]"
          >
            <Image
              src={primaryCover}
              alt={venue.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              priority
            />
            <span className="absolute bottom-4 left-4 z-10 text-xs font-bold text-white bg-[#111111]/80 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/20">
              Click to view full screen
            </span>
          </div>

          <div className="hidden md:grid grid-rows-2 gap-4">
            {galleryThumbnails.slice(0, 2).map((url, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedImage(url)}
                className="relative rounded-2xl overflow-hidden cursor-pointer group border border-[#E5E7EB]"
              >
                <Image src={url} alt={`Gallery thumbnail ${idx + 1}`} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Grid: Details + Sticky Booking Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-6 rounded-3xl border border-[#E5E7EB] bg-white shadow-sm">
            <div>
              <span className="text-[10px] text-[#64748B] uppercase font-bold tracking-wider block">Max Guests</span>
              <span className="text-base font-extrabold text-[#111111] flex items-center gap-1.5 mt-0.5">
                <Users className="h-4 w-4 text-[#C89B3C]" /> {venue.capacity} Capacity
              </span>
            </div>
            <div>
              <span className="text-[10px] text-[#64748B] uppercase font-bold tracking-wider block">Hourly Rate</span>
              <span className="text-base font-extrabold text-[#111111] mt-0.5 block">${venue.hourlyPrice} / hr</span>
            </div>
            <div>
              <span className="text-[10px] text-[#64748B] uppercase font-bold tracking-wider block">Host Account</span>
              <span className="text-base font-bold text-[#111111] truncate mt-0.5 block">{venue.owner.fullName}</span>
            </div>
          </div>

          <Card className="border border-[#E5E7EB] bg-white rounded-3xl p-8 shadow-sm space-y-4">
            <h3 className="text-xl font-bold text-[#111111]">About this venue</h3>
            <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed font-light whitespace-pre-line">
              {venue.description}
            </p>
          </Card>

          <Card className="border border-[#E5E7EB] bg-white rounded-3xl p-8 shadow-sm space-y-6">
            <h3 className="text-xl font-bold text-[#111111]">Venue Amenities</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {venue.amenities.map((am) => {
                const IconComponent = AMENITY_ICON_MAP[am.amenity.id] || Check;
                return (
                  <div key={am.amenity.id} className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#FAFAFA] border border-[#E5E7EB]">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white border border-[#E5E7EB] text-[#111111]">
                      <IconComponent className="h-4 w-4 text-[#C89B3C]" />
                    </div>
                    <span className="text-xs font-semibold text-[#111111]">{am.amenity.name}</span>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="border border-[#E5E7EB] bg-white rounded-3xl p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-[#111111]">Operating Hours</h3>
              {todayHours && (
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  Today ({todayDayName}): {todayHours.isClosed ? "Closed" : `${todayHours.openTime} - ${todayHours.closeTime}`}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {venue.operatingHours.map((oh) => {
                const isToday = oh.dayOfWeek === todayDayName;
                return (
                  <div
                    key={oh.id}
                    className={`flex items-center justify-between p-3.5 rounded-2xl border text-xs ${
                      isToday ? "border-[#111111] bg-[#111111] text-white font-bold" : "border-[#E5E7EB] bg-[#FAFAFA] text-[#111111]"
                    }`}
                  >
                    <span>{oh.dayOfWeek}</span>
                    <span className={isToday ? "text-[#C89B3C]" : "text-[#64748B]"}>
                      {oh.isClosed ? "Closed" : `${oh.openTime} - ${oh.closeTime}`}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>

          {venue.rules.length > 0 && (
            <Card className="border border-[#E5E7EB] bg-white rounded-3xl p-8 shadow-sm space-y-4">
              <h3 className="text-xl font-bold text-[#111111]">Venue Rules</h3>
              <div className="space-y-2">
                {venue.rules.map((r) => (
                  <div key={r.id} className="flex items-center gap-3 p-3 rounded-2xl bg-[#FAFAFA] border border-[#E5E7EB] text-xs font-medium">
                    <CheckCircle2 className="h-4 w-4 text-[#C89B3C] shrink-0" />
                    <span>{r.rule}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          <Card className="border border-[#E5E7EB] bg-white rounded-3xl p-8 shadow-sm space-y-4">
            <h3 className="text-xl font-bold text-[#111111]">Location Map</h3>
            <VenueMap
              title={venue.title}
              latitude={venue.latitude}
              longitude={venue.longitude}
              className="h-[350px] w-full rounded-2xl border border-[#E5E7EB]"
            />
            <p className="text-xs text-[#64748B] flex items-center gap-1.5 pt-2 font-light">
              <MapPin className="h-4 w-4 text-[#111111]" /> {venue.address}, {venue.city}, {venue.country}
            </p>
          </Card>

          <Card className="border border-[#E5E7EB] bg-white rounded-3xl p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
              <div>
                <h3 className="text-xl font-bold text-[#111111]">Guest Reviews</h3>
                <p className="text-xs text-[#64748B] font-light mt-0.5">{venue.totalReviews || 0} verified reviews from past bookings</p>
              </div>
              <div className="flex items-center gap-1 text-lg font-extrabold text-[#111111] bg-[#FAFAFA] px-4 py-2 rounded-2xl border border-[#E5E7EB]">
                <Star className="h-5 w-5 fill-[#C89B3C] text-[#C89B3C]" />
                <span>{venue.averageRating || 0}</span>
              </div>
            </div>

            {/* Write a Review Form */}
            <form onSubmit={handleReviewSubmit} className="p-6 rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] space-y-4">
              <h4 className="text-sm font-bold text-[#111111]">Write a Verified Guest Review</h4>
              
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">Rating (1–5 Stars)</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          star <= reviewRating
                            ? "fill-[#C89B3C] text-[#C89B3C]"
                            : "text-[#E5E7EB]"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-extrabold text-[#111111] ml-2">{reviewRating} / 5 Stars</span>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">Your Feedback</label>
                <textarea
                  rows={3}
                  placeholder="Share details of your event experience, staff assistance, and venue condition..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full p-3 text-xs rounded-xl border border-[#E5E7EB] bg-white focus:outline-none focus:ring-1 focus:ring-[#111111]"
                />
              </div>

              <Button
                type="submit"
                disabled={isSubmittingReview}
                className="bg-[#111111] hover:bg-[#222222] text-white font-bold rounded-2xl h-10 text-xs px-5 gap-2"
              >
                {isSubmittingReview ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                Submit Verified Review
              </Button>
            </form>

            {venue.reviews.length === 0 ? (
              <p className="text-xs text-[#64748B] font-light italic">No reviews written yet. Be the first guest to leave feedback!</p>
            ) : (
              <div className="space-y-4">
                {venue.reviews.map((rev) => (
                  <div key={rev.id} className="p-4 rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#111111]">{rev.user.fullName}</span>
                      <div className="flex items-center gap-1 text-xs font-bold text-[#C89B3C]">
                        <Star className="h-3.5 w-3.5 fill-[#C89B3C]" /> {rev.rating} / 5
                      </div>
                    </div>
                    <p className="text-xs text-[#64748B] font-light">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Sticky Booking Summary Card */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24 border border-[#E5E7EB] bg-white rounded-3xl p-6 shadow-xl space-y-6">
            <div className="flex items-baseline justify-between pb-4 border-b border-[#E5E7EB]">
              <div>
                <span className="text-3xl font-extrabold text-[#111111]">${venue.hourlyPrice}</span>
                <span className="text-xs text-[#64748B]"> / hour</span>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" /> Instant Booking
              </span>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-[#64748B]">Duration (Hours)</label>
                <select
                  value={hoursToBook}
                  onChange={(e) => setHoursToBook(Number(e.target.value))}
                  className="w-full h-11 px-4 text-xs font-semibold rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] text-[#111111] focus:outline-none"
                >
                  <option value={1}>1 Hour</option>
                  <option value={2}>2 Hours</option>
                  <option value={3}>3 Hours</option>
                  <option value={4}>4 Hours (Half Day)</option>
                  <option value={8}>8 Hours (Full Day)</option>
                </select>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAFAFA] border border-[#E5E7EB] space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#64748B]">${venue.hourlyPrice} x {hoursToBook} hours</span>
                  <span className="font-bold text-[#111111]">${venue.hourlyPrice * hoursToBook}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Service & Cleaning</span>
                  <span className="font-bold text-emerald-600">INCLUDED</span>
                </div>
                <div className="flex justify-between text-sm font-extrabold pt-2 border-t border-[#E5E7EB]">
                  <span>Total Amount</span>
                  <span>${venue.hourlyPrice * hoursToBook}</span>
                </div>
              </div>

              <Button
                onClick={() => setBookingModalOpen(true)}
                className="w-full bg-[#111111] hover:bg-[#222222] text-white font-bold rounded-2xl h-12 text-sm shadow-md gap-2"
              >
                <Sparkles className="h-4 w-4 text-[#C89B3C]" /> Reserve Space Now
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Similar Venues */}
      {similarVenues.length > 0 && (
        <section className="space-y-6 pt-10 border-t border-[#E5E7EB]">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#C89B3C]">Discovery</span>
              <h3 className="text-2xl font-bold tracking-tight text-[#111111]">Similar Venues You Might Like</h3>
            </div>
            <Link href="/venues" className="text-xs font-semibold text-[#111111] hover:underline">
              View Catalog →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {similarVenues.map((sim) => (
              <Card key={sim.id} className="overflow-hidden border border-[#E5E7EB] bg-white rounded-3xl group hover:-translate-y-1 hover:shadow-xl transition-all duration-300">
                <div className="h-44 w-full relative overflow-hidden">
                  <Image src={sim.coverImage} alt={sim.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <CardContent className="p-5 space-y-2">
                  <h4 className="font-bold text-base text-[#111111] group-hover:text-[#C89B3C] transition-colors line-clamp-1">{sim.title}</h4>
                  <div className="flex items-center justify-between pt-2 border-t border-[#E5E7EB]">
                    <span className="text-xs text-[#64748B]">{sim.city}</span>
                    <span className="text-base font-extrabold text-[#111111]">${sim.hourlyPrice} <span className="text-xs font-normal text-[#64748B]">/ hr</span></span>
                  </div>
                  <Link href={`/venues/${sim.id}`} className="block pt-2">
                    <Button variant="outline" size="sm" className="w-full rounded-2xl text-xs font-semibold border-[#E5E7EB]">
                      View Venue
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
