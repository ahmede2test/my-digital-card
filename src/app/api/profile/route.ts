import { NextRequest, NextResponse } from "next/server";
import { getDb, MissingDatabaseUrlError } from "@/db";
import { profileTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getProjectImages, getProjects, INITIAL_GITHUB_PROJECTS, INITIAL_ITQAN_PROJECT, type Project, UPDATED_BIO, UPDATED_HEADLINE, withAcademyCover } from "@/lib/profile";
import { projectImageListsMatch } from "@/lib/project-image-urls";

const LEGACY_SEED_BIO =
  "Architecting and developing smart, high-performance mobile applications with premium, user-centric UI/UX design layouts. Explore my professional networks and connect with me directly.";
const PREVIOUS_DEFAULT_BIO =
  "I build Flutter mobile apps, integrate APIs, and provide IT technical support.";
const PREVIOUS_POLISHED_BIO =
  "Software Engineer and Flutter Developer focused on building reliable mobile applications, integrating APIs, and delivering practical IT support. I bring a user-first approach to development and technical problem-solving, with an emphasis on clear, dependable digital experiences.";
const LEGACY_SEED_SUBTITLE = "IT Technical Support · Orascom Construction (Contrack FM)";

function profileResponse(profile: (typeof profileTable.$inferSelect) | undefined) {
  if (!profile) return null;
  return {
    ...profile,
    subtitle: profile.subtitle === LEGACY_SEED_SUBTITLE ? UPDATED_HEADLINE : profile.subtitle,
    bio: [LEGACY_SEED_BIO, PREVIOUS_DEFAULT_BIO, PREVIOUS_POLISHED_BIO].includes(profile.bio) ? UPDATED_BIO : profile.bio,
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

const ACADEMY_COVER_MIGRATION_VERSION = 1;
const ITQAN_PROJECT_MIGRATION_VERSION = 1;
const GITHUB_PROJECT_SEEDS_VERSION = 1;
const PROFILE_PHOTO_MIGRATION_VERSION = 2;
const LEGACY_GITHUB_AVATAR = "https://avatars.githubusercontent.com/u/178803253?v=4";
const BUNDLED_PROJECT_SEED_IDS = new Set([
  INITIAL_ITQAN_PROJECT.id,
  ...INITIAL_GITHUB_PROJECTS.map((project) => project.id),
]);

async function migrateAcademyCover(profile: typeof profileTable.$inferSelect) {
  const links = profile.links || {};
  if ((links.academyCoverMigrationVersion || 0) >= ACADEMY_COVER_MIGRATION_VERSION) return profile;

  // Include newly bundled project seeds in the response, but never write one to the
  // database as a side effect of GET. An explicit Admin save persists the project.
  const storedProjects = Array.isArray(links.projects) ? links.projects : [];
  const storedSeedIds = new Set(storedProjects.map((project) => project.id));
  const projects = getProjects({ projects: links.projects, links, featuredProject: links.featuredProject })
    .filter((project) => !BUNDLED_PROJECT_SEED_IDS.has(project.id) || storedSeedIds.has(project.id));
  const academy = projects.find((project) => project.title.trim().toLowerCase() === "academyos ai");
  if (academy) {
    academy.images = withAcademyCover(getProjectImages(academy));
    academy.imageUrl = undefined;
  }
  const migratedLinks = {
    ...links,
    projects,
    academyCoverMigrationVersion: ACADEMY_COVER_MIGRATION_VERSION,
  };

  try {
    const [updated] = await getDb()
      .update(profileTable)
      .set({ links: migratedLinks, updatedAt: new Date() })
      .where(eq(profileTable.id, profile.id))
      .returning();
    return updated || { ...profile, links: migratedLinks };
  } catch {
    // Still render the bundled cover; a later Admin save persists the migration marker.
    return { ...profile, links: migratedLinks };
  }
}

async function migrateProfilePhoto(profile: typeof profileTable.$inferSelect) {
  const links = profile.links || {};
  if ((links.profilePhotoMigrationVersion || 0) >= PROFILE_PHOTO_MIGRATION_VERSION) return profile;

  const avatarUrl =
    profile.avatarUrl === LEGACY_GITHUB_AVATAR || profile.avatarUrl === "/uploads/ahmed-elsisi-profile.png"
      ? "/uploads/ahmed-elsisi-profile-v2.png"
      : profile.avatarUrl;
  const migratedLinks = { ...links, profilePhotoMigrationVersion: PROFILE_PHOTO_MIGRATION_VERSION };

  try {
    const [updated] = await getDb()
      .update(profileTable)
      .set({ avatarUrl, links: migratedLinks, updatedAt: new Date() })
      .where(eq(profileTable.id, profile.id))
      .returning();
    return updated || { ...profile, avatarUrl, links: migratedLinks };
  } catch {
    // Keep serving the selected photo even if the migration marker cannot be persisted.
    return { ...profile, avatarUrl, links: migratedLinks };
  }
}

export async function GET() {
  try {
    const profiles = await getDb().select().from(profileTable).limit(1);
    const profile = profiles[0];
    const coverMigratedProfile = profile ? await migrateAcademyCover(profile) : undefined;
    const migratedProfile = coverMigratedProfile ? await migrateProfilePhoto(coverMigratedProfile) : undefined;
    return NextResponse.json({ profile: profileResponse(migratedProfile) }, { status: 200 });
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
    if ((links.academyCoverMigrationVersion || 0) < ACADEMY_COVER_MIGRATION_VERSION) {
      const academy = projects.find((project: Project) => project.title.trim().toLowerCase() === "academyos ai");
      if (academy) {
        academy.images = withAcademyCover(getProjectImages(academy));
        academy.imageUrl = undefined;
      }
    }
    links.projects = projects;
    links.projectsInitialized = true;
    links.academyCoverMigrationVersion = ACADEMY_COVER_MIGRATION_VERSION;
    links.itqanProjectMigrationVersion = ITQAN_PROJECT_MIGRATION_VERSION;
    links.githubProjectSeedsVersion = GITHUB_PROJECT_SEEDS_VERSION;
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
