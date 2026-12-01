"use client";
/* eslint-disable @next/next/no-img-element -- profile and project images can use arbitrary user-managed URLs. */

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Download,
  Globe2,
  Image as ImageIcon,
  Maximize2,
  Mail,
  Phone,
  X,
} from "lucide-react";
import { faGithub, faLinkedinIn, faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { getProjectImages, getProjects, UPDATED_BIO, type Profile, type Project } from "@/lib/profile";
import { buildVCard } from "@/lib/vcard";

interface BrandDefinition {
  icon: [number, number, string[], string, string | string[]];
}

function BrandMark({ definition, className }: { definition: BrandDefinition; className?: string }) {
  const [width, height, , , pathData] = definition.icon;
  return (
    <svg aria-hidden="true" focusable="false" viewBox={`0 0 ${width} ${height}`} className={className} fill="currentColor">
      <path d={Array.isArray(pathData) ? pathData.join(" ") : pathData} />
    </svg>
  );
}

function cleanContactValue(value: string | undefined, scheme: "tel" | "mailto") {
  if (!value) return "";
  return value.startsWith(`${scheme}:`) ? value : `${scheme}:${value}`;
}

function saveContact(profile: Profile) {
  const blob = new Blob([buildVCard(profile)], { type: "text/vcard;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "ahmed-osman-elsisi.vcf";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function HomePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [showImageModal, setShowImageModal] = useState(false);
  const [showProjectImageModal, setShowProjectImageModal] = useState<string | null>(null);
  const [projectImageStatus, setProjectImageStatus] = useState<Record<string, boolean>>({});
  const [projectActiveImage, setProjectActiveImage] = useState<Record<string, string>>({});

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await fetch("/api/profile");
        const data = await res.json();
        if (data.profile) {
          setProfile(data.profile);
        } else {
          await fetch("/api/profile/seed", { method: "POST" });
          const seeded = await fetch("/api/profile");
          const seededData = await seeded.json();
          setProfile(seededData.profile || null);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, []);

  useEffect(() => {
    if (!showProjectImageModal || !profile) return;
    const currentProfile: Profile = profile;
    function handleGalleryKeys(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setShowProjectImageModal(null);
        return;
      }
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const project = getProjects(currentProfile).find((item) => item.id === showProjectImageModal);
      if (!project) return;
      const available = getProjectImages(project).filter((imageUrl) => !projectImageStatus[`${project.id}:${imageUrl}`]);
      if (available.length < 2) return;
      event.preventDefault();
      const currentImage = projectActiveImage[project.id];
      const currentIndex = Math.max(0, available.indexOf(currentImage));
      const offset = event.key === "ArrowRight" ? 1 : -1;
      const nextIndex = (currentIndex + offset + available.length) % available.length;
      setProjectActiveImage((previous) => ({ ...previous, [project.id]: available[nextIndex] }));
    }
    window.addEventListener("keydown", handleGalleryKeys);
    return () => window.removeEventListener("keydown", handleGalleryKeys);
  }, [showProjectImageModal, profile, projectActiveImage, projectImageStatus]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f6f7]">
        <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-[#c5005f] border-t-transparent" aria-label="Loading profile" />
      </main>
    );
  }

  if (!profile) {
    return <main className="flex min-h-screen items-center justify-center bg-[#f8f6f7] text-[#37333a]">No profile found.</main>;
  }

  const projects: Project[] = getProjects(profile);
  const fullName = [profile.name, profile.nameHighlight].filter(Boolean).join(" ");
  const avatarSrc = profile.avatarUrl || "/uploads/avatar-1782471975841.png";
  const jobDetails = (profile.subtitle || "").split("·").map((part) => part.trim()).filter(Boolean);
  const roleLine = jobDetails.length > 1 ? jobDetails.slice(0, 2).join(" · ") : profile.subtitle;
  const phoneHref = cleanContactValue(profile.links?.phone, "tel");
  const emailHref = cleanContactValue(profile.links?.email, "mailto");
  const projectModal = showProjectImageModal
    ? projects.find((project) => project.id === showProjectImageModal) || null
    : null;
  const projectModalImages = projectModal
    ? getProjectImages(projectModal).filter((imageUrl) => !projectImageStatus[`${projectModal.id}:${imageUrl}`])
    : [];
  const projectModalImage = projectModal
    ? projectModalImages.includes(projectActiveImage[projectModal.id])
      ? projectActiveImage[projectModal.id]
      : projectModalImages[0]
    : undefined;
  const projectModalIndex = projectModalImage ? projectModalImages.indexOf(projectModalImage) : -1;

  return (
    <main className="min-h-screen bg-[#f8f6f7] px-4 py-6 text-[#252229] sm:px-6 sm:py-10">
      <div className="mx-auto w-full max-w-6xl">
        <header className="mb-6 flex items-center justify-between gap-3 sm:mb-8">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#514c54]">Digital business card</p>
            <p className="mt-1 truncate text-xs text-[#5d5860]">Connect with {fullName}</p>
          </div>
          <div className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#e6dfe4] bg-white px-3 py-2 text-xs font-semibold text-[#39353c] shadow-sm">
            <span className={`h-2 w-2 rounded-full ${profile.available ? "bg-emerald-600" : "bg-neutral-500"}`} />
            {profile.available ? "Available now" : "Not available"}
          </div>
        </header>

        <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[0.94fr_1.06fr] lg:gap-6">
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            aria-label="Profile"
            className="min-w-0 overflow-hidden rounded-[28px] border border-[#e6dfe4] bg-white shadow-[0_18px_55px_rgba(40,25,35,0.07)]"
          >
            <div className="h-1.5 bg-[#c5005f]" />
            <div className="p-5 sm:p-8">
              <div className="flex min-w-0 items-start gap-4 sm:gap-5">
                <button
                  type="button"
                  aria-label={`View ${fullName}'s profile photo`}
                  onClick={() => setShowImageModal(true)}
                  className="group relative h-[76px] w-[76px] shrink-0 rounded-full bg-[#c5005f] p-[3px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c5005f] sm:h-[88px] sm:w-[88px]"
                >
                  <span className="block h-full w-full overflow-hidden rounded-full border-2 border-white bg-[#f3f0f2]">
                    <img src={avatarSrc} alt={fullName} className="h-full w-full object-cover" />
                  </span>
                  <span role="img" aria-label="Profile verification badge" className="absolute bottom-0 right-0 grid h-7 w-7 place-items-center rounded-full border-[3px] border-white bg-[#1684f8] text-white shadow-sm">
                    <BadgeCheck aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={2.7} />
                  </span>
                </button>
                <div className="min-w-0 pt-1">
                  <h1 className="break-words text-[22px] font-extrabold leading-tight tracking-[-0.035em] text-[#252229] sm:text-[27px]">
                    {profile.name} <span className="text-[#c0005b]">{profile.nameHighlight}</span>
                  </h1>
                  <p className="mt-2 text-sm font-bold leading-snug text-[#302c33]">Software Engineer · Flutter Developer</p>
                  {roleLine && <p className="mt-1.5 break-words text-xs leading-relaxed text-[#48434b]">{roleLine}</p>}
                </div>
              </div>

              <div className="my-6 h-px bg-[#e9e3e7]" />
              <p className="text-[14px] leading-7 text-[#38343b]">{profile.bio || UPDATED_BIO}</p>

              {profile.skills?.length > 0 && (
                <div className="mt-6">
                  <h2 className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#59545c]">Expertise</h2>
                  <div className="flex flex-wrap gap-2">
                    {profile.skills.map((skill) => (
                      <span key={skill} className="rounded-lg border border-[#e4dde2] bg-[#fcfafb] px-3 py-1.5 text-xs font-medium text-[#37333a]">{skill}</span>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-7">
                <h2 className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#59545c]">Get in touch</h2>
                <div className="grid grid-cols-2 gap-2.5">
                  {phoneHref && (
                    <a href={phoneHref} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#29262d] px-3 text-xs font-bold text-white transition-colors hover:bg-[#151319] active:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5005f]">
                      <Phone aria-hidden="true" className="h-4 w-4" /> Call
                    </a>
                  )}
                  {profile.links?.whatsapp && (
                    <a href={profile.links.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#b7d8c2] bg-white px-3 text-xs font-bold text-[#225c36] transition-colors hover:bg-[#eaf5ee] active:bg-[#dcefe3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#225c36]">
                      <BrandMark definition={faWhatsapp} className="h-4 w-4 text-[#128c4a]" /> WhatsApp
                    </a>
                  )}
                  {profile.links?.linkedin && (
                    <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#b9d0e1] bg-white px-3 text-xs font-bold text-[#174d73] transition-colors hover:bg-[#e9f3f9] active:bg-[#d8eaf5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174d73]">
                      <BrandMark definition={faLinkedinIn} className="h-4 w-4 text-[#0a66c2]" /> LinkedIn
                    </a>
                  )}
                  {emailHref && (
                    <a href={emailHref} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#e8cada] bg-white px-3 text-xs font-bold text-[#8d164e] transition-colors hover:bg-[#fff0f6] active:bg-[#fbe2ed] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8d164e]">
                      <Mail aria-hidden="true" className="h-4 w-4" /> Email
                    </a>
                  )}
                  <button type="button" onClick={() => saveContact(profile)} className="col-span-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#c5005f] px-3 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#a60050] active:bg-[#8f0045] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27232a]">
                    <Download aria-hidden="true" className="h-4 w-4" /> Save Contact
                  </button>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#e9e3e7] pt-4">
                {profile.links?.github && <a className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#39353c] hover:text-[#a60050] focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5005f]" href={profile.links.github} target="_blank" rel="noopener noreferrer"><BrandMark definition={faGithub} className="h-4 w-4" /> GitHub</a>}
                {profile.links?.website && <a className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#39353c] hover:text-[#a60050] focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5005f]" href={profile.links.website} target="_blank" rel="noopener noreferrer"><Globe2 aria-hidden="true" className="h-4 w-4" /> Website</a>}
              </div>
            </div>
          </motion.section>

          {projects.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              aria-labelledby="projects-heading"
              className="min-w-0 rounded-[28px] border border-[#e6dfe4] bg-white p-5 shadow-[0_18px_55px_rgba(40,25,35,0.07)] sm:p-8"
            >
              <div className="mb-5">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#c5005f]">Portfolio</p>
                <h2 id="projects-heading" className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-[#252229]">Selected work</h2>
                <p className="mt-1 text-xs leading-relaxed text-[#625c64]">Software engineering projects, presented in detail.</p>
              </div>
              <div className="space-y-4">
                {projects.map((project) => {
                  const images = getProjectImages(project);
                  const visibleThumbnails = images.filter((imageUrl) => !projectImageStatus[`${project.id}:${imageUrl}`]);
                  const requestedImage = projectActiveImage[project.id];
                  const activeImage = requestedImage && visibleThumbnails.includes(requestedImage)
                    ? requestedImage
                    : visibleThumbnails[0];
                  const activeIndex = activeImage ? images.indexOf(activeImage) : -1;
                  const activePosition = activeImage ? visibleThumbnails.indexOf(activeImage) : -1;
                  const selectProjectImage = (offset: number) => {
                    const nextPosition = (activePosition + offset + visibleThumbnails.length) % visibleThumbnails.length;
                    const nextImage = visibleThumbnails[nextPosition];
                    if (nextImage) setProjectActiveImage((previous) => ({ ...previous, [project.id]: nextImage }));
                  };
                  return (
                    <article key={project.id} className="flex min-w-0 flex-col gap-5 rounded-2xl border border-[#e5dfe3] bg-[#fffefe] p-4 sm:p-5">
                      {images.length > 0 ? (
                        <section aria-label={`${project.title} project gallery`} className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#e8e2e7] bg-[#fcfafb] p-2 sm:p-3">
                          <div className="relative isolate aspect-video w-full overflow-hidden rounded-xl border border-[#ebe6eb] bg-[radial-gradient(ellipse_at_top,#ffffff_0%,#f1edf2_100%)]">
                            {activeImage ? (
                              <>
                                <button
                                  type="button"
                                  aria-label={`Expand ${project.title} screenshot ${activeIndex + 1}`}
                                  onClick={() => setShowProjectImageModal(project.id)}
                                  className="absolute inset-0 z-0 flex h-full w-full items-center justify-center p-2 sm:p-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5005f]"
                                >
                                  <motion.img
                                    key={activeImage}
                                    src={activeImage}
                                    alt={`${project.title} screenshot ${activeIndex + 1}`}
                                    initial={{ opacity: 0, scale: 0.99 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: 0.22, ease: "easeOut" }}
                                    onError={() => setProjectImageStatus((previous) => ({ ...previous, [`${project.id}:${activeImage}`]: true }))}
                                    className="h-full w-full object-contain drop-shadow-[0_12px_20px_rgba(31,26,35,0.12)]"
                                  />
                                </button>
                                <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-center justify-between sm:inset-x-4 sm:top-4">
                                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/90 px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-[0.16em] text-[#39343d] shadow-sm backdrop-blur">
                                    <ImageIcon aria-hidden="true" className="h-3.5 w-3.5 text-[#c5005f]" /> Project preview
                                  </span>
                                  <span className="rounded-full border border-white/80 bg-white/90 px-3 py-1.5 text-[10px] font-bold tabular-nums text-[#39343d] shadow-sm backdrop-blur">
                                    {activePosition + 1} <span className="text-[#918993]">/</span> {visibleThumbnails.length}
                                  </span>
                                </div>
                                {visibleThumbnails.length > 1 && (
                                  <>
                                    <button type="button" aria-label="Show previous project screenshot" onClick={() => selectProjectImage(-1)} className="absolute left-3 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/80 bg-white/90 text-[#29252d] shadow-lg backdrop-blur transition hover:scale-105 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5005f] sm:left-4 sm:h-11 sm:w-11">
                                      <ChevronLeft aria-hidden="true" className="h-5 w-5" />
                                    </button>
                                    <button type="button" aria-label="Show next project screenshot" onClick={() => selectProjectImage(1)} className="absolute right-3 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/80 bg-white/90 text-[#29252d] shadow-lg backdrop-blur transition hover:scale-105 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5005f] sm:right-4 sm:h-11 sm:w-11">
                                      <ChevronRight aria-hidden="true" className="h-5 w-5" />
                                    </button>
                                  </>
                                )}
                                <button type="button" aria-label="View screenshot full screen" onClick={() => setShowProjectImageModal(project.id)} className="absolute bottom-3 right-3 z-10 inline-flex min-h-9 items-center gap-2 rounded-full border border-white/80 bg-white/90 px-3 text-[10px] font-bold text-[#29252d] shadow-md backdrop-blur transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5005f] sm:bottom-4 sm:right-4">
                                  <Maximize2 aria-hidden="true" className="h-3.5 w-3.5" /> View full size
                                </button>
                              </>
                            ) : (
                              <div role="status" className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center text-sm text-[#625c64]">
                                <ImageIcon aria-hidden="true" className="h-7 w-7 text-[#a29aa2]" />
                                <span>Project screenshots are temporarily unavailable.</span>
                              </div>
                            )}
                          </div>
                          {visibleThumbnails.length > 1 && (
                            <div className="mt-3 flex w-full gap-2 overflow-x-auto pb-1" aria-label={`${project.title} screenshot thumbnails`}>
                              {images.map((imageUrl, imageIndex) => projectImageStatus[`${project.id}:${imageUrl}`] ? null : (
                                <button key={`${imageUrl}-${imageIndex}`} type="button" aria-label={`Show ${project.title} image ${imageIndex + 1}`} aria-pressed={activeImage === imageUrl} onClick={() => setProjectActiveImage((previous) => ({ ...previous, [project.id]: imageUrl }))} className={`group flex w-[92px] shrink-0 flex-col gap-1.5 rounded-xl border p-1.5 text-left transition sm:w-[112px] ${activeImage === imageUrl ? "border-[#c5005f] bg-[#fff2f8] shadow-[0_4px_14px_rgba(197,0,95,0.12)]" : "border-[#e5dfe3] bg-white hover:border-[#c9bdc7]"}`}>
                                  <span className="flex aspect-video w-full items-center justify-center overflow-hidden rounded-md bg-[#f1edf2]">
                                    <img src={imageUrl} alt="" onError={() => setProjectImageStatus((previous) => ({ ...previous, [`${project.id}:${imageUrl}`]: true }))} className="h-full w-full object-contain" />
                                  </span>
                                  <span className={`truncate px-0.5 text-[9px] font-bold uppercase tracking-wide ${activeImage === imageUrl ? "text-[#a60050]" : "text-[#625c64]"}`}>{imageIndex === 0 ? "Cover" : `Screen ${imageIndex + 1}`}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </section>
                      ) : null}
                      <div className="min-w-0">
                        <h3 className="break-words text-lg font-extrabold leading-snug text-[#252229]">{project.title}</h3>
                        <p className="mt-2 break-words text-sm leading-6 text-[#38343b]">{project.description}</p>
                        {(project.demoUrl || project.githubUrl) && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {project.demoUrl && <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#c5005f] px-4 text-xs font-bold text-white transition-colors hover:bg-[#a60050] active:bg-[#8f0045] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29262d]">{project.demoLabel || "View Project"} <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></a>}
                            {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#d6cdd3] bg-white px-3 text-xs font-bold text-[#29262d] transition-colors hover:border-[#a60050] hover:bg-[#fff1f6] active:bg-[#fbe2ed] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5005f]"><BrandMark definition={faGithub} className="h-4 w-4" /> GitHub</a>}
                          </div>
                        )}
                        {project.technologies.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-2" aria-label="Technologies">
                            {project.technologies.map((technology) => <span key={technology} className="rounded-lg bg-[#f2eef1] px-2.5 py-1.5 text-[11px] font-semibold text-[#38343b]">{technology}</span>)}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </motion.section>
          )}
        </div>

        <footer className="pt-6 text-center text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5d5860]">
          {fullName} <span className="px-1.5 text-[#c5005f]">·</span> {new Date().getFullYear()} <span className="px-1.5 text-[#c5005f]">·</span> Digital card
        </footer>
        <a href="/admin" className="mx-auto mt-3 block w-fit text-[10px] font-semibold uppercase tracking-wider text-[#5d5860] hover:text-[#a60050] focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5005f]">Admin Panel</a>
      </div>

      <AnimatePresence>
        {showImageModal && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            onClick={() => setShowImageModal(false)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.92, opacity: 0 }}
              className="relative h-[min(80vw,360px)] w-[min(80vw,360px)] overflow-hidden rounded-3xl border-4 border-[#c5005f] bg-white shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <button type="button" aria-label="Close profile photo" onClick={() => setShowImageModal(false)} className="absolute right-3 top-3 z-10 rounded-full bg-black/70 p-2 text-white hover:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"><X aria-hidden="true" className="h-5 w-5" /></button>
              <img src={avatarSrc} alt={fullName} className="h-full w-full object-cover" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showProjectImageModal && projectModal && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-[#17151a]/95 p-3 backdrop-blur-md sm:p-6"
            onClick={() => setShowProjectImageModal(null)}
          >
            <motion.section
              role="dialog"
              aria-modal="true"
              aria-label={`${projectModal.title} screenshot gallery`}
              initial={{ opacity: 0, scale: 0.97, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97, y: 10 }}
              className="flex max-h-[94dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#211f25] shadow-2xl sm:rounded-3xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 px-4 py-3 text-white sm:px-6 sm:py-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold sm:text-base">{projectModal.title}</p>
                  <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/55">Project screenshots{projectModalIndex >= 0 ? ` · ${projectModalIndex + 1} of ${projectModalImages.length}` : ""}</p>
                </div>
                <button type="button" aria-label="Close screenshot gallery" onClick={() => setShowProjectImageModal(null)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/15 bg-white/5 text-white transition hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                  <X aria-hidden="true" className="h-5 w-5" />
                </button>
              </div>
              <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_center,#37333c_0%,#211f25_75%)] p-3 sm:p-6">
                {projectModalImage ? (
                  <img
                    src={projectModalImage}
                    alt={`${projectModal.title} screenshot ${projectModalIndex + 1}`}
                    onError={() => setProjectImageStatus((previous) => ({ ...previous, [`${projectModal.id}:${projectModalImage}`]: true }))}
                    className="max-h-[68dvh] max-w-full rounded-lg object-contain shadow-2xl sm:rounded-xl"
                  />
                ) : (
                  <p role="status" className="text-center text-sm text-white/70">Project screenshots are temporarily unavailable.</p>
                )}
                {projectModalImages.length > 1 && (
                  <>
                    <button type="button" aria-label="Previous screenshot" onClick={() => {
                      const nextIndex = (projectModalIndex - 1 + projectModalImages.length) % projectModalImages.length;
                      setProjectActiveImage((previous) => ({ ...previous, [projectModal.id]: projectModalImages[nextIndex] }));
                    }} className="absolute left-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-black/45 text-white shadow-lg transition hover:bg-black/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:left-5 sm:h-12 sm:w-12">
                      <ChevronLeft aria-hidden="true" className="h-6 w-6" />
                    </button>
                    <button type="button" aria-label="Next screenshot" onClick={() => {
                      const nextIndex = (projectModalIndex + 1) % projectModalImages.length;
                      setProjectActiveImage((previous) => ({ ...previous, [projectModal.id]: projectModalImages[nextIndex] }));
                    }} className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-black/45 text-white shadow-lg transition hover:bg-black/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-5 sm:h-12 sm:w-12">
                      <ChevronRight aria-hidden="true" className="h-6 w-6" />
                    </button>
                  </>
                )}
              </div>
              {projectModalImages.length > 1 && (
                <div className="flex shrink-0 gap-2 overflow-x-auto border-t border-white/10 px-4 py-3 sm:px-6">
                  {projectModalImages.map((imageUrl, imageIndex) => (
                    <button key={`${imageUrl}-${imageIndex}`} type="button" aria-label={`Open screenshot ${imageIndex + 1}`} aria-pressed={projectModalImage === imageUrl} onClick={() => setProjectActiveImage((previous) => ({ ...previous, [projectModal.id]: imageUrl }))} className={`h-12 w-20 shrink-0 overflow-hidden rounded-lg border-2 bg-white/5 p-0.5 transition sm:h-14 sm:w-24 ${projectModalImage === imageUrl ? "border-[#ff4c9d]" : "border-white/15 hover:border-white/40"}`}>
                    <img src={imageUrl} alt="" className="h-full w-full rounded-md object-contain" />
                  </button>
                  ))}
                </div>
              )}
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
