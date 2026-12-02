import { projectHistory } from "@/content/project-history";
import { merchantDeepDives } from "@/content/system-deep-dives/merchant";
import { paymentDeepDives } from "@/content/system-deep-dives/payments";
import { getWorkBySlug } from "@/lib/work";

const deepDives = [...merchantDeepDives, ...paymentDeepDives].map((dive) => {
  const item = getWorkBySlug(dive.slug);
  const project = item
    ? { title: item.title, organization: item.organization, timeframe: item.year, technologies: item.stack, links: item.links }
    : projectHistory.find((entry) => entry.slug === dive.slug);
  if (!project) throw new Error(`Missing project for systems design page: ${dive.slug}`);

  return {
    ...dive,
    title: project.title,
    organization: project.organization,
    timeframe: project.timeframe,
    technologies: project.technologies,
    references: project.links ?? [],
    href: `/work/${dive.slug}/deep-dive`,
    projectHref: item ? `/work/${dive.slug}` : `/work/all#${dive.slug}`,
    projectLabel: item ? "Read case study" : "View archive entry"
  };
});

export function getSystemDeepDives() {
  return deepDives;
}

export function getSystemDeepDiveHref(slug: string) {
  return deepDives.find((dive) => dive.slug === slug)?.href ?? null;
}
