"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function updateProfileAction(data: { fullName: string; phone?: string; image?: string }) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, error: "Unauthorized. Please sign in." };
    }

    if (!data.fullName || data.fullName.trim().length < 2) {
      return { success: false, error: "Full Name must be at least 2 characters." };
    }

    await db.user.update({
      where: { id: session.user.id },
      data: {
        fullName: data.fullName.trim(),
        phone: data.phone?.trim() || null,
        image: data.image?.trim() || null,
      },
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/profile");
    return { success: true, message: "Profile updated successfully!" };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to update profile.";
    return { success: false, error: errorMsg };
  }
}

export async function toggleFavoriteAction(venueId: string) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, error: "Unauthorized. Please sign in to save favorites." };
    }

    const existing = await db.favorite.findUnique({
      where: {
        userId_venueId: {
          userId: session.user.id,
          venueId,
        },
      },
    });

    if (existing) {
      await db.favorite.delete({
        where: {
          userId_venueId: {
            userId: session.user.id,
            venueId,
          },
        },
      });
      revalidatePath("/dashboard");
      revalidatePath("/dashboard/favorites");
      return { success: true, isFavorited: false, message: "Removed from Favorites" };
    } else {
      await db.favorite.create({
        data: {
          userId: session.user.id,
          venueId,
        },
      });
      revalidatePath("/dashboard");
      revalidatePath("/dashboard/favorites");
      return { success: true, isFavorited: true, message: "Saved to Favorites" };
    }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to toggle favorite.";
    return { success: false, error: errorMsg };
  }
}

export async function markNotificationReadAction(notificationId: string) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, error: "Unauthorized." };
    }

    await db.notification.update({
      where: { id: notificationId, userId: session.user.id },
      data: { isRead: true },
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/notifications");
    return { success: true };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to update notification.";
    return { success: false, error: errorMsg };
  }
}

export async function clearAllNotificationsAction() {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, error: "Unauthorized." };
    }

    await db.notification.updateMany({
      where: { userId: session.user.id },
      data: { isRead: true },
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/notifications");
    return { success: true, message: "Notifications cleared!" };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to clear notifications.";
    return { success: false, error: errorMsg };
  }
}

export async function deleteAccountAction() {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, error: "Unauthorized." };
    }

    await db.user.update({
      where: { id: session.user.id },
      data: { deletedAt: new Date() },
    });

    return { success: true, message: "Account deleted successfully." };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to delete account.";
    return { success: false, error: errorMsg };
  }
}
