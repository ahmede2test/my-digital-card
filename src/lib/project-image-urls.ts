import { getProjectImages, type Project } from "@/lib/profile";

export type PendingProjectImageUrls = Record<string, string>;

export function projectImageListsMatch(expected: Project[], returned: Project[]) {
  return expected.length === returned.length && expected.every((project, index) => {
    const saved = returned[index];
    return saved?.id === project.id &&
      JSON.stringify(getProjectImages(saved)) === JSON.stringify(getProjectImages(project));
  });
}

export function isValidProjectImageUrl(value: string) {
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/** Merge uncommitted URL input into the save payload without duplicating URLs already added. */
export function includePendingProjectImageUrls(
  projects: Project[],
  drafts: PendingProjectImageUrls,
): { projects: Project[]; error: string | null } {
  const invalid = Object.values(drafts).map((value) => value.trim()).find((value) => value && !isValidProjectImageUrl(value));
  if (invalid) {
    return { projects, error: "An image URL is invalid. Use an http(s) URL or a root-relative path; it has not been discarded." };
  }

  const nextProjects = projects.map((project) => ({ ...project, images: getProjectImages(project) }));
  for (const [projectId, draft] of Object.entries(drafts)) {
    const imageUrl = draft.trim();
    if (!imageUrl) continue;
    const project = nextProjects.find((item) => item.id === projectId);
    if (!project) return { projects, error: "An image URL is attached to a project that no longer exists. Review the project before saving." };
    if (!project.images?.includes(imageUrl)) project.images = [...(project.images || []), imageUrl];
  }

  return { projects: nextProjects, error: null };
}
