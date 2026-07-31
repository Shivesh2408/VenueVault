import { db } from "@/lib/db";

export const notificationService = {
  async getUserNotifications(userId: string) {
    const notifications = await db.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    const unreadCount = await db.notification.count({
      where: { userId, isRead: false },
    });

    return {
      notifications: notifications.map((n) => ({
        id: n.id,
        title: n.title,
        message: n.message,
        isRead: n.isRead,
        createdAt: n.createdAt.toISOString(),
      })),
      unreadCount,
    };
  },

  async markNotificationAsRead(notificationId: string, userId: string) {
    return await db.notification.updateMany({
      where: { id: notificationId, userId },
      data: { isRead: true },
    });
  },

  async markAllNotificationsAsRead(userId: string) {
    return await db.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  },

  async createNotification(userId: string, title: string, message: string) {
    return await db.notification.create({
      data: {
        userId,
        title,
        message,
      },
    });
  },
};
