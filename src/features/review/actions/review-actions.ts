"use server";

import { auth } from "@/lib/auth";
import { reviewService, CreateReviewInput } from "@/services/review.service";

export async function createReviewAction(input: CreateReviewInput) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, error: "Unauthorized. Please sign in to write a review." };
    }

    const review = await reviewService.createReview(session.user.id, input);
    return { success: true, reviewId: review.id };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to submit review.";
    return { success: false, error: errorMsg };
  }
}

export async function updateReviewAction(
  reviewId: string,
  input: { rating: number; comment: string }
) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, error: "Unauthorized." };
    }

    await reviewService.updateReview(reviewId, session.user.id, input);
    return { success: true, reviewId };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to update review.";
    return { success: false, error: errorMsg };
  }
}

export async function deleteReviewAction(reviewId: string) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, error: "Unauthorized." };
    }

    await reviewService.deleteReview(reviewId, session.user.id, session.user.role);
    return { success: true, reviewId };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to delete review.";
    return { success: false, error: errorMsg };
  }
}

export async function getVenueReviewsAction(venueId: string) {
  try {
    const reviews = await reviewService.getVenueReviews(venueId);
    return { success: true, reviews };
  } catch (err: unknown) {
    console.error("Get Venue Reviews Error:", err);
    return { success: false, reviews: [] };
  }
}

export async function getUserWishlistAction() {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, wishlist: [] };
    }

    const wishlist = await reviewService.getUserWishlist(session.user.id);
    return { success: true, wishlist };
  } catch (err: unknown) {
    console.error("Get User Wishlist Error:", err);
    return { success: false, wishlist: [] };
  }
}

export async function toggleFavoriteAction(venueId: string) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, error: "Unauthorized." };
    }

    const result = await reviewService.toggleFavorite(session.user.id, venueId);
    return { success: true, isFavorite: result.isFavorite };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to toggle favorite.";
    return { success: false, error: errorMsg };
  }
}
