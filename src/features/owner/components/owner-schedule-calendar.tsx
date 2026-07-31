"use client";

import React, { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import {
  Clock,
  Ban,
  CheckCircle2,
  Save,
  Loader2,
  Building2,
  Lock,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  getVenueAvailabilityAction,
  blockVenueSlotAction,
} from "@/features/venue/actions/availability-actions";

interface VenueSlotItem {
  time: string;
  isAvailable: boolean;
  reason?: "BOOKED" | "CLOSED" | "MAINTENANCE";
}

interface VenueAvailabilityData {
  venueId: string;
  date: string;
  dayOfWeek: string;
  isClosed: boolean;
  openTime: string;
  closeTime: string;
  slots: VenueSlotItem[];
  bookings: Array<{
    id: string;
    bookingNumber: string;
    startTime: string;
    endTime: string;
    status: string;
    reason?: string;
  }>;
}

interface OwnerScheduleCalendarProps {
  venues: Array<{ id: string; title: string }>;
}

export function OwnerScheduleCalendar({ venues }: OwnerScheduleCalendarProps) {
  const [selectedVenueId, setSelectedVenueId] = useState(venues[0]?.id || "");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [availability, setAvailability] = useState<VenueAvailabilityData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Block slot form
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("12:00");
  const [blockReason, setBlockReason] = useState("MAINTENANCE");
  const [isBlocking, setIsBlocking] = useState(false);

  const fetchAvailability = useCallback(async () => {
    if (!selectedVenueId || !selectedDate) return;
    setIsLoading(true);

    try {
      // 1. Try REST API Endpoint first (HMR hash immune)
      const apiRes = await fetch(`/api/venues/availability?venueId=${encodeURIComponent(selectedVenueId)}&date=${encodeURIComponent(selectedDate)}`);
      const res = await apiRes.json().catch(() => null);

      if (apiRes.ok && res && res.success) {
        setAvailability(res as unknown as VenueAvailabilityData);
      } else {
        // 2. Fallback to Server Action getVenueAvailabilityAction
        const actionRes = await getVenueAvailabilityAction(selectedVenueId, selectedDate);
        if (actionRes && actionRes.success) {
          setAvailability(actionRes as unknown as VenueAvailabilityData);
        } else {
          toast.error(actionRes?.error || res?.error || "Failed to load schedule");
        }
      }
    } catch (err: unknown) {
      console.error("fetchAvailability Exception:", err);
    } finally {
      setIsLoading(false);
    }
  }, [selectedVenueId, selectedDate]);

  useEffect(() => {
    fetchAvailability();
  }, [fetchAvailability]);

  const handleBlockSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVenueId) return;
    setIsBlocking(true);
    try {
      const res = await blockVenueSlotAction(
        selectedVenueId,
        selectedDate,
        startTime,
        endTime,
        blockReason
      );
      if (res && res.success) {
        toast.success(`Blocked slot from ${startTime} to ${endTime} (${blockReason})`);
        fetchAvailability();
      } else {
        toast.error(res?.error || "Failed to block slot");
      }
    } catch (err: unknown) {
      console.error("handleBlockSlot Exception:", err);
      toast.error("Failed to block slot.");
    } finally {
      setIsBlocking(false);
    }
  };

  if (venues.length === 0) {
    return (
      <Card className="p-8 text-center border border-[#E5E7EB] bg-white rounded-3xl">
        <Building2 className="h-10 w-10 text-[#64748B] mx-auto mb-3" />
        <h3 className="text-lg font-bold">No Venues Found</h3>
        <p className="text-xs text-[#64748B] mt-1 font-light">Create a venue first to manage availability & schedule.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-8 text-[#111111]">
      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-[#E5E7EB] shadow-sm">
        <div className="space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#C89B3C]">Schedule Control</span>
          <h2 className="text-xl font-bold tracking-tight">Database-Driven Availability Calendar</h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="space-y-1">
            <Label className="text-[10px] uppercase font-bold text-[#64748B]">Select Venue</Label>
            <select
              value={selectedVenueId}
              onChange={(e) => setSelectedVenueId(e.target.value)}
              className="h-10 px-3 text-xs font-semibold rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA]"
            >
              {venues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <Label className="text-[10px] uppercase font-bold text-[#64748B]">Target Date</Label>
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="h-10 text-xs rounded-2xl border-[#E5E7EB] bg-[#FAFAFA]"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Time Slots Grid */}
        <Card className="lg:col-span-2 p-6 border border-[#E5E7EB] bg-white rounded-3xl shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
            <div>
              <h3 className="text-base font-bold text-[#111111] flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#C89B3C]" /> Hourly Slots for {selectedDate} ({availability?.dayOfWeek || ""})
              </h3>
              <p className="text-xs text-[#64748B] font-light mt-0.5">
                Operating Schedule: {availability?.isClosed ? "CLOSED TODAY" : `${availability?.openTime || "08:00"} - ${availability?.closeTime || "22:00"}`}
              </p>
            </div>
            {isLoading && <Loader2 className="h-4 w-4 animate-spin text-[#111111]" />}
          </div>

          {availability && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {availability.slots.map((slot: VenueSlotItem) => (
                <div
                  key={slot.time}
                  className={`p-3.5 rounded-2xl border flex flex-col justify-between text-xs transition-all ${
                    slot.isAvailable
                      ? "border-emerald-200 bg-emerald-50/50 text-emerald-950"
                      : slot.reason === "MAINTENANCE"
                      ? "border-amber-200 bg-amber-50 text-amber-900"
                      : slot.reason === "CLOSED"
                      ? "border-slate-200 bg-slate-100 text-slate-500"
                      : "border-red-200 bg-red-50 text-red-950"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold">{slot.time}</span>
                    {slot.isAvailable ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-red-600" />
                    )}
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider mt-2">
                    {slot.isAvailable ? "Available" : slot.reason}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Block Time Slot Form */}
        <Card className="p-6 border border-[#E5E7EB] bg-white rounded-3xl shadow-sm space-y-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#111111] flex items-center gap-2">
              <Ban className="h-4 w-4 text-red-600" /> Block Date / Time Slot
            </h3>
            <p className="text-xs text-[#64748B] font-light">Block slots for maintenance, holidays, or private events.</p>
          </div>

          <form onSubmit={handleBlockSlot} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold uppercase tracking-wider text-[#111111]">Start Time</Label>
              <Input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="rounded-2xl h-10 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold uppercase tracking-wider text-[#111111]">End Time</Label>
              <Input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="rounded-2xl h-10 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold uppercase tracking-wider text-[#111111]">Reason</Label>
              <select
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                className="w-full h-10 px-3 text-xs font-semibold rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA]"
              >
                <option value="MAINTENANCE">Maintenance</option>
                <option value="HOLIDAY">Holiday / Closed</option>
                <option value="PRIVATE_EVENT">Private Event</option>
                <option value="OWNER_RESERVATION">Owner Reservation</option>
              </select>
            </div>

            <Button
              type="submit"
              disabled={isBlocking}
              className="w-full bg-[#111111] hover:bg-[#222222] text-white font-bold rounded-2xl h-10 text-xs gap-2"
            >
              {isBlocking ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Block Selected Slot Now
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
