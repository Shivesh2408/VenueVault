export interface LocationIQResult {
  place_id: string;
  display_name: string;
  lat: string;
  lon: string;
  address?: {
    road?: string;
    suburb?: string;
    city?: string;
    town?: string;
    village?: string;
    state?: string;
    postcode?: string;
    country?: string;
  };
}

export const locationService = {
  async autocomplete(query: string): Promise<LocationIQResult[]> {
    if (!query || query.trim().length < 2) return [];

    const apiKey = process.env.LOCATIONIQ_API_KEY || "";
    const url = `https://api.locationiq.com/v1/autocomplete?key=${apiKey}&q=${encodeURIComponent(query)}&limit=5&dedupe=1`;

    try {
      const res = await fetch(url);
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data) ? data : [];
    } catch (err: unknown) {
      console.error("LocationIQ API Error:", err);
      return [];
    }
  },
};
