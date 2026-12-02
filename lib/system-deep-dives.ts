import { projectHistory } from "@/content/project-history";
import { merchantInfrastructure } from "@/content/system-deep-dives/infrastructure-merchant";
import { paymentInfrastructure } from "@/content/system-deep-dives/infrastructure-payments";
import { merchantImplementations } from "@/content/system-deep-dives/implementation-merchant";
import { paymentImplementations } from "@/content/system-deep-dives/implementation-payments";
import type { ImplementationMap, InfrastructureMap } from "@/content/system-deep-dives/types";
import { merchantDeepDives } from "@/content/system-deep-dives/merchant";
import { paymentDeepDives } from "@/content/system-deep-dives/payments";
import { systemTopologies } from "@/content/system-deep-dives/topology";
import { systems } from "@/content/system-deep-dives/summaries";
import { getWorkBySlug } from "@/lib/work";

const infrastructure: Record<string, InfrastructureMap> = { ...merchantInfrastructure, ...paymentInfrastructure };

const implementations: Record<string, ImplementationMap> = { ...merchantImplementations, ...paymentImplementations };

const deepDives = [...merchantDeepDives, ...paymentDeepDives].map((dive) => {
  const item = getWorkBySlug(dive.slug);
  const project = item
    ? { title: item.title, organization: item.organization, timeframe: item.year, links: item.links, summary: item.summary }
    : projectHistory.find((entry) => entry.slug === dive.slug);
  if (!project) throw new Error(`Missing project for systems design page: ${dive.slug}`);
  const infrastructureMap = infrastructure[dive.slug];
  if (!infrastructureMap) throw new Error(`Missing infrastructure for systems design page: ${dive.slug}`);

  const onePager = systems.find(({ slug }) => slug === dive.slug);
  if (!onePager) throw new Error(`Missing system one-pager: ${dive.slug}`);

  const implementation = implementations[dive.slug];
  if (!implementation) throw new Error(`Missing implementation map for systems design page: ${dive.slug}`);

  const topology = systemTopologies[dive.slug];
  if (!topology) throw new Error(`Missing system topology: ${dive.slug}`);

  return {
    ...dive,
    onePager,
    summary: project.summary,
    diagrams: { ...dive.diagrams, infrastructure: infrastructureMap, implementation, topology },
    title: project.title,
    organization: project.organization,
    timeframe: project.timeframe,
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
