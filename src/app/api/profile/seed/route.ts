import { NextResponse } from "next/server";
import { getDb, MissingDatabaseUrlError } from "@/db";
import { profileTable } from "@/db/schema";
import { INITIAL_ACADEMY_PROJECT, UPDATED_BIO } from "@/lib/profile";

export async function POST() {
  try {
    const existing = await getDb().select().from(profileTable).limit(1);
    if (existing.length > 0) {
      return NextResponse.json({ message: "Profile already exists", profile: existing[0] }, { status: 200 });
    }

    const [profile] = await getDb()
      .insert(profileTable)
      .values({
        name: "Eng. Ahmed Osman",
        nameHighlight: "Elsisi",
        badge: "IT SPECIALIST",
        subtitle: "IT Technical Support · Orascom Construction (Contrack FM)",
        bio: UPDATED_BIO,
        avatarUrl: "",
        skills: ["Flutter", "App Developer", "MySQL", "API Integration", "IT Support"],
        links: {
          linkedin: "https://linkedin.com/in/ahmed-elsisi",
          github: "https://github.com/ahmedelsisi",
          website: "https://ahmedelsisi.dev",
          facebook: "https://facebook.com/ahmed.elsisi",
          instagram: "https://instagram.com/ahmed.elsisi",
          email: "mailto:ahmod.elsisi@example.com",
          phone: "tel:+201000000000",
          whatsapp: "https://wa.me/201000000000",
          projects: [],
        },
        available: true,
      })
      .returning();

    return NextResponse.json({ message: "Profile seeded", profile }, { status: 201 });
  } catch (error) {
    if (error instanceof MissingDatabaseUrlError) return NextResponse.json({ error: error.message }, { status: 503 });
    console.error("Error seeding profile");
    return NextResponse.json({ error: "Failed to seed profile. Check the Preview database connection." }, { status: 500 });
  }
}
