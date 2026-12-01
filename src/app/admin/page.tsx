"use client";
/* eslint-disable @next/next/no-img-element -- admin previews support arbitrary uploaded image URLs. */

import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getProjectImages, getProjects, type Profile, type Project } from "@/lib/profile";
import { uploadPendingProjectImages } from "@/lib/upload-project-images";
import { includePendingProjectImageUrls, isValidProjectImageUrl } from "@/lib/project-image-urls";
import {
  Save,
  Plus,
  BriefcaseBusiness,
  X,
  ArrowLeft,
  User,
  FileText,
  Image as ImageIcon,
  Link2,
  Loader2,
  ToggleLeft,
  ToggleRight,
  Lock,
  Eye,
  EyeOff,
  Upload,
  MoveUp,
  MoveDown,
  Trash2,
} from "lucide-react";

const ADMIN_PASSWORD = "admin123";
type EditableProfile = Omit<Profile, "id" | "projects"> & { projects: Project[] };

const defaultProfile: EditableProfile = {
  name: "",
  nameHighlight: "",
  badge: "",
  subtitle: "",
  bio: "",
  avatarUrl: "",
  skills: [],
  links: {
    linkedin: "",
    github: "",
    website: "",
    facebook: "",
    instagram: "",
    email: "",
    phone: "",
    whatsapp: "",
  },
  available: true,
  projects: [],
};

function profileToForm(profile: Profile): EditableProfile {
  return {
    name: profile.name || "",
    nameHighlight: profile.nameHighlight || "",
    badge: profile.badge || "",
    subtitle: profile.subtitle || "",
    bio: profile.bio || "",
    avatarUrl: profile.avatarUrl || "",
    skills: profile.skills || [],
    links: profile.links || {},
    available: profile.available ?? true,
    projects: getProjects(profile).map((project, index) => ({
      ...project,
      id: project.id || `project-${index + 1}`,
      technologies: Array.isArray(project.technologies) ? project.technologies : [],
      images: getProjectImages(project),
    })),
  };
}


