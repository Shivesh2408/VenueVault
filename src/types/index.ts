export type UserRole = "USER" | "VENUE_OWNER" | "ADMIN";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  image?: string;
  createdAt: string;
}

export type VenueCategory = "SPORTS" | "COMMUNITY_HALL" | "MEETING_ROOM" | "EVENT_SPACE";

export interface Venue {
  id: string;
  title: string;
  description: string;
  category: VenueCategory;
  address: string;
  city: string;
  pricePerHour: number;
  capacity: number;
  rating: number;
  reviewCount: number;
  images: string[];
  amenities: string[];
  lat: number;
  lng: number;
  ownerId: string;
  isFeatured?: boolean;
}

export interface Booking {
  id: string;
  venueId: string;
  userId: string;
  date: string;
  startTime: string;
  endTime: string;
  totalPrice: number;
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";
  createdAt: string;
}
