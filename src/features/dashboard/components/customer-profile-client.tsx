"use client";

import React, { useState } from "react";
import { User, Mail, Phone, Upload, Save, Shield } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import { updateProfileAction } from "@/features/dashboard/actions/user-dashboard-actions";

interface CustomerProfileClientProps {
  profile: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    image: string;
    role: string;
    createdAt: string;
  };
}

export function CustomerProfileClient({ profile }: CustomerProfileClientProps) {
  const [fullName, setFullName] = useState(profile.fullName);
  const [phone, setPhone] = useState(profile.phone);
  const [image, setImage] = useState(profile.image);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const apiRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await apiRes.json().catch(() => null);

      if (apiRes.ok && data && data.url) {
        setImage(data.url);
        toast.success("Avatar image uploaded!");
      } else {
        toast.error(data?.message || "Failed to upload avatar image.");
      }
    } catch {
      toast.error("Avatar upload failed.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await updateProfileAction({
        fullName,
        phone,
        image,
      });

      if (res.success) {
        toast.success("Profile updated successfully!");
      } else {
        toast.error(res.error || "Failed to update profile.");
      }
    } catch {
      toast.error("An error occurred while saving profile.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8 text-[#111111]">
      <div className="border-b border-[#E5E7EB] pb-6">
        <span className="text-xs font-bold uppercase tracking-widest text-[#C89B3C]">Account</span>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#111111]">Profile & Identity</h1>
      </div>

      <Card className="p-8 border border-[#E5E7EB] bg-white rounded-3xl max-w-2xl shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Avatar Upload Header */}
          <div className="flex items-center gap-6 pb-6 border-b border-[#E5E7EB]">
            <Avatar className="h-20 w-20 border-2 border-[#111111] shadow-md">
              <AvatarImage src={image} alt={fullName} />
              <AvatarFallback className="bg-[#111111] text-white font-extrabold text-xl">
                {fullName.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="space-y-2">
              <label className="cursor-pointer inline-flex items-center gap-2 bg-[#111111] hover:bg-[#222222] text-white text-xs font-semibold px-4 py-2 rounded-2xl shadow-sm transition-colors">
                <Upload className="h-3.5 w-3.5" />
                <span>{isUploading ? "Uploading..." : "Upload New Avatar"}</span>
                <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
              </label>
              <p className="text-[11px] text-[#64748B] font-light">Supported formats: JPG, PNG, WEBP (Max 5MB)</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-[#64748B] flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-[#111111]" /> Full Name
              </label>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="h-11 rounded-2xl text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-[#64748B] flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-[#111111]" /> Email Address (Read-only)
              </label>
              <Input value={profile.email} disabled className="h-11 rounded-2xl text-xs bg-slate-100 text-slate-500 cursor-not-allowed" />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-[#64748B] flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-[#111111]" /> Contact Phone Number
              </label>
              <Input
                placeholder="+1 (555) 000-0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-11 rounded-2xl text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-[#64748B] flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-[#111111]" /> Account Role
              </label>
              <Input value={profile.role} disabled className="h-11 rounded-2xl text-xs bg-slate-100 text-slate-500 cursor-not-allowed uppercase font-bold" />
            </div>
          </div>

          <div className="pt-4 border-t border-[#E5E7EB]">
            <Button
              type="submit"
              disabled={isSaving}
              className="bg-[#111111] hover:bg-[#222222] text-white font-bold rounded-2xl h-11 text-xs px-6 gap-2"
            >
              <Save className="h-4 w-4 text-[#C89B3C]" />
              <span>{isSaving ? "Saving Changes..." : "Save Profile Changes"}</span>
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
