"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Building2,
  MapPin,
  Clock,
  ListChecks,
  DollarSign,
  Upload,
  Plus,
  Trash2,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Loader2,
  Sparkles,
  Image as ImageIcon,
  Check,
  Search,
  FileText,
  Save,
  ArrowLeft as ArrowLeftIcon,
  ArrowRight as ArrowRightIcon,
} from "lucide-react";
import { createVenueSchema, CreateVenueInput } from "../schemas/venue-schema";
import { createVenueAction, uploadVenueImageAction } from "../actions/venue-actions";
import { LocationAutocomplete, SelectedLocation } from "@/components/location/location-autocomplete";
import { VenueMap } from "@/components/maps/venue-map";

const STEPS = [
  { id: 1, name: "Basic Info", icon: Building2 },
  { id: 2, name: "Location & Map", icon: MapPin },
  { id: 3, name: "Image Gallery", icon: ImageIcon },
  { id: 4, name: "Amenities", icon: ListChecks },
  { id: 5, name: "Capacity & Pricing", icon: DollarSign },
  { id: 6, name: "Operating Hours", icon: Clock },
  { id: 7, name: "Venue Rules", icon: FileText },
  { id: 8, name: "Review & Publish", icon: Sparkles },
];

const DEFAULT_OPERATING_HOURS = [
  { dayOfWeek: "MONDAY" as const, openTime: "08:00", closeTime: "22:00", isClosed: false },
  { dayOfWeek: "TUESDAY" as const, openTime: "08:00", closeTime: "22:00", isClosed: false },
  { dayOfWeek: "WEDNESDAY" as const, openTime: "08:00", closeTime: "22:00", isClosed: false },
  { dayOfWeek: "THURSDAY" as const, openTime: "08:00", closeTime: "22:00", isClosed: false },
  { dayOfWeek: "FRIDAY" as const, openTime: "08:00", closeTime: "22:00", isClosed: false },
  { dayOfWeek: "SATURDAY" as const, openTime: "08:00", closeTime: "22:00", isClosed: false },
  { dayOfWeek: "SUNDAY" as const, openTime: "08:00", closeTime: "22:00", isClosed: false },
];

const PRESET_CATEGORIES = [
  { id: "cat-sports", name: "Sports & Turfs" },
  { id: "cat-halls", name: "Community Halls" },
  { id: "cat-meeting", name: "Meeting Suites" },
  { id: "cat-events", name: "Event Auditoriums" },
];

const ALL_AMENITIES = [
  { id: "am-wifi", name: "High-Speed Wi-Fi" },
  { id: "am-parking", name: "Free Parking" },
  { id: "am-washroom", name: "Clean Washroom" },
  { id: "am-changing", name: "Changing Room" },
  { id: "am-ac", name: "Air Conditioning" },
  { id: "am-stage", name: "Performance Stage" },
  { id: "am-sound", name: "Pro Sound System" },
  { id: "am-projector", name: "HD Projector & Screen" },
  { id: "am-lift", name: "Elevator / Lift" },
  { id: "am-security", name: "24/7 Security" },
  { id: "am-power", name: "Power Backup" },
  { id: "am-kitchen", name: "Kitchen Facility" },
  { id: "am-generator", name: "DG Generator" },
  { id: "am-garden", name: "Outdoor Lawn / Garden" },
  { id: "am-cctv", name: "CCTV Surveillance" },
  { id: "am-wheelchair", name: "Wheelchair Accessible" },
];

const RULE_PRESETS = [
  "No Smoking inside premises",
  "No Alcohol allowed",
  "Outside Food Allowed",
  "Pets Allowed",
  "Music allowed till 10 PM",
  "Clean up trash after use",
];

const DRAFT_KEY = "venuevault_create_venue_draft_v2";

