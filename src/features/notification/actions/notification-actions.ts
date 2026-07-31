"use server";

import { auth } from "@/lib/auth";
import { notificationService } from "@/services/notification.service";

export async function getUserNotificationsAction() {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, notifications: [], unreadCount: 0 };
    }

    const data = await notificationService.getUserNotifications(session.user.id);
    return { success: true, ...data };
  } catch (err: unknown) {
    console.error("Get User Notifications Error:", err);
    return { success: false, notifications: [], unreadCount: 0 };
  }
}

export async function markNotificationAsReadAction(notificationId: string) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, error: "Unauthorized." };
    }

    await notificationService.markNotificationAsRead(notificationId, session.user.id);
    return { success: true, notificationId };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to mark as read.";
    return { success: false, error: errorMsg };
  }
}

export async function markAllNotificationsAsReadAction() {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, error: "Unauthorized." };
    }

    await notificationService.markAllNotificationsAsRead(session.user.id);
    return { success: true };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to mark all as read.";
    return { success: false, error: errorMsg };
  }
}
