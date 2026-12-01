export interface Project {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  /** Ordered screenshots; an explicit empty array means the project has no images. */
  images?: string[];
  /** Legacy single-image field, used only when `images` is absent. */
  imageUrl?: string;
  demoUrl?: string;
  demoLabel?: string;
  githubUrl?: string;
  /** Whether to show this project on the public card; omitted values remain visible for compatibility. */
  isVisible?: boolean;
}

/** Legacy shape retained only to migrate saved single-featured-project profiles. */
export interface FeaturedProject {
  title: string;
  description: string;
  technologies: string[];
  screenshotUrl: string;
  projectUrl: string;
  githubUrl: string;
}

export interface ProfileLinks {
  linkedin?: string;
  github?: string;
  website?: string;
  facebook?: string;
  instagram?: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  projects?: Project[];
  /** Set after an editor save so the initial AcademyOS entry is not recreated after removal. */
  projectsInitialized?: boolean;
  /** Version of the one-time AcademyOS cover migration applied to existing profiles. */
  academyCoverMigrationVersion?: number;
  /** Version of the one-time ITQAN project seed applied to existing profiles. */
  itqanProjectMigrationVersion?: number;
  /** Legacy data: retained for migration into `projects`. */
  featuredProject?: FeaturedProject;
}

export interface Profile {
  id: number;
  name: string;
  nameHighlight: string;
  badge: string;
  subtitle: string;
  bio: string;
  avatarUrl: string | null;
  skills: string[];
  links: ProfileLinks;
  available: boolean;
  projects?: Project[] | null;
  featuredProject?: FeaturedProject | null;
}

export const ACADEMY_COVER_IMAGE = "/uploads/academyos-ai-cover.png";
export const ACADEMY_COVER_SOURCE_URL =
  "https://zcw9enqxd0bh44xl.public.blob.vercel-storage.com/Screenshot%202026-11-30%20203113.png";

export function withAcademyCover(images: string[]): string[] {
  return [
    ACADEMY_COVER_IMAGE,
    ...images.filter((image) => image !== ACADEMY_COVER_IMAGE && image !== ACADEMY_COVER_SOURCE_URL),
  ];
}

export const INITIAL_ACADEMY_PROJECT: Project = {
  id: "academyos-ai",
  title: "AcademyOS AI",
  description:
    "A platform for academies to manage courses, teachers, schedules, assessments, and student progress in one workspace, with messaging and an AI assistant.",
  technologies: ["EdTech", "Academy Management", "AI Assistant"],
  images: [ACADEMY_COVER_IMAGE],
  demoUrl: "https://academyosai.online/",
  demoLabel: "Visit Website",
  githubUrl: "",
};

export const INITIAL_ITQAN_PROJECT: Project = {
  id: "itqan-academy-app",
  title: "ITQAN Academy App",
  description:
    "A Flutter-based academy learning app with course browsing, video lessons, student services, profiles, and a leaderboard, backed by Supabase.",
  technologies: ["Flutter", "Dart", "Supabase"],
  images: [
    "/uploads/itqan-academy/home.png",
    "/uploads/itqan-academy/courses.png",
    "/uploads/itqan-academy/services.png",
    "/uploads/itqan-academy/leaderboard.png",
  ],
  githubUrl: "https://github.com/ahmede2test/itqan_academy",
};

export function getProjectImages(project: Pick<Project, "images" | "imageUrl">): string[] {
  if (Array.isArray(project.images)) return project.images.filter((url) => typeof url === "string" && url.trim().length > 0);
  return project.imageUrl?.trim() ? [project.imageUrl.trim()] : [];
}

function migrateLegacyProject(project: FeaturedProject): Project {
  const legacyUrl = project.projectUrl?.trim() || "";
  const isGithubUrl = /github\.com\//i.test(legacyUrl);
  const githubUrl = project.githubUrl || (isGithubUrl ? legacyUrl : "");
  return {
    id: "legacy-featured-project",
    title: project.title || "",
    description: project.description || "",
    technologies: Array.isArray(project.technologies) ? project.technologies : [],
    imageUrl: project.screenshotUrl || "",
    demoUrl: legacyUrl && legacyUrl !== githubUrl ? legacyUrl : "",
    githubUrl,
  };
}

function normalizeProjectList(projects: Project[]): Project[] {
  return projects.map((project, index) => ({
    ...project,
    id: project.id || `project-${index + 1}`,
    title: project.title || "",
    description: project.description || "",
    technologies: Array.isArray(project.technologies) ? project.technologies : [],
    ...(Array.isArray(project.images) ? { images: project.images.filter((url) => typeof url === "string" && url.trim().length > 0) } : {}),
  }));
}

/**
 * Prefer saved projects and migrate a legacy feature. AcademyOS is an initial editable
 * entry only when a profile has no saved list yet or a non-empty pre-existing list;
 * an explicitly saved empty list remains empty. Editor saves mark the list initialized.
 */
export function getProjects(
  profile: Pick<Profile, "projects" | "featuredProject" | "links">,
): Project[] {
  const hasTopLevelList = Array.isArray(profile.projects);
  const hasLinksList = Array.isArray(profile.links?.projects);
  const hasSavedList = hasTopLevelList || hasLinksList;
  const savedList = hasTopLevelList ? profile.projects! : hasLinksList ? profile.links!.projects! : null;
  const legacyProject = profile.featuredProject ?? profile.links?.featuredProject;
  let projects = savedList
    ? normalizeProjectList(savedList)
    : legacyProject?.title
      ? [migrateLegacyProject(legacyProject)]
      : [];

  if (
    hasSavedList &&
    projects.length === 0 &&
    profile.links?.projectsInitialized === true &&
    (profile.links?.itqanProjectMigrationVersion || 0) >= 1
  ) return projects;

  const academyIndex = projects.findIndex((project) => project.title.trim().toLowerCase() === "academyos ai");
  if (academyIndex >= 0) {
    const existingAcademy = projects[academyIndex];
    const academy: Project = {
      ...existingAcademy,
      ...INITIAL_ACADEMY_PROJECT,
      id: existingAcademy.id,
      images: (profile.links?.academyCoverMigrationVersion || 0) >= 1
        ? getProjectImages(existingAcademy)
        : withAcademyCover(getProjectImages(existingAcademy)),
      githubUrl: existingAcademy.githubUrl || "",
    };
    projects = [academy, ...projects.filter((project, index) =>
      index !== academyIndex && project.title.trim().toLowerCase() !== "academyos ai",
    )];
  } else if (profile.links?.projectsInitialized !== true) {
    projects = [INITIAL_ACADEMY_PROJECT, ...projects];
  }

  const hasItqanProject = projects.some((project) =>
    project.id === INITIAL_ITQAN_PROJECT.id || project.title.trim().toLowerCase() === "itqan academy app",
  );
  if ((profile.links?.itqanProjectMigrationVersion || 0) < 1 && !hasItqanProject) {
    projects = [...projects, INITIAL_ITQAN_PROJECT];
  }
  return projects.length > 0 ? projects : [INITIAL_ACADEMY_PROJECT];
}

export const UPDATED_BIO =
  "Software Engineer and Flutter Developer focused on building reliable mobile applications, integrating APIs, and delivering practical IT support. I bring a user-first approach to development and technical problem-solving, with an emphasis on clear, dependable digital experiences.";