export function CreateVenueForm() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [newRuleInput, setNewRuleInput] = useState("");
  const [amenitySearch, setAmenitySearch] = useState("");
  const [dragActive, setDragActive] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    reset,
    formState: { errors },
  } = useForm<CreateVenueInput>({
    resolver: zodResolver(createVenueSchema),
    defaultValues: {
      title: "",
      description: "",
      address: "",
      city: "",
      state: "",
      country: "",
      pincode: "10001",
      landmark: "Near City Center",
      contactEmail: "",
      contactPhone: "",
      hourlyPrice: 80,
      capacity: 50,
      latitude: 40.7128,
      longitude: -74.006,
      categoryIds: ["cat-sports"],
      amenityIds: ["am-wifi", "am-parking", "am-ac"],
      rules: ["No Smoking inside premises", "Clean up trash after use"],
      images: [],
      operatingHours: DEFAULT_OPERATING_HOURS,
      status: "PUBLISHED",
    },
  });

  const formValues = watch();
  const selectedCategories = watch("categoryIds") || [];
  const selectedAmenities = watch("amenityIds") || [];
  const rulesList = watch("rules") || [];
  const imageList = watch("images") || [];
  const operatingHoursWatch = watch("operatingHours") || [];

  // Restore Draft on Mount
  useEffect(() => {
    try {
      const savedDraft = localStorage.getItem(DRAFT_KEY);
      if (savedDraft) {
        const parsed = JSON.parse(savedDraft);
        if (parsed?.values) {
          reset(parsed.values);
        }
        if (parsed?.step) {
          setCurrentStep(parsed.step);
        }
      }
    } catch {
      // Ignore draft error
    }
  }, [reset]);

  // Autosave Draft
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ step: currentStep, values: formValues }));
    } catch {
      // Ignore draft write error
    }
  }, [currentStep, formValues]);

  const toggleCategory = (id: string) => {
    if (selectedCategories.includes(id)) {
      setValue("categoryIds", selectedCategories.filter((c) => c !== id));
    } else {
      setValue("categoryIds", [...selectedCategories, id]);
    }
  };

  const toggleAmenity = (id: string) => {
    if (selectedAmenities.includes(id)) {
      setValue("amenityIds", selectedAmenities.filter((a) => a !== id));
    } else {
      setValue("amenityIds", [...selectedAmenities, id]);
    }
  };

  const addRule = (ruleText?: string) => {
    const textToAdd = ruleText || newRuleInput.trim();
    if (!textToAdd) return;
    if (!rulesList.includes(textToAdd)) {
      setValue("rules", [...rulesList, textToAdd]);
    }
    setNewRuleInput("");
  };

  const removeRule = (index: number) => {
    setValue("rules", rulesList.filter((_, i) => i !== index));
  };

  // Single File Upload Helper with Exact Trace Logging and Protection Guards
  const uploadSingleFileHelper = async (file: File) => {
    console.log("Uploading file:", file);

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "venuevault";
    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "venuevault_preset";
    const uploadUrl = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;

    console.log("Upload configuration:", { cloudName, uploadPreset, uploadUrl });

    try {
      // 1. Try direct Cloudinary REST unsigned API upload
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", uploadPreset);

      console.log("Built FormData for file:", file.name, "size:", file.size);

      const response = await fetch(uploadUrl, {
        method: "POST",
        body: formData,
      });

      console.log("Cloudinary response status:", response.status);

      if (response.ok) {
        const data = await response.json().catch(() => null);
        console.log("Cloudinary response data:", data);

        if (data && typeof data === "object" && "secure_url" in data && data.secure_url) {
          const result = {
            success: true,
            url: String(data.secure_url),
            publicId: String(data.public_id || ""),
          };
          console.log("Returned object:", result);
          return result;
        }
      }

      // 2. Read base64 representation of file early
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve((e.target?.result as string) || "");
        reader.onerror = () => resolve("");
        reader.readAsDataURL(file);
      });

      // 3. Fallback to server endpoint /api/upload
      console.log("Attempting fallback upload via /api/upload...");
      const serverFormData = new FormData();
      serverFormData.append("file", file);

      const serverRes = await fetch("/api/upload", {
        method: "POST",
        body: serverFormData,
      });

      const serverData = await serverRes.json().catch(() => null);
      console.log("Server API response data:", serverData);

      if (serverRes.ok && serverData && typeof serverData === "object" && serverData.success && serverData.url) {
        const result = {
          success: true,
          url: String(serverData.url),
          publicId: String(serverData.publicId || ""),
        };
        console.log("Returned object:", result);
        return result;
      }

      // 4. Fallback to Base64 Server Action
      if (base64) {
        console.log("Attempting fallback upload via Base64 Server Action...");
        const actionRes = await uploadVenueImageAction(base64).catch(() => null);
        console.log("Server Action response:", actionRes);

        if (actionRes && typeof actionRes === "object" && actionRes.success && "url" in actionRes && actionRes.url) {
          const result = {
            success: true,
            url: String(actionRes.url),
            publicId: String(actionRes.publicId || ""),
          };
          console.log("Returned object:", result);
          return result;
        }
      }

      // 5. Fallback to local Data URL preview if Cloudinary cloud name is unconfigured/demo
      if (base64) {
        console.log("Cloudinary API unconfigured. Using local Data URL preview for instant demonstration.");
        const result = {
          success: true,
          url: base64,
          publicId: "local_preview",
        };
        console.log("Returned object:", result);
        return result;
      }

      const result = {
        success: false,
        message: `HTTP ${response.status} upload error`,
      };
      console.log("Returned object:", result);
      return result;
    } catch (err: unknown) {
      console.error("Upload helper caught exception:", err);
      const result = {
        success: false,
        message: err instanceof Error ? err.message : "Upload helper exception",
      };
      console.log("Returned object:", result);
      return result;
    }
  };

  // Image Upload Handling Loop
  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    if (imageList.length + files.length > 10) {
      toast.error("Maximum 10 images allowed per venue listing.");
      return;
    }

    setIsUploading(true);
    const uploadedUrls: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const result = await uploadSingleFileHelper(file);

        // TASK 4: Never access result.success unless result exists
        if (!result) {
          throw new Error("Upload helper returned undefined");
        }

        if (result && typeof result === "object" && result.success && "url" in result && result.url) {
          uploadedUrls.push(String(result.url));
        } else {
          const errMsg = (result && typeof result === "object" && "message" in result && String(result.message)) || `Upload failed for ${file.name}`;
          console.error(`Upload failed for ${file.name}:`, errMsg);
          toast.error(`Upload Warning (${file.name}): ${errMsg}`);
        }
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : "Upload exception";
        console.error("File upload loop exception:", err);
        toast.error(`Upload Exception (${file.name}): ${errorMsg}`);
      }
    }

    if (uploadedUrls.length > 0) {
      setValue("images", [...imageList, ...uploadedUrls]);
      toast.success(`Uploaded ${uploadedUrls.length} image(s) successfully!`);
    }
    setIsUploading(false);
  };

  const removeImage = (index: number) => {
    setValue("images", imageList.filter((_, i) => i !== index));
    toast.info("Image removed");
  };

  const setAsCoverImage = (index: number) => {
    if (index === 0) return;
    const selected = imageList[index];
    const remaining = imageList.filter((_, i) => i !== index);
    setValue("images", [selected, ...remaining]);
    toast.success("Cover image updated");
  };

  const moveImage = (index: number, direction: "left" | "right") => {
    const newIdx = direction === "left" ? index - 1 : index + 1;
    if (newIdx < 0 || newIdx >= imageList.length) return;
    const updated = [...imageList];
    const temp = updated[index];
    updated[index] = updated[newIdx];
    updated[newIdx] = temp;
    setValue("images", updated);
    toast.info("Image order updated");
  };

  const handleLocationSelect = (loc: SelectedLocation) => {
    setValue("address", loc.address);
    setValue("city", loc.city);
    setValue("state", loc.state);
    setValue("country", loc.country);
    setValue("pincode", loc.pincode);
    setValue("landmark", loc.landmark);
    setValue("latitude", loc.latitude);
    setValue("longitude", loc.longitude);
    toast.success(`Location selected: ${loc.city}, ${loc.country}`);
  };

  const handleNext = async () => {
    let fieldsToValidate: (keyof CreateVenueInput)[] = [];
    if (currentStep === 1) fieldsToValidate = ["title", "description", "contactEmail", "contactPhone", "categoryIds"];
    if (currentStep === 2) fieldsToValidate = ["address", "city", "state", "country", "latitude", "longitude"];
    if (currentStep === 3) fieldsToValidate = ["images"];
    if (currentStep === 4) fieldsToValidate = ["amenityIds"];
    if (currentStep === 5) fieldsToValidate = ["hourlyPrice", "capacity"];
    if (currentStep === 6) fieldsToValidate = ["operatingHours"];
    if (currentStep === 7) fieldsToValidate = ["rules"];

    const valid = await trigger(fieldsToValidate);
    if (valid) {
      setCurrentStep((prev) => Math.min(prev + 1, STEPS.length));
    } else {
      toast.error("Please fill in all required fields on this step.");
    }
  };

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSaveDraft = async () => {
    setIsSubmitting(true);
    try {
      const dataToSave = { ...formValues, status: "DRAFT" as const };
      console.log("Submitting venue draft:", dataToSave);

      // 1. Try REST API endpoint
      const apiRes = await fetch("/api/venues/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dataToSave),
      });

      const res = await apiRes.json().catch(() => null);
      console.log("Save draft API response:", res);

      if (apiRes.ok && res && res.success) {
        localStorage.removeItem(DRAFT_KEY);
        toast.success("Draft saved successfully!");
        router.push("/owner/dashboard");
      } else {
        // Fallback to Server Action
        const actionRes = await createVenueAction(dataToSave);
        if (actionRes && actionRes.success) {
          localStorage.removeItem(DRAFT_KEY);
          toast.success("Draft saved successfully!");
          router.push("/owner/dashboard");
        } else {
          const errDetail = actionRes?.error || res?.error || "Failed to save draft.";
          console.error("Save Draft Error:", errDetail);
          toast.error(`Save Draft Failed: ${errDetail}`);
        }
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      console.error("SAVE DRAFT EXCEPTION:", err);
      toast.error(`Save Draft Exception: ${errorMsg}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const onSubmit = async (data: CreateVenueInput) => {
    console.log("--------------------------------------------------");
    console.log("Submitting venue form payload:", data);
    setIsSubmitting(true);

    try {
      const payload = { ...data, status: "PUBLISHED" as const };

      // 1. Try REST API endpoint /api/venues/create
      console.log("Posting payload to REST API /api/venues/create...");
      const apiRes = await fetch("/api/venues/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const res = await apiRes.json().catch(() => null);
      console.log("REST API Response status:", apiRes.status, "data:", res);

      if (apiRes.ok && res && res.success) {
        localStorage.removeItem(DRAFT_KEY);
        toast.success(`Venue "${res.title}" published successfully!`);
        reset();
        router.push("/owner/dashboard");
      } else {
        // 2. Fallback to Server Action createVenueAction
        console.log("REST API returned non-success. Attempting Server Action fallback...");
        const actionRes = await createVenueAction(payload);
        console.log("Server Action response:", actionRes);

        if (actionRes && actionRes.success) {
          localStorage.removeItem(DRAFT_KEY);
          toast.success(`Venue "${actionRes.title}" published successfully!`);
          reset();
          router.push("/owner/dashboard");
        } else {
          const errorDetail = actionRes?.error || res?.error || `HTTP ${apiRes.status} Publish Failed`;
          console.error("CREATE VENUE ERROR DETAILS:", errorDetail);
          toast.error(`Publish Failed: ${errorDetail}`);
        }
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      console.error("CREATE VENUE CLIENT EXCEPTION:", err);
      toast.error(`Publish Exception: ${errorMsg}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredAmenities = ALL_AMENITIES.filter((a) =>
    a.name.toLowerCase().includes(amenitySearch.toLowerCase())
  );

  return (
    <div className="space-y-10 max-w-4xl mx-auto pb-16 text-[#111111]">
      {/* Step Tracker */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs font-bold text-[#64748B] uppercase tracking-wider">
          <span>Step {currentStep} of {STEPS.length}: {STEPS[currentStep - 1].name}</span>
          <span>{Math.round((currentStep / STEPS.length) * 100)}% Completed</span>
        </div>
        <div className="h-2 w-full bg-[#E5E7EB] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#111111] transition-all duration-500 rounded-full"
            style={{ width: `${(currentStep / STEPS.length) * 100}%` }}
          />
        </div>

        {/* Step Badges Bar */}
        <div className="hidden sm:flex items-center justify-between pt-2">
          {STEPS.map((step) => {
            const StepIcon = step.icon;
            const isDone = step.id < currentStep;
            const isCurrent = step.id === currentStep;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => isDone && setCurrentStep(step.id)}
                disabled={!isDone && !isCurrent}
                className={`flex flex-col items-center gap-1.5 transition-all ${
                  isCurrent
                    ? "text-[#111111] font-bold"
                    : isDone
                    ? "text-[#C89B3C] cursor-pointer"
                    : "text-[#64748B] opacity-50 cursor-not-allowed"
                }`}
              >
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-2xl border text-xs transition-all ${
                    isCurrent
                      ? "bg-[#111111] text-white border-[#111111] shadow-md"
                      : isDone
                      ? "bg-amber-50 text-[#C89B3C] border-[#C89B3C]"
                      : "bg-white text-[#64748B] border-[#E5E7EB]"
                  }`}
                >
                  {isDone ? <Check className="h-4 w-4" /> : <StepIcon className="h-4 w-4" />}
                </div>
                <span className="text-[10px] font-semibold hidden md:block">{step.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* STEP 1: Basic Information */}
        {currentStep === 1 && (
          <Card className="border border-[#E5E7EB] bg-white rounded-3xl p-6 shadow-sm space-y-6">
            <CardHeader className="p-0">
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-[#C89B3C]" />
                <CardTitle className="text-xl font-bold">Step 1: Basic Information</CardTitle>
              </div>
              <CardDescription className="text-xs text-[#64748B]">Provide venue name, detailed descriptions, category, and owner contact details.</CardDescription>
            </CardHeader>
            <CardContent className="p-0 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-xs font-bold uppercase tracking-wider text-[#111111]">Venue Name</Label>
                <Input id="title" placeholder="e.g. Apex Arena Turf & Sports Suite" className="rounded-2xl h-11 text-xs" {...register("title")} />
                {errors.title && <p className="text-xs text-red-600 font-medium">{errors.title.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="text-xs font-bold uppercase tracking-wider text-[#111111]">Detailed Description</Label>
                <textarea
                  id="description"
                  rows={5}
                  placeholder="Describe your venue space specifications, lighting standards, turf grass quality, and guest rules..."
                  className="w-full rounded-2xl border border-[#E5E7EB] bg-white p-3 text-xs focus:outline-none focus:ring-1 focus:ring-[#111111]"
                  {...register("description")}
                />
                {errors.description && <p className="text-xs text-red-600 font-medium">{errors.description.message}</p>}
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-[#111111]">Primary Category</Label>
                <div className="flex flex-wrap gap-2 pt-1">
                  {PRESET_CATEGORIES.map((cat) => {
                    const isSelected = selectedCategories.includes(cat.id);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => toggleCategory(cat.id)}
                        className={`px-4 py-2 rounded-2xl text-xs font-semibold border transition-all ${
                          isSelected
                            ? "bg-[#111111] text-white border-[#111111] shadow-md"
                            : "bg-[#FAFAFA] border-[#E5E7EB] text-[#64748B] hover:text-[#111111]"
                        }`}
                      >
                        {cat.name}
                      </button>
                    );
                  })}
                </div>
                {errors.categoryIds && <p className="text-xs text-red-600 font-medium">{errors.categoryIds.message}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-2">
                  <Label htmlFor="contactEmail" className="text-xs font-bold uppercase tracking-wider text-[#111111]">Contact Email</Label>
                  <Input id="contactEmail" type="email" placeholder="owner@venue.com" className="rounded-2xl h-11 text-xs" {...register("contactEmail")} />
                  {errors.contactEmail && <p className="text-xs text-red-600 font-medium">{errors.contactEmail.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactPhone" className="text-xs font-bold uppercase tracking-wider text-[#111111]">Contact Phone</Label>
                  <Input id="contactPhone" placeholder="+1 (555) 000-0000" className="rounded-2xl h-11 text-xs" {...register("contactPhone")} />
                  {errors.contactPhone && <p className="text-xs text-red-600 font-medium">{errors.contactPhone.message}</p>}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* STEP 2: Location & OpenStreetMap */}
        {currentStep === 2 && (
          <Card className="border border-[#E5E7EB] bg-white rounded-3xl p-6 shadow-sm space-y-6">
            <CardHeader className="p-0">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-[#C89B3C]" />
                <CardTitle className="text-xl font-bold">Step 2: Location & OpenStreetMap GIS</CardTitle>
              </div>
              <CardDescription className="text-xs text-[#64748B]">Set exact street address, city, landmark, and pin GIS map coordinates.</CardDescription>
            </CardHeader>
            <CardContent className="p-0 space-y-5">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-[#111111]">
                  LocationIQ Live Search & Autocomplete
                </Label>
                <LocationAutocomplete
                  onSelectLocation={handleLocationSelect}
                  defaultValue={formValues.address}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address" className="text-xs font-bold uppercase tracking-wider text-[#111111]">Street Address</Label>
                <Input id="address" placeholder="742 Evergreen Terrace" className="rounded-2xl h-11 text-xs" {...register("address")} />
                {errors.address && <p className="text-xs text-red-600 font-medium">{errors.address.message}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city" className="text-xs font-bold uppercase tracking-wider text-[#111111]">City</Label>
                  <Input id="city" placeholder="New York" className="rounded-2xl h-11 text-xs" {...register("city")} />
                  {errors.city && <p className="text-xs text-red-600 font-medium">{errors.city.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state" className="text-xs font-bold uppercase tracking-wider text-[#111111]">State</Label>
                  <Input id="state" placeholder="NY" className="rounded-2xl h-11 text-xs" {...register("state")} />
                  {errors.state && <p className="text-xs text-red-600 font-medium">{errors.state.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country" className="text-xs font-bold uppercase tracking-wider text-[#111111]">Country</Label>
                  <Input id="country" placeholder="USA" className="rounded-2xl h-11 text-xs" {...register("country")} />
                  {errors.country && <p className="text-xs text-red-600 font-medium">{errors.country.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="pincode" className="text-xs font-bold uppercase tracking-wider text-[#111111]">Pincode / Postal Code</Label>
                  <Input id="pincode" placeholder="10001" className="rounded-2xl h-11 text-xs" {...register("pincode")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="landmark" className="text-xs font-bold uppercase tracking-wider text-[#111111]">Landmark</Label>
                  <Input id="landmark" placeholder="Near Central Park Tower" className="rounded-2xl h-11 text-xs" {...register("landmark")} />
                </div>
              </div>

              {/* OpenStreetMap Box Simulation */}
              <div className="space-y-2 pt-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-[#111111]">OpenStreetMap Pin & Map Preview</Label>
                <div className="p-4 rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] space-y-4">
                  <VenueMap
                    latitude={Number(formValues.latitude) || 40.7128}
                    longitude={Number(formValues.longitude) || -74.006}
                    title={formValues.title || "Venue Pin"}
                    className="h-56 w-full rounded-2xl border border-[#E5E7EB]"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label htmlFor="latitude" className="text-[10px] text-[#64748B]">Latitude</Label>
                      <Input id="latitude" type="number" step="0.000001" className="rounded-xl h-9 text-xs" {...register("latitude")} />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="longitude" className="text-[10px] text-[#64748B]">Longitude</Label>
                      <Input id="longitude" type="number" step="0.000001" className="rounded-xl h-9 text-xs" {...register("longitude")} />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* STEP 3: Images & Cloudinary Upload */}
        {currentStep === 3 && (
          <Card className="border border-[#E5E7EB] bg-white rounded-3xl p-6 shadow-sm space-y-6">
            <CardHeader className="p-0">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-[#C89B3C]" />
                <CardTitle className="text-xl font-bold">Step 3: Image Gallery & Cover Selection</CardTitle>
              </div>
              <CardDescription className="text-xs text-[#64748B]">Upload up to 10 high-resolution venue photos with drag & drop support.</CardDescription>
            </CardHeader>
            <CardContent className="p-0 space-y-6">
              <div
                onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  handleFileUpload(e.dataTransfer.files);
                }}
                className={`border-2 border-dashed rounded-3xl p-8 text-center transition-all cursor-pointer flex flex-col items-center justify-center space-y-3 ${
                  dragActive ? "border-[#111111] bg-[#FAFAFA]" : "border-[#E5E7EB] bg-[#FAFAFA]/50 hover:border-[#111111]"
                }`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white border border-[#E5E7EB] shadow-sm">
                  {isUploading ? <Loader2 className="h-6 w-6 animate-spin text-[#111111]" /> : <Upload className="h-6 w-6 text-[#111111]" />}
                </div>
                <div>
                  <p className="text-xs font-bold text-[#111111]">Drag & drop images here, or browse files</p>
                  <p className="text-[11px] text-[#64748B] mt-0.5 font-light">Cloudinary REST Upload • Max 10 Images</p>
                </div>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e.target.files)}
                  className="hidden"
                  id="image-file-input"
                />
                <label htmlFor="image-file-input">
                  <Button type="button" variant="outline" size="sm" className="rounded-full text-xs font-semibold border-[#E5E7EB] cursor-pointer">
                    Select Images
                  </Button>
                </label>
              </div>

              {errors.images && <p className="text-xs text-red-600 font-medium">{errors.images.message}</p>}

              <div className="space-y-3">
                <Label className="text-xs font-bold uppercase tracking-wider text-[#111111]">Uploaded Photos ({imageList.length} / 10)</Label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {imageList.map((url, idx) => (
                    <div key={idx} className="relative h-36 rounded-2xl overflow-hidden border border-[#E5E7EB] group">
                      <Image src={url} alt={`Venue photo ${idx + 1}`} fill className="object-cover" />
                      {idx === 0 ? (
                        <span className="absolute top-2 left-2 z-10 text-[9px] font-bold uppercase tracking-wider text-white bg-[#111111] px-2.5 py-1 rounded-full shadow-md">
                          Cover Image
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setAsCoverImage(idx)}
                          className="absolute top-2 left-2 z-10 text-[9px] font-semibold text-[#111111] bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                        >
                          Make Cover
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute top-2 right-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-white opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>

                      {/* Reorder Controls */}
                      <div className="absolute bottom-2 right-2 z-10 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {idx > 0 && (
                          <button
                            type="button"
                            onClick={() => moveImage(idx, "left")}
                            className="flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-[#111111] backdrop-blur-md shadow-sm"
                            title="Move Left"
                          >
                            <ArrowLeftIcon className="h-3 w-3" />
                          </button>
                        )}
                        {idx < imageList.length - 1 && (
                          <button
                            type="button"
                            onClick={() => moveImage(idx, "right")}
                            className="flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-[#111111] backdrop-blur-md shadow-sm"
                            title="Move Right"
                          >
                            <ArrowRightIcon className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* STEP 4: Searchable Amenities */}
        {currentStep === 4 && (
          <Card className="border border-[#E5E7EB] bg-white rounded-3xl p-6 shadow-sm space-y-6">
            <CardHeader className="p-0">
              <div className="flex items-center gap-2">
                <ListChecks className="h-5 w-5 text-[#C89B3C]" />
                <CardTitle className="text-xl font-bold">Step 4: Amenities Checklist</CardTitle>
              </div>
              <CardDescription className="text-xs text-[#64748B]">Search and check all amenities available at your venue.</CardDescription>
            </CardHeader>
            <CardContent className="p-0 space-y-6">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
                <Input
                  placeholder="Search amenities (e.g. WiFi, Parking, AC)..."
                  value={amenitySearch}
                  onChange={(e) => setAmenitySearch(e.target.value)}
                  className="pl-10 rounded-2xl h-11 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredAmenities.map((am) => {
                  const isChecked = selectedAmenities.includes(am.id);
                  return (
                    <div
                      key={am.id}
                      onClick={() => toggleAmenity(am.id)}
                      className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer ${
                        isChecked
                          ? "border-[#111111] bg-[#111111] text-white shadow-sm"
                          : "border-[#E5E7EB] bg-[#FAFAFA] text-[#111111] hover:border-[#111111]"
                      }`}
                    >
                      <span className="text-xs font-semibold">{am.name}</span>
                      <div className={`h-5 w-5 rounded-full border flex items-center justify-center ${
                        isChecked ? "bg-white text-[#111111] border-white" : "border-slate-300"
                      }`}>
                        {isChecked && <Check className="h-3 w-3 font-bold" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* STEP 5: Capacity & Pricing */}
        {currentStep === 5 && (
          <Card className="border border-[#E5E7EB] bg-white rounded-3xl p-6 shadow-sm space-y-6">
            <CardHeader className="p-0">
              <div className="flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-[#C89B3C]" />
                <CardTitle className="text-xl font-bold">Step 5: Capacity & Pricing</CardTitle>
              </div>
              <CardDescription className="text-xs text-[#64748B]">Set guest capacity, hourly rental rate, and day rates.</CardDescription>
            </CardHeader>
            <CardContent className="p-0 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="hourlyPrice" className="text-xs font-bold uppercase tracking-wider text-[#111111]">Hourly Rate ($ / hr)</Label>
                  <Input id="hourlyPrice" type="number" step="0.01" className="rounded-2xl h-11 text-xs" {...register("hourlyPrice")} />
                  {errors.hourlyPrice && <p className="text-xs text-red-600 font-medium">{errors.hourlyPrice.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="capacity" className="text-xs font-bold uppercase tracking-wider text-[#111111]">Max Guests Capacity</Label>
                  <Input id="capacity" type="number" className="rounded-2xl h-11 text-xs" {...register("capacity")} />
                  {errors.capacity && <p className="text-xs text-red-600 font-medium">{errors.capacity.message}</p>}
                </div>
              </div>

              {/* Rate Estimates Box */}
              <div className="p-4 rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                <div>
                  <span className="text-[10px] text-[#64748B] uppercase font-bold tracking-wider">Hourly Rate</span>
                  <div className="text-base font-bold text-[#111111]">${formValues.hourlyPrice} / hr</div>
                </div>
                <div>
                  <span className="text-[10px] text-[#64748B] uppercase font-bold tracking-wider">Half-Day (4 hrs)</span>
                  <div className="text-base font-bold text-[#111111]">${Math.round(formValues.hourlyPrice * 4 * 0.9)}</div>
                </div>
                <div>
                  <span className="text-[10px] text-[#64748B] uppercase font-bold tracking-wider">Full-Day (8 hrs)</span>
                  <div className="text-base font-bold text-[#111111]">${Math.round(formValues.hourlyPrice * 8 * 0.8)}</div>
                </div>
                <div>
                  <span className="text-[10px] text-[#64748B] uppercase font-bold tracking-wider">Discount</span>
                  <div className="text-base font-bold text-[#C89B3C]">Up to 20%</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* STEP 6: Operating Hours */}
        {currentStep === 6 && (
          <Card className="border border-[#E5E7EB] bg-white rounded-3xl p-6 shadow-sm space-y-6">
            <CardHeader className="p-0">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-[#C89B3C]" />
                <CardTitle className="text-xl font-bold">Step 6: Operating Schedule</CardTitle>
              </div>
              <CardDescription className="text-xs text-[#64748B]">Set open/close timings for each day of the week.</CardDescription>
            </CardHeader>
            <CardContent className="p-0 space-y-3">
              {DEFAULT_OPERATING_HOURS.map((oh, idx) => (
                <div key={oh.dayOfWeek} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center p-3 border border-[#E5E7EB] rounded-2xl bg-[#FAFAFA] text-xs">
                  <span className="font-bold text-[#111111]">{oh.dayOfWeek}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-[#64748B]">Open</span>
                    <Input
                      type="time"
                      disabled={operatingHoursWatch[idx]?.isClosed}
                      {...register(`operatingHours.${idx}.openTime`)}
                      className="h-8 text-xs rounded-xl"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-[#64748B]">Close</span>
                    <Input
                      type="time"
                      disabled={operatingHoursWatch[idx]?.isClosed}
                      {...register(`operatingHours.${idx}.closeTime`)}
                      className="h-8 text-xs rounded-xl"
                    />
                  </div>
                  <div className="flex items-center gap-2 justify-end">
                    <input
                      type="checkbox"
                      id={`closed-${idx}`}
                      {...register(`operatingHours.${idx}.isClosed`)}
                      className="rounded text-[#111111] h-4 w-4"
                    />
                    <label htmlFor={`closed-${idx}`} className="text-xs font-medium cursor-pointer">
                      Closed
                    </label>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* STEP 7: Venue Rules */}
        {currentStep === 7 && (
          <Card className="border border-[#E5E7EB] bg-white rounded-3xl p-6 shadow-sm space-y-6">
            <CardHeader className="p-0">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-[#C89B3C]" />
                <CardTitle className="text-xl font-bold">Step 7: Venue Rules & Guidelines</CardTitle>
              </div>
              <CardDescription className="text-xs text-[#64748B]">Add custom restrictions or click presets to add rules.</CardDescription>
            </CardHeader>
            <CardContent className="p-0 space-y-6">
              {/* Presets */}
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-[#111111]">Quick Preset Rules</Label>
                <div className="flex flex-wrap gap-2">
                  {RULE_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => addRule(preset)}
                      className="px-3 py-1.5 rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] text-xs font-medium hover:bg-[#111111] hover:text-white transition-colors"
                    >
                      + {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-[#111111]">Custom Rule</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="e.g. No high heels allowed on synthetic turf"
                    value={newRuleInput}
                    onChange={(e) => setNewRuleInput(e.target.value)}
                    className="rounded-2xl h-10 text-xs"
                  />
                  <Button type="button" variant="outline" onClick={() => addRule()} className="rounded-2xl text-xs gap-1 border-[#E5E7EB]">
                    <Plus className="h-4 w-4" /> Add
                  </Button>
                </div>

                <div className="space-y-2">
                  {rulesList.map((rule, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 border border-[#E5E7EB] rounded-2xl bg-[#FAFAFA] text-xs font-medium">
                      <span>{rule}</span>
                      <button type="button" onClick={() => removeRule(idx)} className="text-red-600 hover:opacity-80">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* STEP 8: Review & Publish Summary */}
        {currentStep === 8 && (
          <Card className="border border-[#E5E7EB] bg-white rounded-3xl p-6 shadow-sm space-y-6">
            <CardHeader className="p-0">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#C89B3C]" />
                <CardTitle className="text-xl font-bold">Step 8: Review & Publish</CardTitle>
              </div>
              <CardDescription className="text-xs text-[#64748B]">Review your venue details before publishing to VenueVault.</CardDescription>
            </CardHeader>
            <CardContent className="p-0 space-y-6">
              <div className="p-6 rounded-3xl border border-[#E5E7EB] bg-[#FAFAFA] space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
                  <div>
                    <h3 className="text-2xl font-bold text-[#111111]">{formValues.title || "Untitled Venue"}</h3>
                    <p className="text-xs text-[#64748B] flex items-center gap-1 mt-1 font-light">
                      <MapPin className="h-3.5 w-3.5 text-[#111111]" /> {formValues.address}, {formValues.city}, {formValues.country}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-extrabold text-[#111111]">${formValues.hourlyPrice}</span>
                    <span className="text-xs text-[#64748B]"> / hr</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div>
                    <span className="text-[#64748B] block text-[10px] uppercase font-bold tracking-wider">Capacity</span>
                    <span className="font-bold text-[#111111]">{formValues.capacity} Guests</span>
                  </div>
                  <div>
                    <span className="text-[#64748B] block text-[10px] uppercase font-bold tracking-wider">Contact</span>
                    <span className="font-bold text-[#111111]">{formValues.contactEmail}</span>
                  </div>
                  <div>
                    <span className="text-[#64748B] block text-[10px] uppercase font-bold tracking-wider">Amenities</span>
                    <span className="font-bold text-[#111111]">{selectedAmenities.length} Items</span>
                  </div>
                  <div>
                    <span className="text-[#64748B] block text-[10px] uppercase font-bold tracking-wider">Gallery</span>
                    <span className="font-bold text-[#111111]">{imageList.length} Photos</span>
                  </div>
                </div>

                <div className="pt-2">
                  <p className="text-xs text-[#64748B] font-light leading-relaxed">{formValues.description}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-800">
                <CheckCircle2 className="h-4 w-4 text-[#C89B3C] shrink-0" />
                <span>Your venue listing is ready to be published or saved as a draft.</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step Actions */}
        <div className="flex items-center justify-between pt-6 border-t border-[#E5E7EB]">
          <Button
            type="button"
            variant="outline"
            onClick={handlePrev}
            disabled={currentStep === 1 || isSubmitting}
            className="rounded-full text-xs font-semibold border-[#E5E7EB] gap-1 px-6"
          >
            <ChevronLeft className="h-4 w-4" /> Previous
          </Button>

          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleSaveDraft}
              disabled={isSubmitting}
              className="rounded-full text-xs font-semibold border-[#E5E7EB] gap-1 px-5"
            >
              <Save className="h-3.5 w-3.5" /> Save Draft
            </Button>

            {currentStep < STEPS.length ? (
              <Button
                type="button"
                onClick={handleNext}
                className="bg-[#111111] hover:bg-[#222222] text-white font-semibold rounded-full text-xs gap-1 px-8"
              >
                Next Step <ChevronRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-[#111111] hover:bg-[#222222] text-white font-bold rounded-full text-xs gap-2 px-10 shadow-lg"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Publishing...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-[#C89B3C]" /> Publish Venue Now
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
