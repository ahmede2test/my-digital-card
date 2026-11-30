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
  /** Kept inside the existing JSONB links column for zero-migration compatibility. */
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
  featuredProject?: FeaturedProject | null;
}

export const DEFAULT_FEATURED_PROJECT: FeaturedProject = {
  title: "Bookly App",
  description:
    "Explore and search free books, view book details, and read titles in the app with API-backed browsing.",
  technologies: ["Flutter", "Dart", "Cubit / MVVM", "REST API"],
  screenshotUrl:
    "https://github.com/user-attachments/assets/1f5f8b93-58dc-412c-aea9-6a2b6f9f7f53",
  projectUrl: "https://github.com/ahmede2test/bookly_app",
  githubUrl: "",
};

/** Older profiles don't have this field; keep the featured section populated for them. */
export function getFeaturedProject(profile: Profile): FeaturedProject | null {
  const saved = profile.featuredProject ?? profile.links?.featuredProject;
  const project: FeaturedProject = {
    ...DEFAULT_FEATURED_PROJECT,
    ...(saved || {}),
    technologies: Array.isArray(saved?.technologies) ? saved.technologies : [],
  };
  return project.title.trim() ? project : null;
}

export const UPDATED_BIO =
  "I build Flutter mobile apps, integrate APIs, and provide IT technical support.";