function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      localStorage.setItem("admin_auth", "true");
      onLogin();
    } else {
      setError("Wrong password");
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
  }

  return (
    <div className="min-h-screen bg-neutral-900 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm"
      >
        <div className="bg-neutral-800/80 border border-neutral-700 rounded-2xl p-8">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
              <Lock className="w-8 h-8 text-rose-500" />
            </div>
          </div>
          <h1 className="text-xl font-bold text-center text-white mb-2">Admin Panel</h1>
          <p className="text-sm text-neutral-400 text-center mb-6">
            Enter password to access admin settings
          </p>

          <form onSubmit={handleSubmit}>
            <motion.div
              animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}}
              transition={{ duration: 0.4 }}
              className="relative mb-4"
            >
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                className="w-full px-4 py-3 pr-12 bg-neutral-900 border border-neutral-700 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-rose-500/50 focus:border-rose-500 transition-all"
                placeholder="Password"
                autoFocus
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </motion.div>

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm text-red-400 mb-4 text-center"
              >
                {error}
              </motion.p>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 rounded-xl font-bold text-sm transition-all shadow-lg"
            >
              Login
            </button>
          </form>

          <Link
            href="/"
            className="flex items-center justify-center gap-2 mt-6 text-sm text-neutral-500 hover:text-neutral-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Card
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [form, setForm] = useState<EditableProfile>(defaultProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newSkill, setNewSkill] = useState("");
  const [message, setMessage] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [avatarPreviewFailed, setAvatarPreviewFailed] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [projectImageFiles, setProjectImageFiles] = useState<Record<string, File[]>>({});
  const [projectImagePreviews, setProjectImagePreviews] = useState<Record<string, string[]>>({});
  const [projectImageUrlDrafts, setProjectImageUrlDrafts] = useState<Record<string, string>>({});
  const [uploadingProjectId, setUploadingProjectId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const saveInProgressRef = useRef(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsAuthenticated(localStorage.getItem("admin_auth") === "true");
      setCheckingAuth(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!showAvatarModal) return;
    function closeAvatarWithEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setShowAvatarModal(false);
    }
    window.addEventListener("keydown", closeAvatarWithEscape);
    return () => window.removeEventListener("keydown", closeAvatarWithEscape);
  }, [showAvatarModal]);

  useEffect(() => {
    if (!isAuthenticated) return;
    async function fetchProfile() {
      try {
        const res = await fetch("/api/profile");
        const data = await res.json();
        if (data.profile) {
          setProfile(data.profile);
          setForm(profileToForm(data.profile));
        } else {
          await fetch("/api/profile/seed", { method: "POST" });
          const res2 = await fetch("/api/profile");
          const data2 = await res2.json();
          if (data2.profile) {
            setProfile(data2.profile);
            setForm(profileToForm(data2.profile));
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, [isAuthenticated]);

  function updateField<K extends keyof EditableProfile>(
    field: K,
    value: EditableProfile[K]
  ) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function updateLink(key: string, value: string) {
    setForm((prev) => ({
      ...prev,
      links: { ...prev.links, [key]: value },
    }));
  }

  function addProject() {
    const id = globalThis.crypto?.randomUUID?.() || `project-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    setForm((prev) => ({
      ...prev,
      projects: [...prev.projects, { id, title: "", description: "", technologies: [], images: [], demoUrl: "", demoLabel: "View Project", githubUrl: "" }],
    }));
  }

  function updateProjectField<K extends keyof Project>(projectId: string, field: K, value: Project[K]) {
    setForm((prev) => ({
      ...prev,
      projects: prev.projects.map((project) => project.id === projectId ? { ...project, [field]: value } : project),
    }));
  }

  function removeProject(projectId: string) {
    (projectImagePreviews[projectId] || []).forEach((preview) => URL.revokeObjectURL(preview));
    setForm((prev) => ({ ...prev, projects: prev.projects.filter((project) => project.id !== projectId) }));
    setProjectImageFiles((prev) => { const next = { ...prev }; delete next[projectId]; return next; });
    setProjectImagePreviews((prev) => { const next = { ...prev }; delete next[projectId]; return next; });
    setProjectImageUrlDrafts((prev) => { const next = { ...prev }; delete next[projectId]; return next; });
  }

  function moveProject(projectId: string, direction: -1 | 1) {
    setForm((prev) => {
      const projects = [...prev.projects];
      const index = projects.findIndex((project) => project.id === projectId);
      const destination = index + direction;
      if (index < 0 || destination < 0 || destination >= projects.length) return prev;
      [projects[index], projects[destination]] = [projects[destination], projects[index]];
      return { ...prev, projects };
    });
  }

  function updateProjectImages(projectId: string, images: string[]) {
    updateProjectField(projectId, "images", images);
    // Once a new list is present, it is authoritative (including an empty list).
    updateProjectField(projectId, "imageUrl", undefined);
  }

  function selectProjectImages(projectId: string, selection?: FileList | null) {
    const selectedFiles = Array.from(selection || []);
    if (!selectedFiles.length) return;
    const currentFiles = projectImageFiles[projectId] || [];
    const existingKeys = new Set(currentFiles.map((file) => `${file.name}:${file.size}:${file.lastModified}`));
    const newFiles = selectedFiles.filter((file) => {
      const key = `${file.name}:${file.size}:${file.lastModified}`;
      if (existingKeys.has(key)) return false;
      existingKeys.add(key);
      return true;
    });
    if (!newFiles.length) {
      setMessage("Those images are already in the upload queue.");
      return;
    }
    setProjectImageFiles((previous) => ({ ...previous, [projectId]: [...(previous[projectId] || []), ...newFiles] }));
    setProjectImagePreviews((previous) => ({
      ...previous,
      [projectId]: [...(previous[projectId] || []), ...newFiles.map((file) => URL.createObjectURL(file))],
    }));
    setMessage(`${newFiles.length} image(s) added to the upload queue.`);
  }

  function removePendingProjectImage(projectId: string, index: number) {
    const previews = projectImagePreviews[projectId] || [];
    if (previews[index]) URL.revokeObjectURL(previews[index]);
    setProjectImageFiles((previous) => ({
      ...previous,
      [projectId]: (previous[projectId] || []).filter((_, fileIndex) => fileIndex !== index),
    }));
    setProjectImagePreviews((previous) => ({
      ...previous,
      [projectId]: (previous[projectId] || []).filter((_, previewIndex) => previewIndex !== index),
    }));
  }

  function moveProjectImage(projectId: string, index: number, direction: -1 | 1) {
    const project = form.projects.find((item) => item.id === projectId);
    if (!project) return;
    const images = getProjectImages(project);
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    [images[index], images[target]] = [images[target], images[index]];
    updateProjectImages(projectId, images);
  }

  function removeProjectImageAt(projectId: string, index: number) {
    const project = form.projects.find((item) => item.id === projectId);
    if (!project) return;
    updateProjectImages(projectId, getProjectImages(project).filter((_, imageIndex) => imageIndex !== index));
  }

  function addProjectImageUrl(projectId: string) {
    const imageUrl = (projectImageUrlDrafts[projectId] || "").trim();
    if (!imageUrl) return;
    if (!isValidProjectImageUrl(imageUrl)) {
      setMessage("Enter a valid http(s) image URL or a root-relative path such as /uploads/image.png.");
      return;
    }
    const project = form.projects.find((item) => item.id === projectId);
    if (!project) return;
    const currentImages = getProjectImages(project);
    if (currentImages.includes(imageUrl)) {
      setMessage("That image is already in this project.");
      return;
    }
    updateProjectImages(projectId, [...currentImages, imageUrl]);
    setProjectImageUrlDrafts((previous) => ({ ...previous, [projectId]: "" }));
  }

  async function uploadProjectImageFile(file: File): Promise<string> {
    const data = new FormData();
    data.append("file", file);
    const response = await fetch("/api/upload", { method: "POST", body: data });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.url) {
      throw new Error(result.error || `Image upload failed (HTTP ${response.status}).`);
    }
    return result.url as string;
  }

  async function uploadProjectImages(projectId: string) {
    const files = projectImageFiles[projectId] || [];
    if (!files.length || uploadingProjectId || saving) return;
    setUploadingProjectId(projectId);
    const uploaded: string[] = [];
    const previews = projectImagePreviews[projectId] || [];
    let failedIndex = -1;
    let failureMessage = "";
    for (const [index, file] of files.entries()) {
      setMessage(`Uploading project images (${index + 1}/${files.length})…`);
      try {
        uploaded.push(await uploadProjectImageFile(file));
        if (previews[index]) URL.revokeObjectURL(previews[index]);
      } catch (error) {
        failedIndex = index;
        failureMessage = error instanceof Error ? error.message : "Image upload failed.";
        break;
      }
    }
    if (uploaded.length) {
      const current = form.projects.find((item) => item.id === projectId);
      updateProjectImages(projectId, [...(current ? getProjectImages(current) : []), ...uploaded]);
    }
    const failedFiles = failedIndex < 0 ? [] : files.slice(failedIndex);
    const failedPreviews = failedIndex < 0 ? [] : previews.slice(failedIndex);
    setProjectImageFiles((previous) => ({ ...previous, [projectId]: failedFiles }));
    setProjectImagePreviews((previous) => ({ ...previous, [projectId]: failedPreviews }));
    setMessage(failedIndex >= 0
      ? `${failureMessage} ${failedFiles.length} image(s) remain selected; uploaded images were kept in order.`
      : `${uploaded.length} project image(s) uploaded.`);
    setUploadingProjectId(null);
  }

  async function replaceProjectImage(projectId: string, index: number, file?: File) {
    if (!file || uploadingProjectId || saving) return;
    setUploadingProjectId(projectId);
    setMessage("Uploading replacement image…");
    try {
      const url = await uploadProjectImageFile(file);
      const project = form.projects.find((item) => item.id === projectId);
      if (project) {
        const images = getProjectImages(project);
        images[index] = url;
        updateProjectImages(projectId, images);
      }
      setMessage("Replacement image uploaded. Save changes to publish it.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Image upload failed. Your project edits are still here; retry the upload.");
    } finally {
      setUploadingProjectId(null);
    }
  }

  function addSkill() {
    if (newSkill.trim() && !form.skills.includes(newSkill.trim())) {
      setForm((prev) => ({ ...prev, skills: [...prev.skills, newSkill.trim()] }));
      setNewSkill("");
    }
  }

  function removeSkill(skill: string) {
    setForm((prev) => ({ ...prev, skills: prev.skills.filter((s) => s !== skill) }));
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setAvatarPreviewFailed(false);
      const reader = new FileReader();
      reader.onloadend = () => setPreviewUrl(reader.result as string);
      reader.readAsDataURL(file);
      e.currentTarget.value = "";
    }
  }

  async function uploadAvatarFile(file: File): Promise<string> {
    const data = new FormData();
    data.append("file", file);
    const response = await fetch("/api/upload", { method: "POST", body: data });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || typeof result.url !== "string") {
      throw new Error(result.error || `Avatar upload failed (HTTP ${response.status}).`);
    }
    return result.url;
  }

  async function handleUpload() {
    if (!selectedFile) return;
    setUploading(true);
    try {
      const imageUrl = await uploadAvatarFile(selectedFile);
      updateField("avatarUrl", imageUrl);
      setSelectedFile(null);
      setPreviewUrl(null);
      setAvatarPreviewFailed(false);
      setMessage("Image uploaded. Save changes to publish it.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Avatar upload failed. Try an image URL or check Preview Blob configuration.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSave() {
    if (saveInProgressRef.current || saving || uploading || uploadingProjectId) return;
    const urlDrafts = includePendingProjectImageUrls(form.projects, projectImageUrlDrafts);
    if (urlDrafts.error) {
      setMessage(urlDrafts.error);
      return;
    }
    if (form.projects.some((project) => !project.title.trim())) {
      setMessage("Give each project a title or remove the empty project before saving.");
      return;
    }

    saveInProgressRef.current = true;
    setSaving(true);
    setMessage("");
    const saveForm: EditableProfile = {
      ...form,
      links: { ...form.links },
      projects: urlDrafts.projects.map((project) => ({ ...project, images: getProjectImages(project) })),
    };
    const totalFiles = Object.values(projectImageFiles).reduce((total, files) => total + files.length, 0);

    try {
      if (selectedFile) {
        setMessage("Uploading profile image…");
        setUploading(true);
        try {
          const uploadedAvatarUrl = await uploadAvatarFile(selectedFile);
          saveForm.avatarUrl = uploadedAvatarUrl;
          setForm((previous) => ({ ...previous, avatarUrl: uploadedAvatarUrl }));
          setSelectedFile(null);
          setPreviewUrl(null);
          setAvatarPreviewFailed(false);
        } finally {
          setUploading(false);
        }
      }

      if (totalFiles > 0) {
        const uploaded = await uploadPendingProjectImages(
          saveForm.projects,
          projectImageFiles,
          uploadProjectImageFile,
          ({ completed, total }) => setMessage(`Uploading project images (${completed}/${total})…`),
        );
        saveForm.projects = uploaded.projects;

        for (const [projectId, selectedFiles] of Object.entries(projectImageFiles)) {
          if (!selectedFiles.length) continue;
          const completedForProject = uploaded.uploadedCounts[projectId] || 0;
          const previews = projectImagePreviews[projectId] || [];
          previews.slice(0, completedForProject).forEach((preview) => URL.revokeObjectURL(preview));
          setProjectImageFiles((previous) => ({
            ...previous,
            [projectId]: uploaded.remainingFiles[projectId] || [],
          }));
          setProjectImagePreviews((previous) => ({
            ...previous,
            [projectId]: previews.slice(completedForProject),
          }));
        }

        // Keep uploaded URLs in the form even if a later upload or profile save fails.
        setForm((previous) => ({
          ...previous,
          projects: previous.projects.map((project) => {
            const uploadedProject = uploaded.projects.find((item) => item.id === project.id);
            return uploadedProject && (uploaded.uploadedCounts[project.id] || 0) > 0
              ? { ...project, images: getProjectImages(uploadedProject), imageUrl: undefined }
              : project;
          }),
        }));

        if (uploaded.error) {
          const remaining = Object.values(uploaded.remainingFiles).reduce((count, files) => count + files.length, 0);
          setMessage(`${uploaded.error} ${remaining} image(s) remain selected. Nothing was saved to the profile; successfully uploaded URLs are retained in the form. Retry Save Changes.`);
          return;
        }
      }

      setMessage("Saving profile…");
      const response = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(saveForm),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.profile) {
        throw new Error(result.error || `Profile save failed (HTTP ${response.status}). Uploaded image URLs remain in the form; retry Save Changes.`);
      }

      setProfile(result.profile);
      setForm(profileToForm(result.profile));
      setProjectImageUrlDrafts({});
      setMessage("Profile and project images saved successfully!");
    } catch (error) {
      setMessage(error instanceof Error
        ? `${error.message} Your edits and successfully uploaded image URLs remain in the form; retry Save Changes.`
        : "Save failed. Your edits and successfully uploaded image URLs remain in the form; retry Save Changes.");
    } finally {
      setSaving(false);
      saveInProgressRef.current = false;
    }
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-neutral-900 flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-rose-500 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginScreen onLogin={() => setIsAuthenticated(true)} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-900 flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-rose-500 animate-spin" />
      </div>
    );
  }

  const inputClasses =
    "w-full px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-rose-500/50 focus:border-rose-500 transition-all";

  const labelClasses = "flex items-center gap-2 text-sm font-medium text-neutral-300 mb-2";
  const avatarPreviewSource = previewUrl || form.avatarUrl || "/uploads/profile-avatar-art.webp";
  const avatarDisplaySource = avatarPreviewFailed ? "/uploads/profile-avatar-art.webp" : avatarPreviewSource;

  return (
    <div className="min-h-screen bg-neutral-900 text-white">
      {saving && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-neutral-950/60 p-5 backdrop-blur-[2px]" role="status" aria-live="polite">
          <div className="flex max-w-lg items-center gap-3 rounded-2xl border border-neutral-600 bg-neutral-800 px-5 py-4 text-sm font-semibold text-white shadow-2xl">
            <Loader2 className="h-5 w-5 shrink-0 animate-spin text-rose-400" />
            <span>{message || "Saving changes…"}</span>
          </div>
        </div>
      )}
      {/* Header */}
      <div className="border-b border-neutral-800 bg-neutral-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-neutral-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm">Back to Card</span>
          </Link>
          <h1 className="text-lg font-bold">Admin Panel</h1>
          <button
            onClick={handleSave}
            disabled={saving || uploading || Boolean(uploadingProjectId)}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 rounded-xl font-medium text-sm transition-all disabled:from-neutral-600 disabled:to-neutral-600 disabled:opacity-100 shadow-lg"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Message */}
        <AnimatePresence>
          {message && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`mb-6 px-4 py-3 rounded-xl text-sm font-medium ${
                message.toLowerCase().includes("successfully") || message.toLowerCase().includes("uploaded.")
                  ? "bg-emerald-900/50 border border-emerald-700 text-emerald-300"
                  : message.startsWith("Uploading") || message.startsWith("Saving profile")
                    ? "bg-sky-900/50 border border-sky-700 text-sky-200"
                    : "bg-red-900/50 border border-red-700 text-red-300"
              }`}
            >
              {message}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Basic Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-neutral-800/50 border border-neutral-700 rounded-2xl p-6 mb-6"
        >
          <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
            <User className="w-5 h-5 text-rose-500" />
            Basic Information
          </h2>

          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClasses}>First Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  className={inputClasses}
                  placeholder="Ahmed Osman"
                />
              </div>
              <div>
                <label className={labelClasses}>Highlighted Name</label>
                <input
                  type="text"
                  value={form.nameHighlight}
                  onChange={(e) => updateField("nameHighlight", e.target.value)}
                  className={inputClasses}
                  placeholder="Elsisi"
                />
              </div>
            </div>

            <div>
              <label className={labelClasses}>Badge</label>
              <input
                type="text"
                value={form.badge}
                onChange={(e) => updateField("badge", e.target.value)}
                className={inputClasses}
                placeholder="IT SPECIALIST"
              />
            </div>

            <div>
              <label className={labelClasses}>Subtitle / Job Line</label>
              <input
                type="text"
                value={form.subtitle}
                onChange={(e) => updateField("subtitle", e.target.value)}
                className={inputClasses}
                placeholder="IT Technical Support · Company · Flutter Expert"
              />
            </div>

            <div>
              <label className={labelClasses}>
                <FileText className="w-4 h-4" /> Bio
              </label>
              <textarea
                value={form.bio}
                onChange={(e) => updateField("bio", e.target.value)}
                rows={4}
                className={inputClasses}
                placeholder="Short bio about yourself"
              />
            </div>

            <div>
              <label className={labelClasses}>
                <ImageIcon className="w-4 h-4" /> Avatar
              </label>

              {/* Preview */}
              <div className="mb-3 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  aria-label="View avatar image full size"
                  onClick={() => setShowAvatarModal(true)}
                  className="group inline-flex items-center gap-3 rounded-xl text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
                >
                  <span className="relative block h-20 w-20 overflow-hidden rounded-xl border border-neutral-600 bg-neutral-900">
                    <img
                      src={avatarDisplaySource}
                      alt=""
                      onError={() => setAvatarPreviewFailed(true)}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute inset-0 grid place-items-center bg-black/0 text-white opacity-0 transition group-hover:bg-black/40 group-hover:opacity-100">
                      <Eye className="h-5 w-5" />
                    </span>
                  </span>
                  <span className="max-w-48 text-xs text-neutral-300">Click the image to preview it full size.</span>
                </button>
                {(form.avatarUrl || selectedFile) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFile(null);
                      setPreviewUrl(null);
                      setAvatarPreviewFailed(false);
                      updateField("avatarUrl", "");
                    }}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-red-300 transition hover:bg-red-950/40 hover:text-red-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
                  >
                    <X className="h-4 w-4" /> Remove image
                  </button>
                )}
                {avatarPreviewFailed && <p className="basis-full text-xs text-amber-300">The image URL could not be loaded; a fallback avatar is shown.</p>}
              </div>

              {/* File Upload */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              <div className="flex gap-2 mb-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 px-4 py-2.5 bg-neutral-700 hover:bg-neutral-600 rounded-xl text-sm transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  {selectedFile ? selectedFile.name : "Choose from device"}
                </button>
                {selectedFile && (
                  <button
                    type="button"
                    onClick={handleUpload}
                    disabled={uploading}
                    className="flex items-center gap-2 px-4 py-2.5 bg-rose-600 hover:bg-rose-500 rounded-xl text-sm font-medium transition-colors disabled:bg-neutral-600 disabled:opacity-100"
                  >
                    {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    Upload
                  </button>
                )}
              </div>

              {/* Or URL */}
              <p className="text-xs text-neutral-500 mb-1.5">Or paste image URL:</p>
              <input
                type="url"
                value={form.avatarUrl || ""}
                onChange={(event) => {
                  setSelectedFile(null);
                  setPreviewUrl(null);
                  setAvatarPreviewFailed(false);
                  updateField("avatarUrl", event.target.value);
                }}
                className={inputClasses}
                placeholder="https://example.com/avatar.jpg"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => updateField("available", !form.available)}
                className="flex items-center gap-2 text-sm"
              >
                {form.available ? (
                  <ToggleRight className="w-6 h-6 text-rose-500" />
                ) : (
                  <ToggleLeft className="w-6 h-6 text-neutral-500" />
                )}
                <span className={form.available ? "text-rose-400" : "text-neutral-400"}>
                  Available Now
                </span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* Projects */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="mb-6 rounded-2xl border border-neutral-700 bg-neutral-800/50 p-6"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <BriefcaseBusiness className="h-5 w-5 text-rose-500" />
              Projects
            </h2>
            <button
              type="button"
              onClick={addProject}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#c5005f] px-4 text-sm font-semibold text-white transition hover:bg-[#a60050] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Plus className="h-4 w-4" /> Add Project
            </button>
          </div>

          {form.projects.length === 0 ? (
            <p className="rounded-xl border border-dashed border-neutral-600 px-4 py-5 text-sm text-neutral-300">
              No projects saved. Add a project to show the Projects section on your card.
            </p>
          ) : (
            <div className="space-y-5">
              {form.projects.map((project, index) => {
                const images = getProjectImages(project);
                const pendingFiles = projectImageFiles[project.id] || [];
                const pendingPreviews = projectImagePreviews[project.id] || [];
                return (
                  <article key={project.id} className="rounded-xl border border-neutral-700 bg-neutral-900/70 p-4 sm:p-5">
                    <div className="mb-5 flex items-center justify-between gap-3">
                      <h3 className="text-sm font-bold text-white">Project {index + 1}{project.title ? ` · ${project.title}` : ""}</h3>
                      <div className="flex items-center gap-1">
                        <button type="button" aria-label={`Move ${project.title || `project ${index + 1}`} up`} title="Move up" disabled={index === 0} onClick={() => moveProject(project.id, -1)} className="rounded-lg p-2 text-neutral-300 hover:bg-neutral-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-100 disabled:text-neutral-400"><MoveUp className="h-4 w-4" /></button>
                        <button type="button" aria-label={`Move ${project.title || `project ${index + 1}`} down`} title="Move down" disabled={index === form.projects.length - 1} onClick={() => moveProject(project.id, 1)} className="rounded-lg p-2 text-neutral-300 hover:bg-neutral-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-100 disabled:text-neutral-400"><MoveDown className="h-4 w-4" /></button>
                        <button type="button" aria-label={`Delete ${project.title || `project ${index + 1}`}`} title="Delete project" onClick={() => removeProject(project.id)} className="rounded-lg p-2 text-red-300 hover:bg-red-950/60 hover:text-red-200"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>

                    <label className="mb-4 flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-neutral-700 bg-neutral-800/80 px-3 text-sm text-neutral-100">
                      <input
                        type="checkbox"
                        checked={project.isVisible !== false}
                        onChange={(event) => updateProjectField(project.id, "isVisible", event.target.checked)}
                        className="h-4 w-4 accent-rose-600"
                      />
                      <span className="font-semibold">Show on public card</span>
                      {project.isVisible === false && <span className="ml-auto rounded-full bg-neutral-700 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-neutral-300">Hidden</span>}
                    </label>

                    <div className="space-y-4">
                      <div>
                        <label className={labelClasses} htmlFor={`project-title-${project.id}`}>Title</label>
                        <input id={`project-title-${project.id}`} type="text" value={project.title} onChange={(event) => updateProjectField(project.id, "title", event.target.value)} className={inputClasses} placeholder="Project name" />
                      </div>
                      <div>
                        <label className={labelClasses} htmlFor={`project-description-${project.id}`}>Short description</label>
                        <textarea id={`project-description-${project.id}`} value={project.description} onChange={(event) => updateProjectField(project.id, "description", event.target.value)} rows={2} className={inputClasses} placeholder="What does this project do?" />
                      </div>
                      <div>
                        <label className={labelClasses} htmlFor={`project-tech-${project.id}`}>Tags (comma separated)</label>
                        <input id={`project-tech-${project.id}`} type="text" value={project.technologies.join(", ")} onChange={(event) => updateProjectField(project.id, "technologies", event.target.value.split(",").map((technology) => technology.trim()).filter(Boolean))} className={inputClasses} placeholder="EdTech, Academy Management, AI Assistant" />
                      </div>

                      <div>
                        <label className={labelClasses}>Project images (first image is the cover)</label>
                        {images.length > 0 ? (
                          <div className="mb-4 grid gap-3 sm:grid-cols-2">
                            {images.map((imageUrl, imageIndex) => (
                              <div key={`${imageUrl}-${imageIndex}`} className="min-w-0 rounded-xl border border-neutral-700 bg-neutral-800 p-2">
                                <div className="flex h-48 items-center justify-center overflow-hidden rounded-lg bg-neutral-900">
                                  <img src={imageUrl} alt={`${project.title || "Project"} image ${imageIndex + 1} preview`} onError={(event) => { event.currentTarget.style.visibility = "hidden"; }} className="max-h-full max-w-full object-contain" />
                                </div>
                                <div className="mt-2 flex items-center justify-between gap-2">
                                  <span className="truncate text-xs font-semibold text-neutral-200">{imageIndex === 0 ? "Cover image" : `Image ${imageIndex + 1}`}</span>
                                  <div className="flex shrink-0 items-center gap-1">
                                    <button type="button" aria-label={`Move image ${imageIndex + 1} up`} title="Move image up" disabled={imageIndex === 0} onClick={() => moveProjectImage(project.id, imageIndex, -1)} className="rounded-md p-2 text-neutral-300 hover:bg-neutral-700 disabled:opacity-40"><MoveUp className="h-4 w-4" /></button>
                                    <button type="button" aria-label={`Move image ${imageIndex + 1} down`} title="Move image down" disabled={imageIndex === images.length - 1} onClick={() => moveProjectImage(project.id, imageIndex, 1)} className="rounded-md p-2 text-neutral-300 hover:bg-neutral-700 disabled:opacity-40"><MoveDown className="h-4 w-4" /></button>
                                    <label htmlFor={`replace-project-image-${project.id}-${imageIndex}`} className="cursor-pointer rounded-md p-2 text-neutral-300 hover:bg-neutral-700" title="Replace image"><Upload className="h-4 w-4" /></label>
                                    <input id={`replace-project-image-${project.id}-${imageIndex}`} type="file" accept="image/*" className="sr-only" onChange={(event) => replaceProjectImage(project.id, imageIndex, event.target.files?.[0])} />
                                    <button type="button" aria-label={`Remove image ${imageIndex + 1}`} onClick={() => removeProjectImageAt(project.id, imageIndex)} className="rounded-md p-2 text-red-300 hover:bg-red-950/50"><X className="h-4 w-4" /></button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : <p className="mb-3 text-xs text-neutral-400">No images added. Upload or add an image URL.</p>}

                        <label className="mb-2 block text-xs text-neutral-300" htmlFor={`project-image-url-${project.id}`}>Add image by URL</label>
                        <div className="flex flex-col gap-2 sm:flex-row">
                          <input id={`project-image-url-${project.id}`} type="url" value={projectImageUrlDrafts[project.id] || ""} onChange={(event) => setProjectImageUrlDrafts((previous) => ({ ...previous, [project.id]: event.target.value }))} className={inputClasses} placeholder="https://example.com/screenshot.png" />
                          <button type="button" onClick={() => addProjectImageUrl(project.id)} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-neutral-700 px-4 text-sm font-semibold hover:bg-neutral-600"><Plus className="h-4 w-4" /> Add URL</button>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <label htmlFor={`project-image-files-${project.id}`} aria-disabled={uploadingProjectId === project.id || saving} className={`inline-flex min-h-10 items-center gap-2 rounded-xl border border-neutral-600 px-3 text-xs font-semibold text-neutral-100 ${uploadingProjectId === project.id || saving ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:bg-neutral-700"}`}>
                            <Upload className="h-4 w-4" /> {pendingFiles.length ? "Add more images" : "Choose multiple images"}
                          </label>
                          <input id={`project-image-files-${project.id}`} type="file" accept="image/*" multiple disabled={uploadingProjectId === project.id || saving} className="sr-only" onChange={(event) => { selectProjectImages(project.id, event.target.files); event.currentTarget.value = ""; }} />
                          {pendingFiles.length > 0 && (
                            <button type="button" disabled={uploadingProjectId === project.id || saving} onClick={() => uploadProjectImages(project.id)} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#c5005f] px-3 text-xs font-semibold text-white transition hover:bg-[#a60050] disabled:bg-neutral-600">
                              {uploadingProjectId === project.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} Upload selected to storage
                            </button>
                          )}
                        </div>
                        {pendingPreviews.length > 0 && (
                          <div className="mt-3 rounded-xl border border-neutral-700 bg-neutral-900/70 p-3" aria-label="Selected images preview">
                            <div className="mb-3 flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold text-neutral-200">Ready to upload <span className="text-neutral-400">· {pendingFiles.length} image(s)</span></p>
                              <span className="text-[11px] text-neutral-400">Added in this order</span>
                            </div>
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                              {pendingPreviews.map((preview, previewIndex) => (
                                <div key={`${preview}-${previewIndex}`} className="relative min-w-0 overflow-hidden rounded-lg border border-neutral-700 bg-neutral-800">
                                  <img src={preview} alt={`Selected image ${previewIndex + 1} preview`} className="h-24 w-full object-contain" />
                                  <div className="flex items-center justify-between gap-1 border-t border-neutral-700 px-2 py-1.5">
                                    <span className="truncate text-[10px] text-neutral-300">{pendingFiles[previewIndex]?.name || `Image ${previewIndex + 1}`}</span>
                                    <button type="button" aria-label={`Remove selected image ${previewIndex + 1}`} title="Remove from upload queue" disabled={uploadingProjectId === project.id || saving} onClick={() => removePendingProjectImage(project.id, previewIndex)} className="shrink-0 rounded-md p-1 text-neutral-300 hover:bg-red-950/60 hover:text-red-200 disabled:opacity-50"><X className="h-4 w-4" /></button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        <p className="mt-2 text-xs text-neutral-400">Choose several at once or add more before uploading. Your existing project images stay in place; newly uploaded images are appended and can be reordered before saving.</p>
                      </div>

                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div>
                          <label className={labelClasses} htmlFor={`project-demo-${project.id}`}>Website / demo URL</label>
                          <input id={`project-demo-${project.id}`} type="url" value={project.demoUrl || ""} onChange={(event) => updateProjectField(project.id, "demoUrl", event.target.value)} className={inputClasses} placeholder="https://..." />
                        </div>
                        <div>
                          <label className={labelClasses} htmlFor={`project-demo-label-${project.id}`}>Website button label</label>
                          <input id={`project-demo-label-${project.id}`} type="text" value={project.demoLabel || "View Project"} onChange={(event) => updateProjectField(project.id, "demoLabel", event.target.value)} className={inputClasses} placeholder="Visit Website" />
                        </div>
                        <div className="md:col-span-2">
                          <label className={labelClasses} htmlFor={`project-github-${project.id}`}>GitHub URL (optional)</label>
                          <input id={`project-github-${project.id}`} type="url" value={project.githubUrl || ""} onChange={(event) => updateProjectField(project.id, "githubUrl", event.target.value)} className={inputClasses} placeholder="https://github.com/..." />
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* Skills */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-neutral-800/50 border border-neutral-700 rounded-2xl p-6 mb-6"
        >
          <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
            <FileText className="w-5 h-5 text-rose-500" />
            Expertise / Skills
          </h2>

          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
              className={inputClasses}
              placeholder="Add a skill (e.g. Flutter)"
            />
            <button
              type="button"
              aria-label="Add skill"
              onClick={addSkill}
              className="px-4 py-3 bg-neutral-700 hover:bg-neutral-600 rounded-xl transition-colors"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {form.skills.map((skill) => (
              <motion.span
                key={skill}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-700 rounded-lg text-sm"
              >
                {skill}
                <button
                  type="button"
                  aria-label={`Remove ${skill}`}
                  onClick={() => removeSkill(skill)}
                  className="text-neutral-300 hover:text-red-300 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.span>
            ))}
          </div>
        </motion.div>

        {/* Social Links */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-neutral-800/50 border border-neutral-700 rounded-2xl p-6 mb-6"
        >
          <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
            <Link2 className="w-5 h-5 text-rose-500" />
            Social Links
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { key: "linkedin", label: "LinkedIn" },
              { key: "github", label: "GitHub" },
              { key: "website", label: "Website" },
              { key: "facebook", label: "Facebook" },
              { key: "instagram", label: "Instagram" },
              { key: "email", label: "Email (mailto:)" },
              { key: "phone", label: "Phone (tel:)" },
              { key: "whatsapp", label: "WhatsApp" },
            ].map(({ key, label }) => (
              <div key={key}>
                <label className={labelClasses}>{label}</label>
                <input
                  type="text"
                  value={(form.links[key as keyof typeof form.links] as string) || ""}
                  onChange={(e) => updateLink(key, e.target.value)}
                  className={inputClasses}
                  placeholder={`Enter ${label} URL`}
                />
              </div>
            ))}
          </div>
        </motion.div>

        {/* Save Button Bottom */}
        <div className="flex justify-end pb-8">
          <button
            onClick={handleSave}
            disabled={saving || uploading || Boolean(uploadingProjectId)}
            className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 rounded-xl font-bold text-base transition-all disabled:from-neutral-600 disabled:to-neutral-600 disabled:opacity-100 shadow-lg"
          >
            {saving ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Save className="w-5 h-5" />
            )}
            {saving ? "Saving…" : "Save All Changes"}
          </button>
        </div>
        <AnimatePresence>
          {showAvatarModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
              onClick={() => setShowAvatarModal(false)}
            >
              <motion.section
                role="dialog"
                aria-modal="true"
                aria-label="Full-size avatar preview"
                initial={{ opacity: 0, scale: 0.96, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 8 }}
                className="relative flex max-h-[92dvh] max-w-[92vw] items-center justify-center rounded-2xl border border-white/15 bg-[#11131a] p-2 shadow-2xl"
                onClick={(event) => event.stopPropagation()}
              >
                <button
                  type="button"
                  aria-label="Close avatar preview"
                  onClick={() => setShowAvatarModal(false)}
                  className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-black/70 text-white transition hover:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <X className="h-5 w-5" />
                </button>
                <img
                  src={avatarDisplaySource}
                  alt={`${form.name} ${form.nameHighlight} avatar preview`}
                  onError={() => setAvatarPreviewFailed(true)}
                  className="max-h-[86dvh] max-w-full rounded-xl object-contain"
                />
              </motion.section>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
