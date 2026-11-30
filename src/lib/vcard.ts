import type { Profile } from "@/lib/profile";

function escapeVCard(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

export function buildVCard(profile: Pick<Profile, "name" | "nameHighlight" | "subtitle" | "links">) {
  const fullName = [profile.name, profile.nameHighlight].filter(Boolean).join(" ").trim();
  const jobDetails = (profile.subtitle || "").split("·").map((part) => part.trim()).filter(Boolean);
  const organization = jobDetails.length > 1 ? jobDetails[1] : "";
  const phone = (profile.links?.phone || "").replace(/^tel:/, "");
  const email = (profile.links?.email || "").replace(/^mailto:/, "");
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${escapeVCard(fullName)}`,
    `N:${escapeVCard(profile.nameHighlight || "")};${escapeVCard(profile.name || "")};;;`,
    "TITLE:Software Engineer · Flutter Developer",
    ...(organization ? [`ORG:${escapeVCard(organization)}`] : []),
    ...(phone ? [`TEL;TYPE=CELL:${escapeVCard(phone)}`] : []),
    ...(email ? [`EMAIL;TYPE=INTERNET:${escapeVCard(email)}`] : []),
    ...(profile.links?.linkedin ? [`URL:${escapeVCard(profile.links.linkedin)}`] : []),
    "END:VCARD",
  ];
  return lines.join("\r\n");
}
