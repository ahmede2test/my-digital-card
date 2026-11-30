import { NextRequest, NextResponse } from "next/server";
import { getDb, MissingDatabaseUrlError } from "@/db";
import { profileTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getProjects, type Project, UPDATED_BIO } from "@/lib/profile";
import { projectImageListsMatch } from "@/lib/project-image-urls";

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

function verifiedProfileResponse(profile: (typeof profileTable.$inferSelect) | undefined, projects: Project[]) {
  const responseProfile = profileResponse(profile);
  if (!responseProfile || !projectImageListsMatch(projects, responseProfile.projects)) return null;
  return responseProfile;
}

export async function GET() {
  try {
    const profiles = await getDb().select().from(profileTable).limit(1);
    return NextResponse.json({ profile: profileResponse(profiles[0]) }, { status: 200 });
  } catch (error) {
    if (error instanceof MissingDatabaseUrlError) return NextResponse.json({ error: error.message }, { status: 503 });
    console.error("Error fetching profile");
    return NextResponse.json({ error: "Failed to fetch profile. Check the Preview database connection." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const profiles = await getDb().select().from(profileTable).limit(1);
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
      const [newProfile] = await getDb().insert(profileTable).values(values).returning();
      if (!newProfile) return NextResponse.json({ error: "Profile insert returned no row." }, { status: 500 });
      const [readbackProfile] = await getDb().select().from(profileTable).where(eq(profileTable.id, newProfile.id)).limit(1);
      const responseProfile = verifiedProfileResponse(readbackProfile, projects);
      if (!responseProfile) {
        return NextResponse.json({ error: "Profile save verification failed: the database readback did not preserve every submitted project image and its order." }, { status: 500 });
      }
      return NextResponse.json({ profile: responseProfile }, { status: 201 });
    }

    const [updatedProfile] = await getDb()
      .update(profileTable)
      .set({ ...values, updatedAt: new Date() })
      .where(eq(profileTable.id, profiles[0].id))
      .returning();
    if (!updatedProfile) return NextResponse.json({ error: "Profile update returned no row." }, { status: 500 });
    const [readbackProfile] = await getDb().select().from(profileTable).where(eq(profileTable.id, updatedProfile.id)).limit(1);
    const responseProfile = verifiedProfileResponse(readbackProfile, projects);
    if (!responseProfile) {
      return NextResponse.json({ error: "Profile save verification failed: the database readback did not preserve every submitted project image and its order." }, { status: 500 });
    }
    return NextResponse.json({ profile: responseProfile }, { status: 200 });
  } catch (error) {
    if (error instanceof MissingDatabaseUrlError) return NextResponse.json({ error: error.message }, { status: 503 });
    console.error("Error saving profile");
    return NextResponse.json({ error: "Failed to save profile. Check the Preview database connection." }, { status: 500 });
  }
}
