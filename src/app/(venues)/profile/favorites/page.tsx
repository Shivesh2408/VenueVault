import React from "react";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Navbar } from "@/components/common/navbar";
import { Footer } from "@/components/common/footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, MapPin, Star, Users, ArrowRight } from "lucide-react";
import { getUserWishlistAction } from "@/features/review/actions/review-actions";

export default async function WishlistPage() {
  const session = await auth();

  if (!session || !session.user) {
    redirect("/login?callbackUrl=/profile/favorites");
  }

  const wishlistRes = await getUserWishlistAction();
  const wishlist = wishlistRes.wishlist || [];

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 py-10 text-[#111111]">
        <div className="container mx-auto max-w-7xl px-6 lg:px-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#C89B3C]">Saved Venues</span>
              <h1 className="text-3xl font-extrabold tracking-tight text-[#111111]">
                My Favorite Wishlist ({wishlist.length})
              </h1>
              <p className="text-xs text-[#64748B] mt-1 font-light">
                Your saved luxury spaces for quick re-booking.
              </p>
            </div>

            <Link href="/venues">
              <Button variant="outline" className="rounded-2xl border-[#E5E7EB] text-xs font-semibold">
                Explore More Venues
              </Button>
            </Link>
          </div>

          {wishlist.length === 0 ? (
            <div className="p-12 text-center border border-[#E5E7EB] bg-white rounded-3xl space-y-4 shadow-sm">
              <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-50 text-[#C89B3C] mx-auto">
                <Heart className="h-8 w-8 fill-[#C89B3C]" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-[#111111]">Your Wishlist is Empty</h3>
                <p className="text-xs text-[#64748B] font-light max-w-sm mx-auto">
                  Click the heart icon on any venue listing to save it to your personal favorites.
                </p>
              </div>
              <Link href="/venues">
                <Button className="bg-[#111111] text-white rounded-full text-xs font-semibold px-8 h-11">
                  Browse Venues Catalog
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {wishlist.map((fav) => (
                <Card key={fav.id} className="overflow-hidden border border-[#E5E7EB] bg-white rounded-3xl group hover:-translate-y-1 hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
                  <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                    <Image
                      src={fav.coverImage}
                      alt={fav.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-red-500 shadow-md">
                      <Heart className="h-4 w-4 fill-red-500" />
                    </div>
                    <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1 text-white text-xs font-bold bg-[#111111]/80 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20">
                      <Star className="h-3 w-3 fill-[#C89B3C] text-[#C89B3C]" />
                      <span>{fav.averageRating || 4.9}</span>
                    </div>
                  </div>

                  <CardContent className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <h4 className="font-bold text-base text-[#111111] group-hover:text-[#C89B3C] transition-colors line-clamp-1">
                        {fav.title}
                      </h4>
                      <p className="text-xs text-[#64748B] flex items-center gap-1 font-light line-clamp-1">
                        <MapPin className="h-3.5 w-3.5 text-[#111111] shrink-0" /> {fav.city}, {fav.country}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#E5E7EB] flex items-center justify-between">
                      <span className="text-xs text-[#64748B] flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-[#111111]" /> {fav.capacity} Guests
                      </span>
                      <div className="text-right">
                        <span className="text-lg font-extrabold text-[#111111]">${fav.hourlyPrice}</span>
                        <span className="text-xs font-normal text-[#64748B]"> / hr</span>
                      </div>
                    </div>

                    <Link href={`/venues/${fav.id}`} className="block pt-1">
                      <Button className="w-full bg-[#111111] hover:bg-[#222222] text-white rounded-2xl text-xs font-semibold gap-1.5 h-10 shadow-sm">
                        Reserve Now <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
