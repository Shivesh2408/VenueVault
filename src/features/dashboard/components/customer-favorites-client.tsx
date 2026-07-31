"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import { Heart, Star, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toggleFavoriteAction } from "@/features/dashboard/actions/user-dashboard-actions";

interface FavoriteItem {
  venueId: string;
  title: string;
  slug: string;
  city: string;
  country: string;
  hourlyPrice: number;
  capacity?: number | null;
  averageRating: number;
  totalReviews?: number;
  coverImage: string;
  categoryName: string;
  createdAt: string;
}

interface CustomerFavoritesClientProps {
  favorites: FavoriteItem[];
}

export function CustomerFavoritesClient({ favorites: initialFavorites }: CustomerFavoritesClientProps) {
  const [favorites, setFavorites] = useState(initialFavorites);

  const handleRemoveFavorite = async (venueId: string) => {
    try {
      const res = await toggleFavoriteAction(venueId);
      if (res.success) {
        setFavorites((prev) => prev.filter((f) => f.venueId !== venueId));
        toast.success("Removed from Wishlist");
      } else {
        toast.error(res.error || "Failed to update wishlist.");
      }
    } catch {
      toast.error("Failed to update wishlist.");
    }
  };

  return (
    <div className="space-y-8 text-[#111111]">
      <div className="border-b border-[#E5E7EB] pb-6">
        <span className="text-xs font-bold uppercase tracking-widest text-[#C89B3C]">Wishlist</span>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#111111]">Favorited Venues ({favorites.length})</h1>
      </div>

      {favorites.length === 0 ? (
        <Card className="p-12 text-center border border-[#E5E7EB] bg-white rounded-3xl space-y-4 shadow-sm">
          <Heart className="h-12 w-12 text-[#64748B] mx-auto fill-slate-100" />
          <h2 className="text-xl font-bold text-[#111111]">Your Wishlist is Empty</h2>
          <p className="text-xs text-[#64748B] font-light max-w-md mx-auto">
            Save your favorite FIFA turfs, auditoriums, or banquet halls by clicking the heart icon on any venue card.
          </p>
          <Link href="/venues">
            <Button className="bg-[#111111] hover:bg-[#222222] text-white rounded-2xl font-semibold text-xs px-6">
              Browse & Save Venues
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map((fav) => (
            <Card
              key={fav.venueId}
              className="overflow-hidden border border-[#E5E7EB] bg-white rounded-3xl group shadow-sm hover:shadow-xl transition-all"
            >
              <div className="relative h-48 w-full bg-slate-100">
                <Image src={fav.coverImage} alt={fav.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-[#111111] flex items-center gap-1 shadow-sm">
                  <Star className="h-3.5 w-3.5 fill-[#C89B3C] text-[#C89B3C]" />
                  <span>{fav.averageRating || 5.0}</span>
                </div>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <Badge className="bg-[#111111] text-white text-[10px] uppercase font-bold">{fav.categoryName}</Badge>
                  <h3 className="font-extrabold text-lg text-[#111111] mt-1.5 line-clamp-1">{fav.title}</h3>
                  <p className="text-xs text-[#64748B] font-light">{fav.city}, {fav.country}</p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#E5E7EB]">
                  <div>
                    <span className="text-lg font-extrabold text-[#111111]">${fav.hourlyPrice}</span>
                    <span className="text-[10px] text-[#64748B]"> / hr</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveFavorite(fav.venueId)}
                      className="rounded-xl text-red-600 hover:text-red-700 hover:bg-red-50 h-8 w-8 p-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>

                    <Link href={`/venues/${fav.venueId}`}>
                      <Button size="sm" className="bg-[#111111] hover:bg-[#222222] text-white rounded-xl text-xs font-semibold px-4">
                        Book Now
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
