import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "",
  api_key: process.env.CLOUDINARY_API_KEY || "",
  api_secret: process.env.CLOUDINARY_API_SECRET || "",
  secure: true,
});

export async function uploadImageToCloudinary(fileBase64: string, folder = "venuevault/venues") {
  try {
    const result = await cloudinary.uploader.upload(fileBase64, {
      folder,
      resource_type: "image",
      transformation: [
        { width: 1200, height: 800, crop: "limit", quality: "auto", fetch_format: "auto" },
      ],
    });

    console.log("Cloudinary SDK Raw Upload Result:", result);

    if (!result || !result.secure_url) {
      const errObj = {
        success: false,
        message: "Cloudinary upload response is missing secure_url",
      };
      console.log("Returned object:", errObj);
      return errObj;
    }

    const successObj = {
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
    };
    console.log("Returned object:", successObj);
    return successObj;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : JSON.stringify(error);
    console.error("Cloudinary SDK Upload Error Exception:", error);
    const errObj = {
      success: false,
      message: message || "Cloudinary upload exception",
    };
    console.log("Returned object:", errObj);
    return errObj;
  }
}

export function getCloudinaryImageUrl(
  publicIdOrUrl: string,
  options?: { width?: number; height?: number; crop?: string }
) {
  if (!publicIdOrUrl) return "/images/venues/venue-1.jpg";
  if (publicIdOrUrl.startsWith("http://") || publicIdOrUrl.startsWith("https://")) {
    return publicIdOrUrl;
  }
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "venuevault";
  const { width = 800, height = 500, crop = "fill" } = options || {};
  return `https://res.cloudinary.com/${cloudName}/image/upload/w_${width},h_${height},c_${crop},q_auto,f_auto/${publicIdOrUrl}`;
}
