import { db } from "@/lib/db";
import { CreateVenueInput } from "@/features/venue/schemas/venue-schema";
import { Prisma, VenueStatus } from "@prisma/client";

export interface GetVenuesParams {
  search?: string;
  category?: string;
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  minCapacity?: number;
  minRating?: number;
  amenities?: string[];
  isVerified?: boolean;
  date?: string;
  startTime?: string;
  endTime?: string;
  sortBy?: "newest" | "price_asc" | "price_desc" | "rating" | "popular";
  page?: number;
  limit?: number;
}

export const venueService = {
  async createVenue(ownerId: string, input: CreateVenueInput) {
    console.log("----------------------------------------");
    console.log("venueService.createVenue ownerId:", ownerId);
    console.log("venueService.createVenue input:", input);
    console.log("----------------------------------------");

    const {
      title,
      description,
      address,
      city,
      state,
      country,
      contactEmail,
      contactPhone,
      hourlyPrice,
      capacity,
      latitude,
      longitude,
      categoryIds = [],
      amenityIds = [],
      rules = [],
      images = [],
      operatingHours = [],
      status = "PUBLISHED",
    } = input;

    // 1. Ensure all categories exist in database
    const validCategoryIds: string[] = [];
    for (const catId of categoryIds) {
      let existing = await db.category.findFirst({
        where: { OR: [{ id: catId }, { name: catId }, { slug: catId }] },
      });
      if (!existing) {
        const slug = catId.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        const name = catId.startsWith("cat-") ? catId.replace("cat-", "").replace("-", " ") : catId;
        existing = await db.category.create({
          data: {
            id: catId.startsWith("cat-") ? catId : `cat-${slug}`,
            name: name.charAt(0).toUpperCase() + name.slice(1),
            slug,
          },
        });
      }
      validCategoryIds.push(existing.id);
    }

    // 2. Ensure all amenities exist in database
    const validAmenityIds: string[] = [];
    for (const amId of amenityIds) {
      let existing = await db.amenity.findFirst({
        where: { OR: [{ id: amId }, { name: amId }] },
      });
      if (!existing) {
        const name = amId.startsWith("am-") ? amId.replace("am-", "").replace("-", " ") : amId;
        existing = await db.amenity.create({
          data: {
            id: amId.startsWith("am-") ? amId : `am-${amId.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
            name: name.charAt(0).toUpperCase() + name.slice(1),
          },
        });
      }
      validAmenityIds.push(existing.id);
    }

    const slugBase = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
    const slug = `${slugBase}-${Date.now().toString().slice(-4)}`;

    const prismaPayload = {
      ownerId,
      title,
      slug,
      description,
      address,
      city,
      state,
      country,
      contactEmail: contactEmail || null,
      contactPhone: contactPhone || null,
      hourlyPrice: new Prisma.Decimal(hourlyPrice),
      capacity: Number(capacity),
      latitude: new Prisma.Decimal(latitude),
      longitude: new Prisma.Decimal(longitude),
      status: status as VenueStatus,
      categories: {
        create: validCategoryIds.map((categoryId) => ({
          category: { connect: { id: categoryId } },
        })),
      },
      amenities: {
        create: validAmenityIds.map((amenityId) => ({
          amenity: { connect: { id: amenityId } },
        })),
      },
      images: {
        create: images.map((imageUrl, index) => ({
          imageUrl,
          isPrimary: index === 0,
        })),
      },
      rules: {
        create: rules.filter((r) => r.trim() !== "").map((rule) => ({ rule })),
      },
      operatingHours: {
        create: operatingHours.map((oh) => ({
          dayOfWeek: oh.dayOfWeek,
          openTime: oh.openTime,
          closeTime: oh.closeTime,
          isClosed: oh.isClosed,
        })),
      },
    };

    console.log("Prisma venue.create payload:", JSON.stringify(prismaPayload, null, 2));

    const newVenue = await db.venue.create({
      data: prismaPayload,
      include: {
        categories: true,
        amenities: true,
        images: true,
        operatingHours: true,
        rules: true,
      },
    });

    console.log("Prisma created venue response:", newVenue);
    return newVenue;
  },

  async updateVenue(venueId: string, ownerId: string, input: Partial<CreateVenueInput>) {
    const venue = await db.venue.findUnique({ where: { id: venueId } });
    if (!venue || (venue.ownerId !== ownerId && ownerId !== "ADMIN")) {
      throw new Error("Venue not found or unauthorized.");
    }

    const dataToUpdate: Prisma.VenueUpdateInput = {};

    if (input.title) dataToUpdate.title = input.title;
    if (input.description) dataToUpdate.description = input.description;
    if (input.address) dataToUpdate.address = input.address;
    if (input.city) dataToUpdate.city = input.city;
    if (input.state) dataToUpdate.state = input.state;
    if (input.country) dataToUpdate.country = input.country;
    if (input.contactEmail !== undefined) dataToUpdate.contactEmail = input.contactEmail;
    if (input.contactPhone !== undefined) dataToUpdate.contactPhone = input.contactPhone;
    if (input.hourlyPrice !== undefined) dataToUpdate.hourlyPrice = new Prisma.Decimal(input.hourlyPrice);
    if (input.capacity !== undefined) dataToUpdate.capacity = input.capacity;
    if (input.latitude !== undefined) dataToUpdate.latitude = new Prisma.Decimal(input.latitude);
    if (input.longitude !== undefined) dataToUpdate.longitude = new Prisma.Decimal(input.longitude);
    if (input.status) dataToUpdate.status = input.status as VenueStatus;

    if (input.images && input.images.length > 0) {
      await db.venueImage.deleteMany({ where: { venueId } });
      dataToUpdate.images = {
        create: input.images.map((imageUrl, index) => ({
          imageUrl,
          isPrimary: index === 0,
        })),
      };
    }

    return await db.venue.update({
      where: { id: venueId },
      data: dataToUpdate,
      include: {
        images: true,
        categories: { include: { category: true } },
        amenities: { include: { amenity: true } },
      },
    });
  },

  async updateVenueStatus(venueId: string, status: VenueStatus) {
    return await db.venue.update({
      where: { id: venueId },
      data: { status },
    });
  },

  async deleteVenue(venueId: string, ownerId: string) {
    const venue = await db.venue.findUnique({ where: { id: venueId } });
    if (!venue || (venue.ownerId !== ownerId && ownerId !== "ADMIN")) {
      throw new Error("Venue not found or unauthorized.");
    }

    return await db.venue.update({
      where: { id: venueId },
      data: { deletedAt: new Date(), status: "ARCHIVED" },
    });
  },

  async getOwnerVenues(ownerId: string) {
    const venues = await db.venue.findMany({
      where: {
        ownerId,
        deletedAt: null,
      },
      orderBy: { createdAt: "desc" },
      include: {
        images: true,
        categories: { include: { category: true } },
        bookings: { select: { id: true, totalAmount: true } },
      },
    });

    return venues.map((v) => ({
      id: v.id,
      title: v.title,
      slug: v.slug,
      city: v.city,
      country: v.country,
      hourlyPrice: Number(v.hourlyPrice),
      capacity: v.capacity,
      status: v.status,
      coverImage: v.images.find((img) => img.isPrimary)?.imageUrl || v.images[0]?.imageUrl || "/images/venues/venue-1.jpg",
      images: v.images,
      totalBookings: v.bookings.length,
      revenue: v.bookings.reduce((sum, b) => sum + Number(b.totalAmount), 0),
    }));
  },

  async getVenues(params: GetVenuesParams) {
    const {
      search,
      category,
      city,
      minPrice,
      maxPrice,
      minCapacity,
      minRating,
      amenities,
      isVerified,
      date,
      startTime,
      endTime,
      sortBy = "newest",
      page = 1,
      limit = 9,
    } = params;

    const where: Prisma.VenueWhereInput = {
      status: "PUBLISHED",
      deletedAt: null,
    };

    if (search && search.trim() !== "") {
      const query = search.trim();
      where.OR = [
        { title: { contains: query, mode: "insensitive" } },
        { description: { contains: query, mode: "insensitive" } },
        { city: { contains: query, mode: "insensitive" } },
        { address: { contains: query, mode: "insensitive" } },
        { state: { contains: query, mode: "insensitive" } },
      ];
    }

    if (city && city.trim() !== "") {
      where.city = { equals: city.trim(), mode: "insensitive" };
    }

    if (category && category.trim() !== "") {
      where.categories = {
        some: {
          category: {
            OR: [
              { id: category },
              { name: { contains: category, mode: "insensitive" } },
              { slug: { contains: category, mode: "insensitive" } },
            ],
          },
        },
      };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.hourlyPrice = {};
      if (minPrice !== undefined) where.hourlyPrice.gte = new Prisma.Decimal(minPrice);
      if (maxPrice !== undefined) where.hourlyPrice.lte = new Prisma.Decimal(maxPrice);
    }

    if (minCapacity !== undefined) {
      where.capacity = { gte: minCapacity };
    }

    if (minRating !== undefined) {
      where.averageRating = { gte: minRating };
    }

    if (isVerified) {
      where.owner = { isVerified: true };
    }

    if (amenities && amenities.length > 0) {
      where.amenities = {
        some: {
          amenity: {
            name: { in: amenities },
          },
        },
      };
    }

    if (date && startTime && endTime) {
      const dateStr = date.split("T")[0];
      const startDateTime = new Date(`${dateStr}T${startTime}:00.000Z`);
      const endDateTime = new Date(`${dateStr}T${endTime}:00.000Z`);
      const parsedBookingDate = new Date(`${dateStr}T00:00:00.000Z`);

      where.NOT = {
        bookings: {
          some: {
            bookingDate: parsedBookingDate,
            status: { in: ["PENDING", "CONFIRMED"] },
            AND: [
              { startTime: { lt: endDateTime } },
              { endTime: { gt: startDateTime } },
            ],
          },
        },
      };
    }

    let orderBy: Prisma.VenueOrderByWithRelationInput = { createdAt: "desc" };
    if (sortBy === "price_asc") orderBy = { hourlyPrice: "asc" };
    if (sortBy === "price_desc") orderBy = { hourlyPrice: "desc" };
    if (sortBy === "rating") orderBy = { averageRating: "desc" };
    if (sortBy === "popular") orderBy = { totalReviews: "desc" };

    const skip = (page - 1) * limit;

    const [venues, total] = await Promise.all([
      db.venue.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          images: true,
          categories: {
            include: {
              category: true,
            },
          },
          amenities: {
            include: {
              amenity: true,
            },
          },
        },
      }),
      db.venue.count({ where }),
    ]);

    return {
      venues: venues.map((v) => ({
        id: v.id,
        slug: v.slug,
        title: v.title,
        description: v.description,
        address: v.address,
        city: v.city,
        state: v.state,
        country: v.country,
        hourlyPrice: Number(v.hourlyPrice),
        capacity: v.capacity,
        averageRating: v.averageRating,
        totalReviews: v.totalReviews,
        images: v.images.map((img) => img.imageUrl),
        coverImage: v.images.find((img) => img.isPrimary)?.imageUrl || v.images[0]?.imageUrl || "/images/venues/venue-1.jpg",
        categories: v.categories.map((c) => c.category.name),
        amenities: v.amenities.map((a) => a.amenity.name),
        latitude: Number(v.latitude),
        longitude: Number(v.longitude),
      })),
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    };
  },

  async getVenueById(id: string) {
    const venue = await db.venue.findUnique({
      where: { id },
      include: {
        images: true,
        categories: { include: { category: true } },
        amenities: { include: { amenity: true } },
        operatingHours: true,
        rules: true,
        owner: {
          select: { id: true, fullName: true, email: true, image: true, phone: true },
        },
        reviews: {
          include: {
            user: { select: { fullName: true, image: true } },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!venue) return null;

    return {
      ...venue,
      hourlyPrice: Number(venue.hourlyPrice),
      latitude: Number(venue.latitude),
      longitude: Number(venue.longitude),
    };
  },

  async getAvailableCategoriesAndAmenities() {
    const [categories, amenities] = await Promise.all([
      db.category.findMany({ select: { id: true, name: true } }),
      db.amenity.findMany({ select: { id: true, name: true, icon: true } }),
    ]);

    const fallbackCategories = categories.length > 0 ? categories : [
      { id: "cat-sports", name: "Sports & Turfs" },
      { id: "cat-halls", name: "Community Halls" },
      { id: "cat-meeting", name: "Meeting Suites" },
      { id: "cat-events", name: "Event Auditoriums" },
    ];

    const fallbackAmenities = amenities.length > 0 ? amenities : [
      { id: "am-wifi", name: "High-Speed Wi-Fi", icon: "Wifi" },
      { id: "am-parking", name: "Free Parking", icon: "Car" },
      { id: "am-ac", name: "Air Conditioning", icon: "Wind" },
      { id: "am-lights", name: "LED Floodlights", icon: "Sun" },
      { id: "am-sound", name: "Sound System", icon: "Volume2" },
      { id: "am-catering", name: "Catering Services", icon: "Utensils" },
    ];

    return { categories: fallbackCategories, amenities: fallbackAmenities };
  },
};
