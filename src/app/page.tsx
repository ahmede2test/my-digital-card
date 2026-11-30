"use client";
/* eslint-disable @next/next/no-img-element -- avatar and project previews come from user-managed URLs. */

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Download,
  ExternalLink,
  Mail,
  MessageCircle,
  Phone,
  X,
} from "lucide-react";
import { getFeaturedProject, UPDATED_BIO, type Profile } from "@/lib/profile";
import { buildVCard } from "@/lib/vcard";

function GithubMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
    </svg>
  );
}

function LinkedinMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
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
  const [projectImageFailed, setProjectImageFailed] = useState(false);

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
      <main className="flex min-h-screen items-center justify-center bg-[#f6f5f5]">
        <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-[#d50068] border-t-transparent" aria-label="Loading profile" />
      </main>
    );
  }

  if (!profile) {
    return <main className="flex min-h-screen items-center justify-center bg-[#f6f5f5] text-neutral-700">No profile found.</main>;
  }

  const featuredProject = getFeaturedProject(profile);
  const fullName = [profile.name, profile.nameHighlight].filter(Boolean).join(" ");
  const avatarSrc = profile.avatarUrl || "/uploads/avatar-1782471975841.png";
  const jobDetails = (profile.subtitle || "").split("·").map((part) => part.trim()).filter(Boolean);
  const roleLine = jobDetails.length > 1 ? jobDetails.slice(0, 2).join(" · ") : profile.subtitle;
  const phoneHref = cleanContactValue(profile.links?.phone, "tel");
  const emailHref = cleanContactValue(profile.links?.email, "mailto");

  return (
    <main className="min-h-screen bg-[#f6f5f5] px-4 py-6 text-[#222126] sm:px-6 sm:py-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-6 flex items-center justify-between gap-3 sm:mb-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5c5961]">Digital business card</p>
            <p className="mt-1 text-xs text-[#77737b]">Connect with {fullName}</p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#e8e3e6] bg-white px-3 py-2 text-xs font-semibold text-[#49454c] shadow-sm">
            <span className={`h-2 w-2 rounded-full ${profile.available ? "bg-emerald-500" : "bg-neutral-400"}`} />
            {profile.available ? "Available now" : "Not available"}
          </div>
        </header>

        <div className="grid items-stretch gap-5 lg:grid-cols-[0.94fr_1.06fr] lg:gap-6">
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            aria-label="Profile"
            className="overflow-hidden rounded-[28px] border border-[#e7e2e5] bg-white shadow-[0_18px_55px_rgba(40,25,35,0.07)]"
          >
            <div className="h-1.5 bg-[#d50068]" />
            <div className="p-6 sm:p-8">
              <div className="flex items-start gap-5">
                <button
                  type="button"
                  aria-label={`View ${fullName}'s profile photo`}
                  onClick={() => setShowImageModal(true)}
                  className="group relative h-[92px] w-[92px] shrink-0 rounded-full bg-[#d50068] p-[3px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d50068]"
                >
                  <span className="block h-full w-full overflow-hidden rounded-full border-2 border-white bg-[#f3f0f2]">
                    <img src={avatarSrc} alt={fullName} className="h-full w-full object-cover" />
                  </span>
                  <span className="absolute bottom-1 left-1 h-4 w-4 rounded-full border-[3px] border-white bg-emerald-500" />
                </button>
                <div className="min-w-0 pt-1">
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.19em] text-[#d50068]">Professional profile</p>
                  <h1 className="text-[22px] font-extrabold leading-tight tracking-[-0.035em] text-[#242126] sm:text-[27px]">
                    {profile.name} <span className="text-[#c40060]">{profile.nameHighlight}</span>
                  </h1>
                  <p className="mt-2 text-sm font-bold leading-snug text-[#38343b]">Software Engineer · Flutter Developer</p>
                  {roleLine && <p className="mt-1.5 text-xs leading-relaxed text-[#625e66]">{roleLine}</p>}
                  {profile.badge && (
                    <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#29262b] px-3 py-1 text-[10px] font-bold tracking-[0.1em] text-white">
                      <BriefcaseBusiness className="h-3 w-3 text-[#ff4a9f]" />
                      {profile.badge}
                    </span>
                  )}
                </div>
              </div>

              <div className="my-6 h-px bg-[#eee9ec]" />
              <p className="text-[14px] leading-7 text-[#49454c]">{profile.bio || UPDATED_BIO}</p>

              {profile.skills?.length > 0 && (
                <div className="mt-6">
                  <h2 className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#77727a]">Expertise</h2>
                  <div className="flex flex-wrap gap-2">
                    {profile.skills.map((skill) => (
                      <span key={skill} className="rounded-lg border border-[#e9e4e7] bg-[#fbfafb] px-3 py-1.5 text-xs font-medium text-[#464149]">{skill}</span>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-7">
                <h2 className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#77727a]">Get in touch</h2>
                <div className="grid grid-cols-2 gap-2.5">
                  {phoneHref && (
                    <a href={phoneHref} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#29262b] px-3 text-xs font-bold text-white transition hover:bg-[#111013] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d50068]">
                      <Phone className="h-4 w-4" /> Call
                    </a>
                  )}
                  {profile.links?.whatsapp && (
                    <a href={profile.links.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#d9e9df] bg-[#f5fbf7] px-3 text-xs font-bold text-[#176d3d] transition hover:bg-[#eaf6ee]">
                      <MessageCircle className="h-4 w-4" /> WhatsApp
                    </a>
                  )}
                  {profile.links?.linkedin && (
                    <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#dbe7f1] bg-[#f4f9fd] px-3 text-xs font-bold text-[#145b89] transition hover:bg-[#eaf4fb]">
                      <LinkedinMark /> LinkedIn
                    </a>
                  )}
                  {emailHref && (
                    <a href={emailHref} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#eadde5] bg-[#fff8fc] px-3 text-xs font-bold text-[#a30050] transition hover:bg-[#fff0f7]">
                      <Mail className="h-4 w-4" /> Email
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => saveContact(profile)}
                    className="col-span-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#d50068] bg-white px-3 text-xs font-bold text-[#bd005c] transition hover:bg-[#fff3f8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d50068]"
                  >
                    <Download className="h-4 w-4" /> Save Contact
                  </button>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#eee9ec] pt-4">
                {profile.links?.github && <a className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#55515a] hover:text-[#c40060]" href={profile.links.github} target="_blank" rel="noopener noreferrer"><GithubMark /> GitHub</a>}
                {profile.links?.website && <a className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#55515a] hover:text-[#c40060]" href={profile.links.website} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4" /> Website</a>}
              </div>
            </div>
          </motion.section>

          {featuredProject && (
            <motion.section
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              aria-labelledby="featured-project-heading"
              className="flex flex-col overflow-hidden rounded-[28px] border border-[#e7e2e5] bg-white shadow-[0_18px_55px_rgba(40,25,35,0.07)]"
            >
              <div className="flex items-center justify-between px-6 pt-6 sm:px-8 sm:pt-8">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.19em] text-[#c40060]">Selected work</p>
                  <h2 id="featured-project-heading" className="mt-1 text-xl font-extrabold tracking-[-0.03em] text-[#242126] sm:text-2xl">Featured Project</h2>
                </div>
                <span className="rounded-full bg-[#fff0f6] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.11em] text-[#b90059]">Flutter app</span>
              </div>

              <div className="mx-6 mt-5 overflow-hidden rounded-2xl border border-[#e9e4e7] bg-[#f7f5f6] sm:mx-8">
                {featuredProject.screenshotUrl && !projectImageFailed ? (
                  <img
                    src={featuredProject.screenshotUrl}
                    alt={`${featuredProject.title} app screenshots`}
                    className="aspect-[16/9] w-full object-cover"
                    onError={() => setProjectImageFailed(true)}
                  />
                ) : (
                  <div className="flex aspect-[16/9] flex-col items-center justify-center gap-2 bg-[radial-gradient(ellipse_at_top,#fff0f6,#f4f1f3_65%)] px-6 text-center">
                    <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#c40060]">Mobile app · Flutter</span>
                    <span className="text-3xl font-extrabold tracking-tight text-[#29262b]">{featuredProject.title}</span>
                    <span className="text-xs text-[#706b73]">Project preview</span>
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col px-6 pb-6 pt-5 sm:px-8 sm:pb-8">
                <h3 className="text-xl font-extrabold text-[#29262b]">{featuredProject.title}</h3>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-[#55515a]">{featuredProject.description}</p>

                {featuredProject.technologies.length > 0 && (
                  <div className="mt-5">
                    <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.17em] text-[#77727a]">Technologies</p>
                    <div className="flex flex-wrap gap-2">
                      {featuredProject.technologies.map((technology) => (
                        <span key={technology} className="rounded-lg bg-[#f4f1f3] px-3 py-1.5 text-xs font-semibold text-[#49454c]">{technology}</span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-auto flex flex-wrap gap-3 pt-6">
                  {featuredProject.projectUrl && (
                    <a href={featuredProject.projectUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#d50068] px-5 text-sm font-bold text-white shadow-sm transition hover:bg-[#b90059] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29262b]">
                      View Project <ArrowUpRight className="h-4 w-4" />
                    </a>
                  )}
                  {featuredProject.githubUrl && featuredProject.githubUrl !== featuredProject.projectUrl && (
                    <a href={featuredProject.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#e5dfe3] bg-white px-4 text-sm font-bold text-[#39353c] transition hover:border-[#d50068] hover:text-[#b90059]">
<GithubMark /> GitHub
                    </a>
                  )}
                </div>
              </div>
            </motion.section>
          )}
        </div>

        <footer className="pt-6 text-center text-[10px] font-semibold uppercase tracking-[0.16em] text-[#77727a]">
          {fullName} <span className="px-1.5 text-[#d50068]">·</span> {new Date().getFullYear()} <span className="px-1.5 text-[#d50068]">·</span> Digital card
        </footer>
        <a href="/admin" className="mx-auto mt-3 block w-fit text-[10px] font-medium uppercase tracking-wider text-[#77727a] hover:text-[#bd005c]">Admin Panel</a>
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
              className="relative h-[min(80vw,360px)] w-[min(80vw,360px)] overflow-hidden rounded-3xl border-4 border-[#d50068] bg-white shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <button type="button" aria-label="Close profile photo" onClick={() => setShowImageModal(false)} className="absolute right-3 top-3 z-10 rounded-full bg-black/55 p-2 text-white hover:bg-black/75"><X className="h-5 w-5" /></button>
              <img src={avatarSrc} alt={fullName} className="h-full w-full object-cover" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
