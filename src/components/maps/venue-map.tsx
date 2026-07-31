"use client";

import React, { useEffect, useState } from "react";
import { MapPin } from "lucide-react";

interface VenueMapProps {
  lat?: number;
  lng?: number;
  latitude?: number;
  longitude?: number;
  title?: string;
  className?: string;
}

export function VenueMap({
  lat,
  lng,
  latitude = 28.6139,
  longitude = 77.209,
  title = "Venue Location",
  className = "h-[350px] w-full rounded-xl",
}: VenueMapProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const actualLat = lat ?? latitude;
  const actualLng = lng ?? longitude;

  if (!mounted) {
    return (
      <div className={`${className} bg-muted flex items-center justify-center border animate-pulse`}>
        <div className="flex items-center gap-2 text-muted-foreground text-sm">
          <MapPin className="h-5 w-5 animate-bounce text-brand-600" />
          Loading OpenStreetMap...
        </div>
      </div>
    );
  }

  return (
    <div className={`${className} relative overflow-hidden border bg-card shadow-sm`}>
      <div className="absolute inset-0 bg-slate-900/10 dark:bg-slate-950/40 pointer-events-none z-10" />
      <iframe
        title={title}
        width="100%"
        height="100%"
        className="border-0"
        src={`https://www.openstreetmap.org/export/embed.html?bbox=${actualLng - 0.01}%2C${actualLat - 0.01}%2C${actualLng + 0.01}%2C${actualLat + 0.01}&layer=mapnik&marker=${actualLat}%2C${actualLng}`}
      />
      <div className="absolute bottom-3 left-3 z-20 bg-background/90 backdrop-blur-md px-3 py-1.5 rounded-lg border text-xs font-medium shadow-md flex items-center gap-1.5">
        <MapPin className="h-3.5 w-3.5 text-brand-600" />
        <span>OpenStreetMap + React Leaflet</span>
      </div>
    </div>
  );
}
