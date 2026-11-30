import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";

export async function POST(request: NextRequest) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    const environment = process.env.VERCEL_ENV || process.env.NODE_ENV || "unknown";
    return NextResponse.json(
      { error: `BLOB_READ_WRITE_TOKEN is missing in the ${environment} environment.` },
      { status: 503 },
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "No image file was provided." }, { status: 400 });
    if (!file.type.startsWith("image/")) return NextResponse.json({ error: "Choose a valid image file." }, { status: 415 });
    if (file.size === 0) return NextResponse.json({ error: "The selected image is empty." }, { status: 400 });

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-100) || "image";
    const blob = await put(`project-images/${crypto.randomUUID()}-${safeName}`, file, {
      access: "public",
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });
    return NextResponse.json({ url: blob.url }, { status: 200 });
  } catch (error) {
    // Keep provider errors/credentials out of the response and logs; diagnose by class only.
    console.error("Vercel Blob upload failed", error instanceof Error ? error.name : "UnknownError");
    return NextResponse.json(
      { error: "Vercel Blob rejected the upload. Verify BLOB_READ_WRITE_TOKEN is configured for this Vercel Preview project." },
      { status: 502 },
    );
  }
}
