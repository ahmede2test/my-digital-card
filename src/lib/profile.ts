export interface Project {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  imageUrl?: string;
  demoUrl?: string;
  githubUrl?: string;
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
  }));
}

/** Prefer a saved project list; migrate a previously saved single feature, but never invent defaults. */
export function getProjects(profile: Pick<Profile, "projects" | "featuredProject" | "links">): Project[] {
  if (Array.isArray(profile.projects)) return normalizeProjectList(profile.projects);
  if (Array.isArray(profile.links?.projects)) return normalizeProjectList(profile.links.projects);
  const legacyProject = profile.featuredProject ?? profile.links?.featuredProject;
  return legacyProject?.title ? [migrateLegacyProject(legacyProject)] : [];
}

export const UPDATED_BIO =
  "I build Flutter mobile apps, integrate APIs, and provide IT technical support.";
