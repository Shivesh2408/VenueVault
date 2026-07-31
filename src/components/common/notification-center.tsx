"use client";

import React, { useState, useEffect, useRef } from "react";
import { Bell, CheckCheck, Info, CheckCircle2, XCircle, DollarSign, Star } from "lucide-react";
import {
  getUserNotificationsAction,
  markNotificationAsReadAction,
  markAllNotificationsAsReadAction,
} from "@/features/notification/actions/notification-actions";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = async () => {
    const res = await getUserNotificationsAction();
    if (res.success) {
      setNotifications(res.notifications || []);
      setUnreadCount(res.unreadCount || 0);
    }
  };

  useEffect(() => {
    fetchNotifications();

    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarkAsRead = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
    setUnreadCount((prev) => Math.max(prev - 1, 0));
    await markNotificationAsReadAction(id);
  };

  const handleMarkAllAsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    await markAllNotificationsAsReadAction();
  };

  const getIconForTitle = (title: string) => {
    if (title.toLowerCase().includes("confirmed") || title.toLowerCase().includes("approved")) {
      return <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />;
    }
    if (title.toLowerCase().includes("cancelled") || title.toLowerCase().includes("rejected")) {
      return <XCircle className="h-4 w-4 text-red-600 shrink-0" />;
    }
    if (title.toLowerCase().includes("payment") || title.toLowerCase().includes("received")) {
      return <DollarSign className="h-4 w-4 text-[#C89B3C] shrink-0" />;
    }
    if (title.toLowerCase().includes("review")) {
      return <Star className="h-4 w-4 text-amber-500 shrink-0" />;
    }
    return <Info className="h-4 w-4 text-blue-600 shrink-0" />;
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#111111] hover:bg-[#FAFAFA] transition-all shadow-sm"
        aria-label="In-App Notifications"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[9px] font-extrabold text-white animate-pulse">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-80 sm:w-96 z-50 bg-white rounded-3xl border border-[#E5E7EB] shadow-2xl overflow-hidden text-[#111111] animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between p-4 border-b border-[#E5E7EB] bg-[#FAFAFA]">
            <div className="flex items-center gap-2">
              <h4 className="font-extrabold text-sm text-[#111111]">In-App Notifications</h4>
              {unreadCount > 0 && (
                <span className="text-[10px] font-bold text-white bg-[#111111] px-2 py-0.5 rounded-full">
                  {unreadCount} New
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllAsRead}
                className="text-[11px] font-bold text-[#64748B] hover:text-[#111111] flex items-center gap-1"
              >
                <CheckCheck className="h-3.5 w-3.5 text-emerald-600" /> Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-[#E5E7EB]">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#64748B] font-light">
                No notifications yet. Activity updates will appear here!
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={(e) => !n.isRead && handleMarkAsRead(n.id, e)}
                  className={`p-4 flex items-start gap-3 transition-colors cursor-pointer ${
                    n.isRead ? "bg-white opacity-70" : "bg-amber-50/40 font-medium"
                  } hover:bg-[#FAFAFA]`}
                >
                  {getIconForTitle(n.title)}
                  <div className="flex-1 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <h5 className="text-xs font-bold text-[#111111]">{n.title}</h5>
                      <span className="text-[9px] text-[#64748B]">
                        {new Date(n.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#64748B] line-clamp-2 leading-relaxed font-light">
                      {n.message}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
