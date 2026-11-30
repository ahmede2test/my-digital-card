import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { profileTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getProjects, UPDATED_BIO } from "@/lib/profile";

const LEGACY_SEED_BIO =
  "Architecting and developing smart, high-performance mobile applications with premium, user-centric UI/UX design layouts. Explore my professional networks and connect with me directly.";

function profileResponse(profile: (typeof profileTable.$inferSelect) | undefined) {
  if (!profile) return null;
  return {
    ...profile,
    bio: profile.bio === LEGACY_SEED_BIO ? UPDATED_BIO : profile.bio,
    projects: getProjects({
      projects: profile.links?.projects,
      links: profile.links,
      featuredProject: profile.links?.featuredProject,
    }),
  };
}

export async function GET() {
  try {
    const profiles = await db.select().from(profileTable).limit(1);
    return NextResponse.json({ profile: profileResponse(profiles[0]) }, { status: 200 });
  } catch (error) {
    console.error("Error fetching profile:", error);
    return NextResponse.json({ error: "Failed to fetch profile" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const profiles = await db.select().from(profileTable).limit(1);
    const links = { ...(body.links || {}) };
    const projects = Array.isArray(body.projects)
      ? body.projects
      : Array.isArray(links.projects)
        ? links.projects
        : getProjects({ featuredProject: body.featuredProject, links });

    // Store the editable project list inside the existing JSONB column; this keeps
    // deployment compatible with the current profile table and migrates legacy data.
    if (projects.some((project: { title?: string }) => !project.title?.trim())) {
      return NextResponse.json({ error: "Every project needs a title" }, { status: 400 });
    }
    links.projects = projects;
    links.projectsInitialized = true;
    delete links.featuredProject;

    const values = {
      name: body.name,
      nameHighlight: body.nameHighlight,
      badge: body.badge,
      subtitle: body.subtitle,
      bio: body.bio,
      avatarUrl: body.avatarUrl,
      skills: body.skills || [],
      links,
      available: body.available ?? true,
    };

    if (profiles.length === 0) {
      const [newProfile] = await db.insert(profileTable).values(values).returning();
      return NextResponse.json({ profile: profileResponse(newProfile) }, { status: 201 });
    }

    const [updatedProfile] = await db
      .update(profileTable)
      .set({ ...values, updatedAt: new Date() })
      .where(eq(profileTable.id, profiles[0].id))
      .returning();
    return NextResponse.json({ profile: profileResponse(updatedProfile) }, { status: 200 });
  } catch (error) {
    console.error("Error saving profile:", error);
    return NextResponse.json({ error: "Failed to save profile" }, { status: 500 });
  }
}
