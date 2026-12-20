"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  BadgeCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Globe2,
  Image as ImageIcon,
  Maximize2,
  Mail,
  Phone,
  QrCode,
  X,
} from "lucide-react";
import { faGithub, faLinkedinIn, faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import {
  getProjectImages,
  getProjects,
  UPDATED_BIO,
  UPDATED_BIO_ARABIC,
  UPDATED_HEADLINE,
  UPDATED_HEADLINE_ARABIC,
  type Profile,
  type Project,
} from "@/lib/profile";
import { buildVCard } from "@/lib/vcard";
import { QRCodeCanvas } from "qrcode.react";
import { ProgressiveImage } from "@/components/progressive-image";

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

type CardLanguage = "en" | "ar";

const CARD_TEXT: Record<CardLanguage, Record<string, string>> = {
  en: {
    loading: "Loading profile…",
    noProfile: "No profile found.",
    digitalCard: "Digital business card",
    connectWith: "Connect with",
    available: "Available now",
    unavailable: "Not available",
    profile: "Profile",
    viewProfile: "View profile image",
    expertise: "Expertise",
    contact: "Get in touch",
    call: "Call",
    email: "Email",
    saveContact: "Save Contact",
    shareCard: "Share my card",
    portfolio: "Portfolio",
    selectedWork: "Selected work",
    projectsSubtitle: "Software projects, presented with details and visuals.",
    featuredProject: "Featured project",
    projectImagesUnavailable: "Project images are temporarily unavailable.",
    expandImage: "View project image full screen",
    expand: "Expand",
    closeProfileImage: "Close profile image",
    closeImageGallery: "Close project image gallery",
    of: "of",
    website: "Website",
    technologies: "Technologies",
    previousImage: "Previous project image",
    nextImage: "Next project image",
    openImage: "Open project image",
    footerCard: "Digital card",
    adminPanel: "Admin Panel",
    shareDialog: "Share digital business card",
    scanConnect: "Scan to connect",
    qrInstructions: "Point your camera at the code to open my digital card.",
    closeQr: "Close QR code",
    copyLink: "Copy link",
    linkCopied: "Link copied",
    downloadQr: "Download QR",
    mediaScreenshots: "Project screenshots",
    mediaPhotography: "Project photography",
    mediaIllustration: "Illustrative cover artwork",
    demoVideo: "Demo video",
    liveSite: "Live site",
    viewProject: "View Project",
    visitWebsite: "Visit Website",
    watchDemo: "Watch Demo",
  },
  ar: {
    loading: "جارٍ تحميل الملف الشخصي…",
    noProfile: "لم يتم العثور على الملف الشخصي.",
    digitalCard: "بطاقة أعمال رقمية",
    connectWith: "تواصل مع",
    available: "متاح الآن",
    unavailable: "غير متاح حاليًا",
    profile: "الملف الشخصي",
    viewProfile: "عرض صورة الملف الشخصي",
    expertise: "مجالات الخبرة",
    contact: "للتواصل",
    call: "اتصال",
    email: "البريد الإلكتروني",
    saveContact: "حفظ جهة الاتصال",
    shareCard: "مشاركة البطاقة",
    portfolio: "معرض الأعمال",
    selectedWork: "مشاريع مختارة",
    projectsSubtitle: "مشاريع برمجية معروضة مع نبذة وصور مناسبة لكل مشروع.",
    featuredProject: "مشروع مميز",
    projectImagesUnavailable: "تعذّر تحميل صور المشروع مؤقتًا.",
    expandImage: "عرض صورة المشروع بحجم كامل",
    expand: "تكبير",
    closeProfileImage: "إغلاق صورة الملف الشخصي",
    closeImageGallery: "إغلاق معرض صور المشروع",
    of: "من",
    website: "الموقع الإلكتروني",
    technologies: "التقنيات",
    previousImage: "صورة المشروع السابقة",
    nextImage: "صورة المشروع التالية",
    openImage: "فتح صورة المشروع",
    footerCard: "بطاقة رقمية",
    adminPanel: "لوحة الإدارة",
    shareDialog: "مشاركة بطاقة الأعمال الرقمية",
    scanConnect: "امسح الرمز لفتح البطاقة",
    qrInstructions: "وجّه كاميرا هاتفك إلى الرمز لفتح بطاقتي الرقمية.",
    closeQr: "إغلاق رمز QR",
    copyLink: "نسخ الرابط",
    linkCopied: "تم نسخ الرابط",
    downloadQr: "تنزيل QR",
    mediaScreenshots: "لقطات من التطبيق",
    mediaPhotography: "صور المشروع",
    mediaIllustration: "غلاف فني توضيحي",
    demoVideo: "عرض توضيحي",
    liveSite: "موقع مباشر",
    viewProject: "عرض المشروع",
    visitWebsite: "زيارة الموقع",
    watchDemo: "مشاهدة العرض",
  },
};

const PROJECT_TEXT_AR: Record<string, { title: string; description: string }> = {
  "academyos-ai": {
    title: "AcademyOS AI",
    description: "منصة للأكاديميات تجمع إدارة الدورات والمدرسين والجداول والتقييمات وتقدم الطلاب في مساحة واحدة، مع المراسلات ومساعد ذكي.",
  },
  "itqan-academy-app": {
    title: "تطبيق ITQAN Academy",
    description: "تطبيق أكاديمية مبني بـFlutter، يتيح استعراض الدورات ومشاهدة الدروس وتصفح الخدمات والملفات الشخصية ولوحة المتصدرين، مع Supabase.",
  },
  "bahr-al-baqar-showcase": {
    title: "واجهة محطة بحر البقر التفاعلية",
    description: "واجهة ويب تفاعلية لمحطة معالجة مياه بحر البقر، تعرض مراحل المعالجة والبنية التحتية والأثر الوطني للمشروع.",
  },
  "bookly-app": {
    title: "تطبيق Bookly",
    description: "تطبيق Flutter لاكتشاف الكتب وقراءتها، يتيح البحث والاطلاع على تفاصيل الكتب والقراءة داخل التطبيق عبر REST API.",
  },
  "nebula-chat": {
    title: "Nebula Chat",
    description: "تطبيق مراسلة بـFlutter يدعم المكالمات الصوتية والمرئية الفورية عبر WebRTC، مع Firebase لإشارات الاتصال.",
  },
};

function projectMediaLabel(project: Project, language: CardLanguage) {
  if (language === "ar") {
    if (project.imagePresentation === "illustration") return CARD_TEXT.ar.mediaIllustration;
    if (project.imagePresentation === "photography") return CARD_TEXT.ar.mediaPhotography;
    return CARD_TEXT.ar.mediaScreenshots;
  }
  if (project.imagePresentation === "illustration") return CARD_TEXT.en.mediaIllustration;
  if (project.imagePresentation === "photography") return CARD_TEXT.en.mediaPhotography;
  return CARD_TEXT.en.mediaScreenshots;
}

function projectMediaAlt(project: Project, index: number, language: CardLanguage) {
  const localizedTitle = language === "ar" ? PROJECT_TEXT_AR[project.id]?.title || project.title : project.title;
  if (project.imagePresentation === "illustration") {
    return language === "ar" ? `غلاف فني توضيحي لمشروع ${localizedTitle}` : `Illustrative cover artwork for ${localizedTitle}`;
  }
  if (project.imagePresentation === "photography") {
    return language === "ar" ? `صورة ${index + 1} لمشروع ${localizedTitle}` : `${localizedTitle} project photo ${index + 1}`;
  }
  return language === "ar" ? `لقطة شاشة ${index + 1} من ${localizedTitle}` : `${localizedTitle} screenshot ${index + 1}`;
}

function projectText(project: Project, language: CardLanguage) {
  const arabic = language === "ar" ? PROJECT_TEXT_AR[project.id] : undefined;
  return { title: arabic?.title || project.title, description: arabic?.description || project.description };
}

function projectActionLabel(label: string | undefined, language: CardLanguage) {
  if (language !== "ar") return label || CARD_TEXT.en.viewProject;
  if (label?.toLowerCase().includes("demo")) return CARD_TEXT.ar.watchDemo;
  if (label?.toLowerCase().includes("website")) return CARD_TEXT.ar.visitWebsite;
  return CARD_TEXT.ar.viewProject;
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
  const [language, setLanguage] = useState<CardLanguage>("ar");
  const text = CARD_TEXT[language];
  const isArabic = language === "ar";
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [showImageModal, setShowImageModal] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [qrCopied, setQrCopied] = useState(false);
  const [cardQrUrl, setCardQrUrl] = useState("");
  const [showProjectImageModal, setShowProjectImageModal] = useState<string | null>(null);
  const [projectImageStatus, setProjectImageStatus] = useState<Record<string, boolean>>({});
  const [projectActiveImage, setProjectActiveImage] = useState<Record<string, string>>({});
  const galleryTouchStartX = useRef<number | null>(null);

  function openShareQr() {
    setCardQrUrl(window.location.origin);
    setQrCopied(false);
    setShowQrModal(true);
  }

  function downloadShareQr() {
    const canvas = document.getElementById("profile-card-qr") as HTMLCanvasElement | null;
    if (!canvas) return;
    const downloadLink = document.createElement("a");
    downloadLink.href = canvas.toDataURL("image/png");
    downloadLink.download = "ahmed-osman-profile-qr.png";
    downloadLink.click();
  }

  async function copyShareLink() {
    try {
      await navigator.clipboard.writeText(cardQrUrl);
      setQrCopied(true);
    } catch {
      setQrCopied(false);
    }
  }

  function chooseLanguage(nextLanguage: CardLanguage) {
    setLanguage(nextLanguage);
  }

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
    if (!showImageModal) return;
    function closeImageWithEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setShowImageModal(false);
    }
    window.addEventListener("keydown", closeImageWithEscape);
    return () => window.removeEventListener("keydown", closeImageWithEscape);
  }, [showImageModal]);

  useEffect(() => {
    if (!showQrModal) return;
    function closeQrWithEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setShowQrModal(false);
    }
    window.addEventListener("keydown", closeQrWithEscape);
    return () => window.removeEventListener("keydown", closeQrWithEscape);
  }, [showQrModal]);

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
      <main lang={language} dir={isArabic ? "rtl" : "ltr"} aria-label={text.loading} className="min-h-screen bg-[#f8f6f7] px-4 py-6 text-[#252229] sm:px-6 sm:py-10">
        <div className="mx-auto w-full max-w-6xl animate-pulse">
          <div className="mb-6 flex items-center justify-between sm:mb-8">
            <div className="space-y-2"><div className="h-3 w-28 rounded-full bg-[#e6dfe4]" /><div className="h-3 w-40 rounded-full bg-[#ebe6ea]" /></div>
            <div className="h-9 w-24 rounded-full bg-white shadow-sm" />
          </div>
          <div className="grid items-start gap-5 lg:grid-cols-[0.94fr_1.06fr] lg:gap-6">
            <section className="overflow-hidden rounded-[28px] border border-[#e6dfe4] bg-white shadow-[0_18px_55px_rgba(40,25,35,0.05)]">
              <div className="h-24 bg-gradient-to-r from-[#dce5ec] via-[#e8e2e7] to-[#e8dfe7] sm:h-28" />
              <div className="space-y-6 p-5 sm:p-8">
                <div className="flex items-center gap-4"><div className="h-[76px] w-[76px] shrink-0 rounded-full bg-[#eee9ed] sm:h-[88px] sm:w-[88px]" /><div className="min-w-0 flex-1 space-y-3"><div className="h-6 max-w-64 rounded-full bg-[#e8e2e7]" /><div className="h-4 max-w-72 rounded-full bg-[#eee9ed]" /></div></div>
                <div className="h-px bg-[#eee9ed]" />
                <div className="space-y-2"><div className="h-3 w-full rounded-full bg-[#eee9ed]" /><div className="h-3 w-11/12 rounded-full bg-[#eee9ed]" /><div className="h-3 w-3/4 rounded-full bg-[#eee9ed]" /></div>
                <div className="grid grid-cols-2 gap-2.5"><div className="h-11 rounded-xl bg-[#eee9ed]" /><div className="h-11 rounded-xl bg-[#eee9ed]" /><div className="col-span-2 h-11 rounded-xl bg-[#f1e7ec]" /><div className="col-span-2 h-11 rounded-xl bg-[#eee9ed]" /></div>
              </div>
            </section>
            <section className="rounded-[28px] border border-[#e6dfe4] bg-white p-5 shadow-[0_18px_55px_rgba(40,25,35,0.05)] sm:p-8">
              <div className="mb-5 space-y-2"><div className="h-3 w-24 rounded-full bg-[#f1e0e8]" /><div className="h-7 w-48 rounded-full bg-[#e8e2e7]" /><div className="h-3 w-64 max-w-full rounded-full bg-[#eee9ed]" /></div>
              <div className="space-y-4">{[0, 1].map((item) => <div key={item} className="overflow-hidden rounded-2xl border border-[#e5dfe3]"><div className="h-12 border-b border-[#eee9ed] bg-[#faf9fa]" /><div className="h-44 bg-gradient-to-br from-[#f0edf0] via-[#e9e5e9] to-[#f4f1f4] sm:h-56" /><div className="space-y-3 p-4"><div className="h-4 w-40 rounded-full bg-[#e8e2e7]" /><div className="h-3 w-full rounded-full bg-[#eee9ed]" /><div className="h-3 w-4/5 rounded-full bg-[#eee9ed]" /></div></div>)}</div>
            </section>
          </div>
          <span className="sr-only">{text.loading}</span>
        </div>
      </main>
    );
  }

  if (!profile) {
    return <main lang={language} dir={isArabic ? "rtl" : "ltr"} className="flex min-h-screen items-center justify-center bg-[#f8f6f7] text-[#37333a]">{text.noProfile}</main>;
  }

  const projects: Project[] = getProjects(profile).filter((project) => project.isVisible !== false);
  const fullName = [profile.name, profile.nameHighlight].filter(Boolean).join(" ");
  const defaultAvatar = "/uploads/avatar-1782471975841.png";
  const avatarSrc = profile.avatarUrl && profile.avatarUrl !== defaultAvatar
    ? profile.avatarUrl
    : "/uploads/profile-avatar-art.webp";
  const headline = isArabic ? UPDATED_HEADLINE_ARABIC : UPDATED_HEADLINE;
  const bio = isArabic ? UPDATED_BIO_ARABIC : profile.bio || UPDATED_BIO;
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
  const projectModalText = projectModal ? projectText(projectModal, language) : null;
  const projectModalCounter = projectModalIndex < 0 ? "" : ` · ${projectModalIndex + 1} ${text.of} ${projectModalImages.length}`;

  return (
    <main lang={language} dir={isArabic ? "rtl" : "ltr"} className="min-h-screen bg-[#f8f6f7] px-4 py-6 text-[#252229] sm:px-6 sm:py-10">
      <div className="mx-auto w-full max-w-6xl">
        <header className="mb-6 flex items-center justify-between gap-3 sm:mb-8">
          <div className="min-w-0">
            <p className={`text-[11px] font-bold text-[#514c54] ${isArabic ? "tracking-normal" : "uppercase tracking-[0.2em]"}`}>{text.digitalCard}</p>
            <p className="mt-1 truncate text-xs text-[#5d5860]">{text.connectWith} <bdi>{fullName}</bdi></p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <div role="group" aria-label={isArabic ? "اختيار اللغة" : "Choose language"} className="inline-flex rounded-full border border-[#e6dfe4] bg-white p-1 shadow-sm">
              <button type="button" aria-pressed={isArabic} onClick={() => chooseLanguage("ar")} className={`min-h-8 rounded-full px-2.5 text-[11px] font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5005f] ${isArabic ? "bg-[#29252d] text-white" : "text-[#625c64] hover:bg-[#f5f1f4]"}`}>عربي</button>
              <button type="button" aria-pressed={!isArabic} onClick={() => chooseLanguage("en")} className={`min-h-8 rounded-full px-2.5 text-[11px] font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5005f] ${!isArabic ? "bg-[#29252d] text-white" : "text-[#625c64] hover:bg-[#f5f1f4]"}`}>EN</button>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#e6dfe4] bg-white px-3 py-2 text-[10px] font-semibold text-[#39353c] shadow-sm sm:text-xs">
              <span className={`h-2 w-2 rounded-full ${profile.available ? "bg-emerald-600" : "bg-neutral-500"}`} />
              {profile.available ? text.available : text.unavailable}
            </div>
          </div>
        </header>

        <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[0.94fr_1.06fr] lg:gap-6">
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            aria-label={text.profile}
            className="min-w-0 overflow-hidden rounded-[28px] border border-[#e6dfe4] bg-white shadow-[0_18px_55px_rgba(40,25,35,0.07)]"
          >
            <div aria-hidden="true" className="relative h-24 overflow-hidden bg-[#0d1530] sm:h-28">
              <ProgressiveImage src="/uploads/profile-professional-cover.webp" alt="" priority frameClassName="absolute inset-0 h-full w-full" imageClassName="h-full w-full object-cover object-center" sizes="(max-width: 1024px) 100vw, 500px" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0b1328]/30 via-transparent to-[#c5005f]/20" />
            </div>
            <div className="p-5 sm:p-8">
              <div className="flex min-w-0 items-start gap-4 sm:gap-5">
                <button
                  type="button"
                  aria-label={text.viewProfile}
                  onClick={() => setShowImageModal(true)}
                  className="group relative h-[76px] w-[76px] shrink-0 rounded-full bg-[#c5005f] p-[3px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c5005f] sm:h-[88px] sm:w-[88px]"
                >
                  <span className="block h-full w-full overflow-hidden rounded-full border-2 border-white bg-[#f3f0f2]">
                    <ProgressiveImage key={avatarSrc} src={avatarSrc} alt={fullName} priority frameClassName="h-full w-full rounded-full" imageClassName="h-full w-full rounded-full object-cover" sizes="88px" onError={(event) => { event.currentTarget.src = "/uploads/profile-avatar-art.webp"; }} />
                  </span>
                  <span role="img" aria-label={isArabic ? "شارة توثيق الملف الشخصي" : "Profile verification badge"} className="absolute bottom-0 right-0 grid h-7 w-7 place-items-center rounded-full border-[3px] border-white bg-[#1684f8] text-white shadow-sm">
                    <BadgeCheck aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={2.7} />
                  </span>
                </button>
                <div className="min-w-0 pt-1">
                  <h1 dir="auto" className="break-words text-[22px] font-extrabold leading-tight tracking-[-0.035em] text-[#252229] sm:text-[27px]">
                    {profile.name} <span className="text-[#c0005b]">{profile.nameHighlight}</span>
                  </h1>
                  <p className="mt-2 break-words text-sm font-bold leading-relaxed text-[#302c33]">{headline}</p>
                </div>
              </div>

              <div className="my-6 h-px bg-[#e9e3e7]" />
              <p dir="auto" className="text-[14px] leading-7 text-[#38343b]">{bio}</p>

              {profile.skills?.length > 0 && (
                <div className="mt-6">
                  <h2 className={`mb-3 text-[10px] font-bold text-[#59545c] ${isArabic ? "tracking-normal" : "uppercase tracking-[0.18em]"}`}>{text.expertise}</h2>
                  <div className="flex flex-wrap gap-2">
                    {profile.skills.map((skill) => (
                      <span key={skill} className="rounded-lg border border-[#e4dde2] bg-[#fcfafb] px-3 py-1.5 text-xs font-medium text-[#37333a]">{skill}</span>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-7">
                <h2 className={`mb-3 text-[10px] font-bold text-[#59545c] ${isArabic ? "tracking-normal" : "uppercase tracking-[0.18em]"}`}>{text.contact}</h2>
                <div className="grid grid-cols-2 gap-2.5">
                  {phoneHref && (
                    <a href={phoneHref} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#29262d] px-3 text-xs font-bold text-white transition-colors hover:bg-[#151319] active:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5005f]">
                      <Phone aria-hidden="true" className="h-4 w-4" /> {text.call}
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
                      <Mail aria-hidden="true" className="h-4 w-4" /> {text.email}
                    </a>
                  )}
                  <button type="button" onClick={() => saveContact(profile)} className="col-span-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#c5005f] px-3 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#a60050] active:bg-[#8f0045] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27232a]">
                    <Download aria-hidden="true" className="h-4 w-4" /> {text.saveContact}
                  </button>
                  <button type="button" onClick={openShareQr} className="col-span-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#d9cfd8] bg-white px-3 text-xs font-bold text-[#29252d] transition-colors hover:border-[#c5005f] hover:bg-[#fff6fa] hover:text-[#a60050] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5005f]">
                    <QrCode aria-hidden="true" className="h-4 w-4" /> {text.shareCard}
                  </button>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#e9e3e7] pt-4">
                {profile.links?.github && <a className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#39353c] hover:text-[#a60050] focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5005f]" href={profile.links.github} target="_blank" rel="noopener noreferrer"><BrandMark definition={faGithub} className="h-4 w-4" /> GitHub</a>}
                {profile.links?.website && <a className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#39353c] hover:text-[#a60050] focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5005f]" href={profile.links.website} target="_blank" rel="noopener noreferrer"><Globe2 aria-hidden="true" className="h-4 w-4" /> {text.website}</a>}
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
                <p className={`text-[10px] font-extrabold text-[#c5005f] ${isArabic ? "tracking-normal" : "uppercase tracking-[0.2em]"}`}>{text.portfolio}</p>
                <h2 id="projects-heading" className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-[#252229]">{text.selectedWork}</h2>
                <p className="mt-1 text-xs leading-relaxed text-[#625c64]">{text.projectsSubtitle}</p>
              </div>
              <div className="space-y-4">
                {projects.map((project) => {
                  const localized = projectText(project, language);
                  const images = getProjectImages(project);
                  const visibleThumbnails = images.filter((imageUrl) => !projectImageStatus[`${project.id}:${imageUrl}`]);
                  const requestedImage = projectActiveImage[project.id];
                  const activeImage = requestedImage && visibleThumbnails.includes(requestedImage)
                    ? requestedImage
                    : visibleThumbnails[0];
                  const activeIndex = activeImage ? images.indexOf(activeImage) : -1;
                  const activePosition = activeImage ? visibleThumbnails.indexOf(activeImage) : -1;
                  const previewAddress = (() => {
                    try {
                      return project.demoUrl ? new URL(project.demoUrl).hostname : projectMediaLabel(project, language);
                    } catch {
                      return projectMediaLabel(project, language);
                    }
                  })();
                  const projectStatusLabel = (() => {
                    if (!project.demoUrl) return null;
                    return project.demoLabel?.toLowerCase().includes("demo") ? text.demoVideo : text.liveSite;
                  })();
                  const selectProjectImage = (offset: number) => {
                    const nextPosition = (activePosition + offset + visibleThumbnails.length) % visibleThumbnails.length;
                    const nextImage = visibleThumbnails[nextPosition];
                    if (nextImage) setProjectActiveImage((previous) => ({ ...previous, [project.id]: nextImage }));
                  };
                  return (
                    <article key={project.id} className="min-w-0 overflow-hidden rounded-2xl border border-[#e5dfe3] bg-white shadow-[0_10px_32px_rgba(40,25,35,0.045)]">
                      {images.length > 0 ? (
                        <section aria-label={`${localized.title} ${isArabic ? "معرض الصور" : "project gallery"}`} className="w-full min-w-0 overflow-hidden bg-[#f5f2f5]">
                          <div className="flex min-h-[62px] items-center gap-2 border-b border-[#e8e2e7] bg-white px-3 py-2 sm:gap-3 sm:px-4">
                            <div className="hidden shrink-0 items-center gap-1.5 pl-1 sm:flex" aria-hidden="true">
                              <span className="h-2.5 w-2.5 rounded-full bg-[#f08b87]" />
                              <span className="h-2.5 w-2.5 rounded-full bg-[#e9bd67]" />
                              <span className="h-2.5 w-2.5 rounded-full bg-[#76bf91]" />
                            </div>
                            <div className="flex h-10 min-w-0 flex-1 items-center justify-between gap-2 rounded-xl border border-[#e9e4e9] bg-[#f9f7f9] px-2.5 sm:px-3">
                              <div className="flex min-w-0 items-center gap-2">
                                <Globe2 aria-hidden="true" className="h-4 w-4 shrink-0 text-[#786f79]" />
                                <div className="min-w-0 leading-tight">
                                  <p dir="auto" className="truncate text-[11px] font-bold text-[#29252d]">{localized.title}</p>
                                  <p dir={project.demoUrl ? "ltr" : "auto"} className="truncate text-[9px] font-medium text-[#7b737d]">{previewAddress}</p>
                                </div>
                              </div>
                              {projectStatusLabel && <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-[#eaf5ee] px-2 py-1 text-[9px] font-extrabold text-[#276342] sm:inline-flex"><span className="h-1.5 w-1.5 rounded-full bg-[#37a66b]" /> {projectStatusLabel}</span>}
                            </div>
                            <div className="flex shrink-0 items-center gap-1.5">
                              {visibleThumbnails.length > 1 && (
                                <div className="flex items-center gap-0.5 rounded-xl border border-[#e8e2e7] bg-white p-0.5">
                                  <button type="button" aria-label={text.previousImage} onClick={() => selectProjectImage(-1)} className="grid h-8 w-8 place-items-center rounded-lg text-[#514b54] transition hover:bg-[#f7f3f6] hover:text-[#a60050] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#c5005f]">
                                    <ChevronLeft aria-hidden="true" className="h-4 w-4" />
                                  </button>
                                  <span className="min-w-[40px] text-center text-[9px] font-bold tabular-nums text-[#625c64]"><span className="text-[#29252d]">{String(activePosition + 1).padStart(2, "0")}</span><span className="px-1 text-[#a99faa]">{text.of}</span>{String(visibleThumbnails.length).padStart(2, "0")}</span>
                                  <button type="button" aria-label={text.nextImage} onClick={() => selectProjectImage(1)} className="grid h-8 w-8 place-items-center rounded-lg text-[#514b54] transition hover:bg-[#f7f3f6] hover:text-[#a60050] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#c5005f]">
                                    <ChevronRight aria-hidden="true" className="h-4 w-4" />
                                  </button>
                                </div>
                              )}
                              {activeImage && <button type="button" aria-label={text.expandImage} onClick={() => setShowProjectImageModal(project.id)} className="inline-flex h-9 items-center justify-center gap-2 rounded-xl bg-[#29252d] px-2.5 text-white shadow-sm transition hover:bg-[#a60050] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5005f]"><Maximize2 aria-hidden="true" className="h-4 w-4" /><span className="hidden text-[10px] font-bold sm:inline">{text.expand}</span></button>}
                            </div>
                          </div>
                          <div
                            onTouchStart={(event) => { galleryTouchStartX.current = event.touches[0]?.clientX ?? null; }}
                            onTouchEnd={(event) => {
                              const startX = galleryTouchStartX.current;
                              galleryTouchStartX.current = null;
                              if (startX === null || visibleThumbnails.length < 2) return;
                              const distance = event.changedTouches[0].clientX - startX;
                              if (Math.abs(distance) > 42) selectProjectImage(distance < 0 ? 1 : -1);
                            }}
                            onTouchCancel={() => { galleryTouchStartX.current = null; }}
                            className="flex min-h-[180px] touch-pan-y items-center justify-center bg-[linear-gradient(135deg,#f4f1f4_0%,#eae6eb_100%)] px-2 py-3 sm:min-h-[240px] sm:px-5 sm:py-5"
                          >
                            {activeImage ? (
                              <ProgressiveImage
                                key={activeImage}
                                src={activeImage}
                                alt={projectMediaAlt(project, activeIndex, language)}
                                frameClassName="flex h-[180px] w-full items-center justify-center rounded-lg sm:h-[240px]"
                                imageClassName="h-full w-full rounded-md object-contain shadow-[0_14px_35px_rgba(31,26,35,0.16)] sm:rounded-lg"
                                sizes="(max-width: 768px) 92vw, 560px"
                                onError={() => setProjectImageStatus((previous) => ({ ...previous, [`${project.id}:${activeImage}`]: true }))}
                              />
                            ) : (
                              <div role="status" className="flex min-h-40 w-full flex-col items-center justify-center gap-2 text-center text-sm text-[#625c64]">
                                <ImageIcon aria-hidden="true" className="h-7 w-7 text-[#a29aa2]" />
                                <span>{text.projectImagesUnavailable}</span>
                              </div>
                            )}
                          </div>
                          {visibleThumbnails.length > 1 && (
                            <div className="flex min-h-12 items-center justify-center gap-2.5 border-t border-[#e8e2e7] bg-white px-3 py-2.5" role="group" aria-label={isArabic ? `اختيار صورة من صور ${localized.title}` : `${localized.title} image pagination`}>
                              {visibleThumbnails.map((imageUrl, imageIndex) => (
                                <button
                                  key={`${imageUrl}-${imageIndex}`}
                                  type="button"
                                  aria-label={isArabic ? `عرض الصورة ${imageIndex + 1} من ${visibleThumbnails.length}` : `Show image ${imageIndex + 1} ${text.of} ${visibleThumbnails.length}`}
                                  aria-current={activeImage === imageUrl ? "true" : undefined}
                                  onClick={() => setProjectActiveImage((previous) => ({ ...previous, [project.id]: imageUrl }))}
                                  className={`h-2.5 rounded-full transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c5005f] ${activeImage === imageUrl ? "w-7 bg-[#c5005f]" : "w-2.5 bg-[#d5cdd5] hover:bg-[#a99eaa]"}`}
                                >
                                  <span className="sr-only">{isArabic ? `الصورة ${imageIndex + 1}` : `Image ${imageIndex + 1}`}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </section>
                      ) : null}
                      <div className="min-w-0 p-4 sm:p-5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 dir="auto" className="break-words text-lg font-extrabold leading-snug text-[#252229]">{localized.title}</h3>
                          {project.title.trim().toLowerCase() === "academyos ai" && <span className="rounded-full border border-[#f1d1df] bg-[#fff2f8] px-2.5 py-1 text-[9px] font-extrabold text-[#a60050]">{text.featuredProject}</span>}
                        </div>
                        <p dir="auto" className="mt-2 break-words text-sm leading-6 text-[#38343b]">{localized.description}</p>
                        {(project.demoUrl || project.githubUrl) && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {project.demoUrl && <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#c5005f] px-4 text-xs font-bold text-white transition-colors hover:bg-[#a60050] active:bg-[#8f0045] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29262d]">{projectActionLabel(project.demoLabel, language)} <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></a>}
                            {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#d6cdd3] bg-white px-3 text-xs font-bold text-[#29262d] transition-colors hover:border-[#a60050] hover:bg-[#fff1f6] active:bg-[#fbe2ed] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5005f]"><BrandMark definition={faGithub} className="h-4 w-4" /> GitHub</a>}
                          </div>
                        )}
                        {project.technologies.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-2" aria-label={text.technologies}>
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

        <footer className={`pt-6 text-center text-[10px] font-semibold text-[#5d5860] ${isArabic ? "tracking-normal" : "uppercase tracking-[0.16em]"}`}>
          {fullName} <span className="px-1.5 text-[#c5005f]">·</span> {new Date().getFullYear()} <span className="px-1.5 text-[#c5005f]">·</span> {text.footerCard}
        </footer>
        <a href="/admin" className={`mx-auto mt-3 block w-fit text-[10px] font-semibold text-[#5d5860] hover:text-[#a60050] focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5005f] ${isArabic ? "tracking-normal" : "uppercase tracking-wider"}`}>{text.adminPanel}</a>
      </div>

      <AnimatePresence>
        {showImageModal && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            onClick={() => setShowImageModal(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={text.viewProfile}
              initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.92, opacity: 0 }}
              className="relative flex max-h-[90dvh] max-w-[92vw] items-center justify-center overflow-hidden rounded-3xl border border-white/20 bg-[#11131a] p-2 shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <button type="button" aria-label={text.closeProfileImage} onClick={() => setShowImageModal(false)} className="absolute right-3 top-3 z-10 rounded-full bg-black/70 p-2 text-white hover:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"><X aria-hidden="true" className="h-5 w-5" /></button>
              <ProgressiveImage key={avatarSrc} src={avatarSrc} alt={fullName} priority frameClassName="flex h-[min(78dvh,700px)] w-[min(88vw,900px)] items-center justify-center rounded-2xl" imageClassName="h-full w-full rounded-2xl object-contain" sizes="(max-width: 768px) 88vw, 900px" onError={(event) => { event.currentTarget.src = "/uploads/profile-avatar-art.webp"; }} />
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
              aria-label={`${projectModalText?.title || projectModal.title} ${isArabic ? "معرض الصور" : "image gallery"}`}
              initial={{ opacity: 0, scale: 0.97, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97, y: 10 }}
              className="flex max-h-[94dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#211f25] shadow-2xl sm:rounded-3xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 px-4 py-3 text-white sm:px-6 sm:py-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold sm:text-base">{projectModalText?.title || projectModal.title}</p>
                  <p className={`mt-0.5 text-[10px] font-semibold text-white/55 ${isArabic ? "tracking-normal" : "uppercase tracking-[0.16em]"}`}>{projectMediaLabel(projectModal, language)}{projectModalCounter}</p>
                </div>
                <button type="button" aria-label={text.closeImageGallery} onClick={() => setShowProjectImageModal(null)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/15 bg-white/5 text-white transition hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                  <X aria-hidden="true" className="h-5 w-5" />
                </button>
              </div>
              <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_center,#37333c_0%,#211f25_75%)] p-3 sm:p-6">
                {projectModalImage ? (
                  <ProgressiveImage
                    key={projectModalImage}
                    src={projectModalImage}
                    alt={projectMediaAlt(projectModal, projectModalIndex, language)}
                    priority
                    frameClassName="flex h-[68dvh] w-full items-center justify-center rounded-lg sm:rounded-xl"
                    imageClassName="h-full w-full rounded-lg object-contain shadow-2xl sm:rounded-xl"
                    sizes="(max-width: 768px) 96vw, 1152px"
                    onError={() => setProjectImageStatus((previous) => ({ ...previous, [`${projectModal.id}:${projectModalImage}`]: true }))}
                  />
                ) : (
                  <p role="status" className="text-center text-sm text-white/70">{text.projectImagesUnavailable}</p>
                )}
                {projectModalImages.length > 1 && (
                  <>
                    <button type="button" aria-label={text.previousImage} onClick={() => {
                      const nextIndex = (projectModalIndex - 1 + projectModalImages.length) % projectModalImages.length;
                      setProjectActiveImage((previous) => ({ ...previous, [projectModal.id]: projectModalImages[nextIndex] }));
                    }} className="absolute left-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-black/45 text-white shadow-lg transition hover:bg-black/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:left-5 sm:h-12 sm:w-12">
                      <ChevronLeft aria-hidden="true" className="h-6 w-6" />
                    </button>
                    <button type="button" aria-label={text.nextImage} onClick={() => {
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
                    <button key={`${imageUrl}-${imageIndex}`} type="button" aria-label={isArabic ? `فتح الصورة ${imageIndex + 1}` : `${text.openImage} ${imageIndex + 1}`} aria-pressed={projectModalImage === imageUrl} onClick={() => setProjectActiveImage((previous) => ({ ...previous, [projectModal.id]: imageUrl }))} className={`h-12 w-20 shrink-0 overflow-hidden rounded-lg border-2 bg-white/5 p-0.5 transition sm:h-14 sm:w-24 ${projectModalImage === imageUrl ? "border-[#ff4c9d]" : "border-white/15 hover:border-white/40"}`}>
                    <ProgressiveImage key={imageUrl} src={imageUrl} alt="" frameClassName="h-full w-full rounded-md bg-white/5" imageClassName="h-full w-full rounded-md object-contain" />
                  </button>
                  ))}
                </div>
              )}
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showQrModal && cardQrUrl && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#17151a]/75 p-4 backdrop-blur-sm"
            onClick={() => setShowQrModal(false)}
          >
            <motion.section
              role="dialog"
              aria-modal="true"
              aria-label={text.shareDialog}
              initial={{ opacity: 0, scale: 0.96, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="w-full max-w-md overflow-hidden rounded-3xl border border-[#ece5eb] bg-white shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3 border-b border-[#eee8ed] px-5 py-4">
                <div>
                  <p className={`text-[10px] font-extrabold text-[#c5005f] ${isArabic ? "tracking-normal" : "uppercase tracking-[0.18em]"}`}>{text.shareCard}</p>
                  <h2 className="mt-1 text-lg font-extrabold text-[#29252d]">{text.scanConnect}</h2>
                </div>
                <button type="button" aria-label={text.closeQr} onClick={() => setShowQrModal(false)} className="grid h-9 w-9 place-items-center rounded-full border border-[#e8e2e7] text-[#514b54] transition hover:bg-[#f7f3f6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5005f]"><X aria-hidden="true" className="h-4 w-4" /></button>
              </div>
              <div className="flex flex-col items-center px-5 pb-5 pt-6 text-center">
                <div className="rounded-2xl border border-[#f0e9ef] bg-white p-3 shadow-[0_10px_35px_rgba(40,25,35,0.08)]">
                  <QRCodeCanvas id="profile-card-qr" value={cardQrUrl} size={232} level="H" includeMargin bgColor="#ffffff" fgColor="#252229" />
                </div>
                <p className="mt-4 text-sm font-semibold text-[#302c33]">{text.qrInstructions}</p>
                <div className="mt-4 grid w-full grid-cols-2 gap-2">
                  <button type="button" onClick={copyShareLink} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#ded6de] bg-white px-3 text-xs font-bold text-[#302c33] transition hover:bg-[#faf7fa] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5005f]">
                    {qrCopied ? <Check aria-hidden="true" className="h-4 w-4 text-emerald-600" /> : <Copy aria-hidden="true" className="h-4 w-4" />}{qrCopied ? text.linkCopied : text.copyLink}
                  </button>
                  <button type="button" onClick={downloadShareQr} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#c5005f] px-3 text-xs font-bold text-white transition hover:bg-[#a60050] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#252229]">
                    <Download aria-hidden="true" className="h-4 w-4" /> {text.downloadQr}
                  </button>
                </div>
              </div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
