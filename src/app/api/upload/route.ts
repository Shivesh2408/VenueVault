import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { uploadImageToCloudinary } from "@/lib/cloudinary";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      const errRes = { success: false, message: "Unauthorized. Please sign in." };
      console.log("Returned object:", errRes);
      return NextResponse.json(errRes, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      const errRes = { success: false, message: "No file provided in upload request." };
      console.log("Returned object:", errRes);
      return NextResponse.json(errRes, { status: 400 });
    }

    console.log("API Upload Route received file:", file.name, file.size, file.type);

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const mimeType = file.type || "image/jpeg";
    const base64Data = `data:${mimeType};base64,${buffer.toString("base64")}`;

    const uploadRes = await uploadImageToCloudinary(base64Data);
    console.log("Cloudinary response:", uploadRes);

    if (!uploadRes || !uploadRes.success || !("url" in uploadRes)) {
      const errRes = {
        success: false,
        message: ("message" in uploadRes && uploadRes.message) || "Cloudinary upload failed.",
      };
      console.log("Returned object:", errRes);
      return NextResponse.json(errRes, { status: 500 });
    }

    const successRes = {
      success: true,
      url: uploadRes.url,
      publicId: uploadRes.publicId,
    };
    console.log("Returned object:", successRes);
    return NextResponse.json(successRes);
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : "Internal Upload Server Error";
    console.error("API Upload Route Catch Exception:", err);
    const catchRes = { success: false, message: errorMessage };
    console.log("Returned object:", catchRes);
    return NextResponse.json(catchRes, { status: 500 });
  }
}
