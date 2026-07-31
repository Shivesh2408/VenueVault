import { db } from "@/lib/db";

export const userDashboardService = {
  async getUserDashboardStats(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      upcomingBookings,
      completedBookings,
      totalBookings,
      favoritesCount,
      unreadNotificationsCount,
      userBookings,
    ] = await Promise.all([
      db.booking.count({
        where: {
          userId,
          status: { in: ["PENDING", "CONFIRMED"] },
          bookingDate: { gte: today },
        },
      }),
      db.booking.count({
        where: {
          userId,
          OR: [
            { status: "COMPLETED" },
            { status: "CONFIRMED", bookingDate: { lt: today } },
          ],
        },
      }),
      db.booking.count({
        where: { userId },
      }),
      db.favorite.count({
        where: { userId },
      }),
      db.notification.count({
        where: { userId, isRead: false },
      }),
      db.booking.findMany({
        where: {
          userId,
          status: { in: ["PENDING", "CONFIRMED", "COMPLETED"] },
        },
        select: {
          startTime: true,
          endTime: true,
        },
      }),
    ]);

    // Calculate total hours booked
    let totalHoursBooked = 0;
    for (const b of userBookings) {
      const diffMs = new Date(b.endTime).getTime() - new Date(b.startTime).getTime();
      const hours = diffMs / (1000 * 60 * 60);
      if (hours > 0) {
        totalHoursBooked += Math.round(hours);
      }
    }

    return {
      upcomingBookings,
      completedBookings,
      totalBookings,
      favoritesCount,
      unreadNotificationsCount,
      totalHoursBooked,
    };
  },

  async getUserBookings(userId: string) {
    const bookings = await db.booking.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: {
        venue: {
          include: {
            images: { take: 1 },
          },
        },
        payment: true,
      },
    });

    return bookings.map((b) => ({
      id: b.id,
      bookingNumber: b.bookingNumber,
      venueId: b.venueId,
      venueTitle: b.venue.title,
      venueAddress: `${b.venue.address}, ${b.venue.city}`,
      coverImage: b.venue.images[0]?.imageUrl || "/images/venues/venue-1.jpg",
      bookingDate: b.bookingDate.toISOString(),
      startTime: b.startTime.toISOString(),
      endTime: b.endTime.toISOString(),
      guestCount: b.guestCount,
      totalAmount: Number(b.totalAmount),
      status: b.status,
      paymentStatus: b.paymentStatus,
      paymentMethod: b.payment?.provider || "RAZORPAY",
      transactionId: b.payment?.transactionId || null,
      createdAt: b.createdAt.toISOString(),
    }));
  },

  async getUserFavorites(userId: string) {
    const favorites = await db.favorite.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: {
        venue: {
          include: {
            images: { take: 1 },
            categories: { include: { category: true } },
          },
        },
      },
    });

    return favorites.map((f) => ({
      venueId: f.venue.id,
      title: f.venue.title,
      slug: f.venue.slug,
      city: f.venue.city,
      country: f.venue.country,
      hourlyPrice: Number(f.venue.hourlyPrice),
      capacity: f.venue.capacity,
      averageRating: f.venue.averageRating,
      totalReviews: f.venue.totalReviews,
      coverImage: f.venue.images[0]?.imageUrl || "/images/venues/venue-1.jpg",
      categoryName: f.venue.categories[0]?.category.name || "Venue",
      createdAt: f.createdAt.toISOString(),
    }));
  },

  async getUserPayments(userId: string) {
    const bookingsWithPayments = await db.booking.findMany({
      where: {
        userId,
        paymentStatus: { in: ["PAID", "PENDING", "REFUNDED", "FAILED"] },
      },
      orderBy: { createdAt: "desc" },
      include: {
        venue: { select: { title: true } },
        payment: true,
      },
    });

    return bookingsWithPayments.map((b) => ({
      id: b.payment?.id || b.id,
      bookingId: b.id,
      bookingNumber: b.bookingNumber,
      venueTitle: b.venue.title,
      transactionId: b.payment?.transactionId || `TXN-${b.bookingNumber}`,
      amount: Number(b.totalAmount),
      provider: b.payment?.provider || "RAZORPAY",
      paymentStatus: b.paymentStatus,
      createdAt: (b.payment?.createdAt || b.createdAt).toISOString(),
    }));
  },

  async getUserNotifications(userId: string) {
    const notifications = await db.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return notifications.map((n) => ({
      id: n.id,
      title: n.title,
      message: n.message,
      isRead: n.isRead,
      createdAt: n.createdAt.toISOString(),
    }));
  },

  async getUserProfile(userId: string) {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        image: true,
        role: true,
        createdAt: true,
      },
    });

    return user;
  },
};
