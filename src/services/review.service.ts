import { db } from "@/lib/db";

export interface CreateReviewInput {
  venueId: string;
  bookingId?: string;
  rating: number;
  comment: string;
}

export const reviewService = {
  async recalculateVenueRating(venueId: string) {
    const reviews = await db.review.findMany({
      where: { venueId },
      select: { rating: true },
    });

    const totalReviews = reviews.length;
    const averageRating =
      totalReviews > 0
        ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1))
        : 0;

    await db.venue.update({
      where: { id: venueId },
      data: {
        averageRating,
        totalReviews,
      },
    });

    return { averageRating, totalReviews };
  },

  async createReview(userId: string, input: CreateReviewInput) {
    const { venueId, bookingId, rating, comment } = input;

    // 1. Verify User has a COMPLETED or CONFIRMED booking for this venue
    const eligibleBooking = await db.booking.findFirst({
      where: {
        userId,
        venueId,
        status: { in: ["COMPLETED", "CONFIRMED"] },
      },
      include: { venue: true },
    });

    if (!eligibleBooking) {
      throw new Error("Only users with a confirmed or completed booking can submit a review.");
    }

    const effectiveBookingId = bookingId || eligibleBooking.id;

    // Check if user already reviewed this booking
    const existingReview = await db.review.findFirst({
      where: {
        userId,
        bookingId: effectiveBookingId,
      },
    });

    if (existingReview) {
      throw new Error("You have already submitted a review for this booking.");
    }

    // 2. Create Review in Database
    const review = await db.review.create({
      data: {
        userId,
        venueId,
        bookingId: effectiveBookingId,
        rating,
        comment,
      },
      include: {
        user: { select: { fullName: true, image: true } },
        venue: { select: { ownerId: true, title: true } },
      },
    });

    // 3. Recalculate Venue Average Rating
    await this.recalculateVenueRating(venueId);

    // 4. Notify Owner
    await db.notification.create({
      data: {
        userId: review.venue.ownerId,
        title: "New Review Received!",
        message: `${review.user.fullName} rated your venue "${review.venue.title}" ${rating} stars: "${comment.slice(0, 50)}..."`,
      },
    });

    return review;
  },

  async updateReview(
    reviewId: string,
    userId: string,
    input: { rating: number; comment: string }
  ) {
    const review = await db.review.findUnique({ where: { id: reviewId } });
    if (!review || review.userId !== userId) {
      throw new Error("Review not found or unauthorized.");
    }

    const updated = await db.review.update({
      where: { id: reviewId },
      data: {
        rating: input.rating,
        comment: input.comment,
      },
    });

    await this.recalculateVenueRating(review.venueId);

    return updated;
  },

  async deleteReview(reviewId: string, userId: string, role?: string) {
    const review = await db.review.findUnique({ where: { id: reviewId } });
    if (!review || (review.userId !== userId && role !== "ADMIN")) {
      throw new Error("Review not found or unauthorized.");
    }

    await db.review.delete({ where: { id: reviewId } });
    await this.recalculateVenueRating(review.venueId);

    return { success: true, reviewId };
  },

  async getVenueReviews(venueId: string) {
    const reviews = await db.review.findMany({
      where: { venueId },
      include: {
        user: {
          select: { fullName: true, image: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return reviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt.toISOString(),
      userName: r.user.fullName,
      userImage: r.user.image,
    }));
  },

  async getUserWishlist(userId: string) {
    const favorites = await db.favorite.findMany({
      where: { userId },
      include: {
        venue: {
          include: { images: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return favorites.map((f) => ({
      id: f.venue.id,
      title: f.venue.title,
      city: f.venue.city,
      country: f.venue.country,
      capacity: f.venue.capacity,
      hourlyPrice: Number(f.venue.hourlyPrice),
      averageRating: f.venue.averageRating,
      coverImage: f.venue.images.find((img) => img.isPrimary)?.imageUrl || f.venue.images[0]?.imageUrl || "/images/venues/venue-1.jpg",
    }));
  },

  async toggleFavorite(userId: string, venueId: string) {
    const existing = await db.favorite.findUnique({
      where: {
        userId_venueId: { userId, venueId },
      },
    });

    if (existing) {
      await db.favorite.delete({
        where: {
          userId_venueId: { userId, venueId },
        },
      });
      return { isFavorite: false };
    } else {
      await db.favorite.create({
        data: { userId, venueId },
      });
      return { isFavorite: true };
    }
  },
};
