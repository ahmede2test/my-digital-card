"use client";
/* eslint-disable @next/next/no-img-element -- profile and project images can use arbitrary user-managed URLs. */

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  BadgeCheck,
  Download,
  Globe2,
  Image as ImageIcon,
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
              <h2 id="projects-heading" className="mb-5 text-2xl font-extrabold tracking-[-0.03em] text-[#252229]">Projects</h2>
              <div className="space-y-4">
                {projects.map((project) => {
                  const images = getProjectImages(project);
                  const visibleThumbnails = images.filter((imageUrl) => !projectImageStatus[`${project.id}:${imageUrl}`]);
                  const requestedImage = projectActiveImage[project.id];
                  const activeImage = requestedImage && visibleThumbnails.includes(requestedImage)
                    ? requestedImage
                    : visibleThumbnails[0];
                  const activeIndex = activeImage ? images.indexOf(activeImage) : 0;
                  return (
                    <article key={project.id} className="flex min-w-0 flex-col gap-5 rounded-2xl border border-[#e5dfe3] bg-[#fffefe] p-4 sm:p-5">
                      {images.length > 0 ? (
                        <div className="flex w-full min-w-0 flex-col items-center justify-start gap-3 rounded-2xl border border-[#ece7eb] bg-[#fcfafb] p-2 sm:p-3">
                          {activeImage ? (
                            <img
                              src={activeImage}
                              alt={`${project.title} screenshot ${activeIndex + 1}`}
                              onError={() => setProjectImageStatus((previous) => ({ ...previous, [`${project.id}:${activeImage}`]: true }))}
                              className="mx-auto block h-auto max-h-[70vh] w-auto max-w-full rounded-xl object-contain"
                            />
                          ) : (
                            <div role="status" className="flex min-h-36 w-full flex-col items-center justify-center gap-2 rounded-xl text-center text-sm text-[#625c64]">
                              <ImageIcon aria-hidden="true" className="h-7 w-7 text-[#a29aa2]" />
                              <span>Images are temporarily unavailable.</span>
                            </div>
                          )}
                          {images.length > 1 && visibleThumbnails.length > 0 && (
                            <div className="flex max-w-full flex-wrap justify-center gap-2" aria-label={`${project.title} screenshot thumbnails`}>
                              {images.map((imageUrl, imageIndex) => projectImageStatus[`${project.id}:${imageUrl}`] ? null : (
                                <button key={`${imageUrl}-${imageIndex}`} type="button" aria-label={`Show ${project.title} image ${imageIndex + 1}`} aria-pressed={activeImage === imageUrl} onClick={() => setProjectActiveImage((previous) => ({ ...previous, [project.id]: imageUrl }))} className={`h-14 w-14 overflow-hidden rounded-lg border-2 bg-white p-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5005f] ${activeIndex === imageIndex ? "border-[#c5005f]" : "border-[#e5dfe3]"}`}>
                                  <img src={imageUrl} alt="" onError={() => setProjectImageStatus((previous) => ({ ...previous, [`${project.id}:${imageUrl}`]: true }))} className="h-full w-full object-contain" />
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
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
    </main>
  );
}
