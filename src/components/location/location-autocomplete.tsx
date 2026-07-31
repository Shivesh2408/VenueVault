"use client";

import React, { useState, useEffect, useRef } from "react";
import { Search, MapPin, Loader2, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { searchLocationAction } from "@/features/venue/actions/location-actions";
import { LocationIQResult } from "@/services/location.service";

export interface SelectedLocation {
  address: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  landmark: string;
  latitude: number;
  longitude: number;
}

interface LocationAutocompleteProps {
  onSelectLocation: (loc: SelectedLocation) => void;
  defaultValue?: string;
}

export function LocationAutocomplete({
  onSelectLocation,
  defaultValue = "",
}: LocationAutocompleteProps) {
  const [query, setQuery] = useState(defaultValue);
  const [suggestions, setSuggestions] = useState<LocationIQResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = setTimeout(async () => {
      if (query.trim().length >= 3) {
        setIsLoading(true);
        const res = await searchLocationAction(query);
        if (res.success) {
          setSuggestions(res.results || []);
          setIsOpen(true);
        }
        setIsLoading(false);
      } else {
        setSuggestions([]);
        setIsOpen(false);
      }
    }, 350);

    return () => clearTimeout(handler);
  }, [query]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (item: LocationIQResult) => {
    const addr = item.address || {};
    const street = addr.road ? `${addr.road}${addr.suburb ? ", " + addr.suburb : ""}` : item.display_name.split(",")[0];
    const city = addr.city || addr.town || addr.village || "New York";
    const state = addr.state || "NY";
    const country = addr.country || "USA";
    const pincode = addr.postcode || "10001";
    const latitude = parseFloat(item.lat);
    const longitude = parseFloat(item.lon);

    setQuery(item.display_name);
    setIsOpen(false);

    onSelectLocation({
      address: street,
      city,
      state,
      country,
      pincode,
      landmark: item.display_name.split(",").slice(0, 2).join(","),
      latitude,
      longitude,
    });
  };

  return (
    <div ref={wrapperRef} className="relative w-full text-[#111111]">
      <div className="relative">
        <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#C89B3C]" />
        <Input
          type="text"
          placeholder="Search street address, city, landmark with LocationIQ..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => suggestions.length > 0 && setIsOpen(true)}
          className="pl-10 pr-10 rounded-2xl h-11 text-xs border-[#E5E7EB] bg-white focus:ring-1 focus:ring-[#111111]"
        />
        {isLoading && (
          <Loader2 className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-[#64748B]" />
        )}
      </div>

      {isOpen && suggestions.length > 0 && (
        <div className="absolute left-0 right-0 top-12 z-50 rounded-2xl border border-[#E5E7EB] bg-white shadow-xl max-h-60 overflow-y-auto p-2 space-y-1">
          {suggestions.map((item) => (
            <button
              key={item.place_id}
              type="button"
              onClick={() => handleSelect(item)}
              className="w-full text-left p-3 rounded-xl hover:bg-[#FAFAFA] transition-colors flex items-start gap-2.5 text-xs"
            >
              <Search className="h-3.5 w-3.5 text-[#C89B3C] shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <p className="font-bold text-[#111111] truncate">{item.display_name.split(",")[0]}</p>
                <p className="text-[11px] text-[#64748B] font-light truncate">{item.display_name}</p>
                <span className="text-[9px] font-mono text-slate-400 block mt-0.5">
                  GIS: {item.lat}, {item.lon}
                </span>
              </div>
              <Check className="h-3.5 w-3.5 text-emerald-600 opacity-0 hover:opacity-100 shrink-0" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
