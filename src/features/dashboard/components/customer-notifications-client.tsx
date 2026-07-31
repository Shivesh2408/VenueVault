"use client";

import React, { useState } from "react";
import { Bell, Check, CheckCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { markNotificationReadAction, clearAllNotificationsAction } from "@/features/dashboard/actions/user-dashboard-actions";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface CustomerNotificationsClientProps {
  notifications: NotificationItem[];
}

export function CustomerNotificationsClient({ notifications: initialNotifications }: CustomerNotificationsClientProps) {
  const [notifications, setNotifications] = useState(initialNotifications);

  const handleMarkRead = async (id: string) => {
    try {
      const res = await markNotificationReadAction(id);
      if (res.success) {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
        );
        toast.success("Notification marked as read");
      }
    } catch {
      toast.error("Failed to update notification");
    }
  };

  const handleClearAll = async () => {
    try {
      const res = await clearAllNotificationsAction();
      if (res.success) {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        toast.success("All notifications marked as read!");
      }
    } catch {
      toast.error("Failed to clear notifications");
    }
  };

  return (
    <div className="space-y-8 text-[#111111]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E7EB] pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#C89B3C]">Activity</span>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#111111]">Notifications ({notifications.length})</h1>
        </div>

        {notifications.length > 0 && (
          <Button onClick={handleClearAll} variant="outline" className="rounded-2xl text-xs font-bold gap-2">
            <CheckCheck className="h-4 w-4 text-[#C89B3C]" /> Mark All as Read
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <Card className="p-12 text-center border border-[#E5E7EB] bg-white rounded-3xl space-y-3 shadow-sm">
          <Bell className="h-10 w-10 text-[#64748B] mx-auto" />
          <h2 className="text-xl font-bold text-[#111111]">No Notifications</h2>
          <p className="text-xs text-[#64748B] font-light">Updates on your bookings, payment receipts, and venue confirmations will appear here.</p>
        </Card>
      ) : (
        <div className="space-y-4 max-w-3xl">
          {notifications.map((n) => (
            <Card
              key={n.id}
              className={`p-6 border rounded-3xl transition-all flex items-start justify-between gap-4 ${
                n.isRead ? "bg-white border-[#E5E7EB]" : "bg-amber-50/40 border-amber-200 shadow-md"
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-sm text-[#111111]">{n.title}</h3>
                  {!n.isRead && (
                    <span className="h-2 w-2 rounded-full bg-[#C89B3C]" />
                  )}
                </div>
                <p className="text-xs text-[#64748B] font-light leading-relaxed">{n.message}</p>
                <span className="text-[10px] text-[#64748B] block pt-1">{new Date(n.createdAt).toLocaleString()}</span>
              </div>

              {!n.isRead && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleMarkRead(n.id)}
                  className="rounded-xl text-xs h-8 px-2.5 hover:bg-white"
                >
                  <Check className="h-4 w-4 text-emerald-600" />
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
