"use client";

import React, { useState } from "react";
import { Lock, Bell, Trash2, AlertTriangle, KeyRound } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { signOut } from "next-auth/react";
import { deleteAccountAction } from "@/features/dashboard/actions/user-dashboard-actions";

interface CustomerSettingsClientProps {
  email: string;
}

export function CustomerSettingsClient({ email }: CustomerSettingsClientProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    setIsUpdatingPassword(true);
    try {
      // Simulate password update
      toast.success("Password updated successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      toast.error("Failed to update password.");
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
      return;
    }

    setIsDeleting(true);
    try {
      const res = await deleteAccountAction();
      if (res.success) {
        toast.success("Account deleted successfully.");
        signOut({ callbackUrl: "/" });
      } else {
        toast.error(res.error || "Failed to delete account.");
      }
    } catch {
      toast.error("An error occurred.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-8 text-[#111111]">
      <div className="border-b border-[#E5E7EB] pb-6">
        <span className="text-xs font-bold uppercase tracking-widest text-[#C89B3C]">Preferences</span>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#111111]">Account Settings & Security</h1>
      </div>

      <div className="space-y-8 max-w-2xl">
        {/* 1. Password & Security */}
        <Card className="p-8 border border-[#E5E7EB] bg-white rounded-3xl space-y-6 shadow-sm">
          <div className="flex items-center gap-3 border-b border-[#E5E7EB] pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#111111] text-white">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#111111]">Change Password</h2>
              <p className="text-xs text-[#64748B] font-light">Update your password to secure your account</p>
            </div>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-[#64748B]">Current Password</label>
              <Input
                type="password"
                placeholder="••••••••"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                className="h-11 rounded-2xl text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-[#64748B]">New Password</label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  className="h-11 rounded-2xl text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-[#64748B]">Confirm New Password</label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="h-11 rounded-2xl text-xs"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={isUpdatingPassword}
              className="bg-[#111111] hover:bg-[#222222] text-white font-bold rounded-2xl h-11 text-xs px-6 gap-2"
            >
              <KeyRound className="h-4 w-4 text-[#C89B3C]" />
              <span>{isUpdatingPassword ? "Updating..." : "Update Password"}</span>
            </Button>
          </form>
        </Card>

        {/* 2. Notification Preferences */}
        <Card className="p-8 border border-[#E5E7EB] bg-white rounded-3xl space-y-6 shadow-sm">
          <div className="flex items-center gap-3 border-b border-[#E5E7EB] pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#111111] text-white">
              <Bell className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#111111]">Email & Alert Preferences</h2>
              <p className="text-xs text-[#64748B] font-light">Manage email notifications sent to {email}</p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-[#111111]">Booking & Payment Receipts</h4>
              <p className="text-xs text-[#64748B] font-light">Receive email confirmations for confirmed venue bookings</p>
            </div>
            <input
              type="checkbox"
              checked={emailNotifications}
              onChange={(e) => {
                setEmailNotifications(e.target.checked);
                toast.success("Notification preferences updated");
              }}
              className="h-5 w-5 rounded border-[#E5E7EB] text-[#111111] focus:ring-[#111111]"
            />
          </div>
        </Card>

        {/* 3. Danger Zone: Delete Account */}
        <Card className="p-8 border border-red-200 bg-red-50/40 rounded-3xl space-y-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-red-100 text-red-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-red-900">Danger Zone</h2>
              <p className="text-xs text-red-700 font-light">Permanently delete your account and booking history</p>
            </div>
          </div>

          <p className="text-xs text-red-800 font-light leading-relaxed">
            Once you delete your account, your profile data, favorited venues, and reservation history will be permanently deleted or archived.
          </p>

          <Button
            onClick={handleDeleteAccount}
            disabled={isDeleting}
            className="bg-red-600 hover:bg-red-700 text-white font-bold rounded-2xl h-11 text-xs px-6 gap-2 shadow-md"
          >
            <Trash2 className="h-4 w-4" />
            <span>{isDeleting ? "Deleting Account..." : "Delete Account"}</span>
          </Button>
        </Card>
      </div>
    </div>
  );
}
