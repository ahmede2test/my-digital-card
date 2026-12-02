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
  /** Distinguishes real screenshots, project photography, and illustrative portfolio artwork. */
  imagePresentation?: "screenshots" | "photography" | "illustration";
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
  /** Version of the one-time GitHub portfolio project seeds applied to existing profiles. */
  githubProjectSeedsVersion?: number;
  /** Version of the one-time profile photo update applied to existing profiles. */
  profilePhotoMigrationVersion?: number;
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
  imagePresentation: "screenshots",
  githubUrl: "https://github.com/ahmede2test/itqan_academy",
};

/** Curated from public repositories in the account, with verified project artwork. */
export const INITIAL_GITHUB_PROJECTS: Project[] = [
  {
    id: "bahr-al-baqar-showcase",
    title: "Bahr Al-Baqar Interactive Showcase",
    description:
      "A cinematic web showcase for the Bahr Al-Baqar Water Reclamation Plant, highlighting its treatment process, facility infrastructure, and national impact.",
    technologies: ["React", "TypeScript", "Tailwind CSS", "Framer Motion"],
    images: [
      "/uploads/bahr-al-baqar/hero-aerial-view.jpg",
      "/uploads/bahr-al-baqar/water-intake-pumping.jpeg",
      "/uploads/bahr-al-baqar/admin-night-view.jpg",
    ],
    imagePresentation: "photography",
    githubUrl: "https://github.com/ahmede2test/BTP",
  },
  {
    id: "bookly-app",
    title: "Bookly App",
    description:
      "A Flutter book-discovery and reading app with search, detailed book information, and in-app reading powered by a REST API.",
    technologies: ["Flutter", "Dart", "Cubit", "REST API"],
    images: ["/uploads/bookly-cover.webp"],
    imagePresentation: "illustration",
    demoUrl: "https://drive.google.com/file/d/13Qd94n5waX85UtodoqVscBdjhIk40Zv5/view?usp=sharing",
    demoLabel: "Watch Demo",
    githubUrl: "https://github.com/ahmede2test/bookly_app",
  },
  {
    id: "nebula-chat",
    title: "Nebula Chat",
    description:
      "A Flutter messaging app with real-time voice and video calling using WebRTC, with Firebase-backed call signaling.",
    technologies: ["Flutter", "Dart", "Firebase", "WebRTC"],
    images: ["/uploads/nebula-chat-cover.webp"],
    imagePresentation: "illustration",
    githubUrl: "https://github.com/ahmede2test/chat_app",
  },
];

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
    (profile.links?.itqanProjectMigrationVersion || 0) >= 1 &&
    (profile.links?.githubProjectSeedsVersion || 0) >= 1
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

  if ((profile.links?.githubProjectSeedsVersion || 0) < 1) {
    const additionalProjects = INITIAL_GITHUB_PROJECTS.filter((seed) =>
      !projects.some((project) => project.id === seed.id || project.title.trim().toLowerCase() === seed.title.toLowerCase()),
    );
    projects = [...projects, ...additionalProjects];
  }
  return projects.length > 0 ? projects : [INITIAL_ACADEMY_PROJECT];
}

export const UPDATED_HEADLINE =
  "Software Engineer | Founder @ AcademyOS AI | IT Support @ Orascom | Web & Mobile";
export const UPDATED_HEADLINE_ARABIC =
  "مهندس برمجيات | مؤسس AcademyOS AI | دعم تقنية المعلومات في أوراسكوم | ويب وموبايل";

export const UPDATED_BIO =
  "Software Engineer and Founder of AcademyOS AI, building reliable web and Flutter mobile experiences with thoughtful API integrations. Alongside product development, I provide IT support at Orascom, bringing a practical approach to troubleshooting and dependable, user-focused systems.";
export const UPDATED_BIO_ARABIC =
  "مهندس برمجيات ومؤسس AcademyOS AI، أعمل على تطوير منتجات ويب وتطبيقات Flutter موثوقة مع تكاملات API مدروسة. وبجانب تطوير المنتجات، أقدم دعم تقنية المعلومات في أوراسكوم، مع تركيز عملي على حل المشكلات وبناء أنظمة يعتمد عليها المستخدم.";
