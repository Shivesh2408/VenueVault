"use client";

import React from "react";
import { useSession } from "next-auth/react";
import { Bell, Search } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function DashboardHeader({ title }: { title: string }) {
  const { data: session } = useSession();

  const userName = session?.user?.name || session?.user?.email?.split("@")[0] || "Host Partner";
  const userImage = session?.user?.image || "";

  return (
    <header className="sticky top-0 z-30 h-[68px] bg-white/90 border-b border-[#E5E7EB] backdrop-blur-md px-6 lg:px-10 flex items-center justify-between gap-4">
      {/* Title Left Aligned */}
      <div className="flex items-center gap-3">
        <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#111111]">{title}</h1>
      </div>

      {/* Controls Right Aligned */}
      <div className="flex items-center gap-4">
        {/* Search Bar */}
        <div className="relative hidden md:block w-64 lg:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B7280]" />
          <input
            type="text"
            placeholder="Search dashboard..."
            className="w-full h-10 pl-10 pr-4 text-xs font-medium rounded-[14px] border border-[#E5E7EB] bg-[#FAFAFA] text-[#111111] focus:outline-none focus:ring-1 focus:ring-[#111111] placeholder:text-[#6B7280]"
          />
        </div>

        {/* Notification Bell */}
        <button className="relative flex h-10 w-10 items-center justify-center rounded-[14px] border border-[#E5E7EB] bg-white text-[#111111] hover:bg-[#FAFAFA] transition-colors">
          <Bell className="h-4 w-4 text-[#111111]" />
          <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-[#D4A93A]" />
        </button>

        {/* User Avatar Pill */}
        <div className="flex items-center gap-2 border-l border-[#E5E7EB] pl-4">
          <Avatar className="h-9 w-9 border border-[#E5E7EB]">
            <AvatarImage src={userImage} alt={userName} />
            <AvatarFallback className="bg-[#111111] text-white font-bold text-xs">
              {userName.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
