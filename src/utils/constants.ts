import { VenueCategory } from "@/types";

export const SITE_NAME = "VenueVault";
export const SITE_TAGLINE = "Discover & Book Premium Venues Anywhere";

export const VENUE_CATEGORIES: { label: string; value: VenueCategory; description: string; icon: string }[] = [
  {
    label: "Sports Venues",
    value: "SPORTS",
    description: "Turfs, badminton courts, basketball spaces & swimming pools",
    icon: "Trophy",
  },
  {
    label: "Community Halls",
    value: "COMMUNITY_HALL",
    description: "Spacious halls for weddings, gatherings & cultural events",
    icon: "Users",
  },
  {
    label: "Meeting Rooms",
    value: "MEETING_ROOM",
    description: "Equipped conference rooms, boardrooms & coworking pods",
    icon: "Briefcase",
  },
  {
    label: "Event Spaces",
    value: "EVENT_SPACE",
    description: "Banquet halls, rooftop terraces & party auditoriums",
    icon: "Sparkles",
  },
];

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Browse Venues", href: "/venues" },
  { label: "List Venue", href: "/owner/dashboard" },
];
