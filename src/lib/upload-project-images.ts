import { getProjectImages, type Project } from "@/lib/profile";

export type PendingProjectImages = Record<string, File[]>;

export interface ImageUploadProgress {
  completed: number;
  total: number;
  projectId: string;
}

export interface ProjectImageUploadResult {
  projects: Project[];
  /** Only images not yet uploaded remain here; successful files are removed to prevent repeats. */
  remainingFiles: PendingProjectImages;
  uploadedCounts: Record<string, number>;
  uploadedTotal: number;
  error: string | null;
}

/** Upload selected files in project and selection order, stopping at the first failure. */
export async function uploadPendingProjectImages(
  projects: Project[],
  pendingFiles: PendingProjectImages,
  uploadFile: (file: File) => Promise<string>,
  onProgress?: (progress: ImageUploadProgress) => void,
): Promise<ProjectImageUploadResult> {
  const nextProjects = projects.map((project) => ({ ...project, images: getProjectImages(project) }));
  const remainingFiles: PendingProjectImages = Object.fromEntries(
    Object.entries(pendingFiles).filter(([, files]) => files.length > 0),
  );
  const uploadedCounts: Record<string, number> = {};
  const total = Object.values(pendingFiles).reduce((sum, files) => sum + files.length, 0);
  let attempted = 0;
  let uploadedTotal = 0;
  let error: string | null = null;

  for (const project of nextProjects) {
    const files = pendingFiles[project.id] || [];
    if (files.length === 0) continue;
    const uploadedUrls: string[] = [];

    for (const [index, file] of files.entries()) {
      attempted += 1;
      onProgress?.({ completed: attempted, total, projectId: project.id });
      try {
        uploadedUrls.push(await uploadFile(file));
        uploadedCounts[project.id] = (uploadedCounts[project.id] || 0) + 1;
        uploadedTotal += 1;
      } catch (uploadError) {
        remainingFiles[project.id] = files.slice(index);
        error = uploadError instanceof Error ? uploadError.message : "Image upload failed.";
        break;
      }
    }

    if (uploadedUrls.length > 0) {
      project.images = [...getProjectImages(project), ...uploadedUrls];
      project.imageUrl = undefined;
    }

    if (!error) delete remainingFiles[project.id];
    else break;
  }

  return { projects: nextProjects, remainingFiles, uploadedCounts, uploadedTotal, error };
}
