import type { Metadata } from "next";
import Link from "next/link";
import MotionOrchestrator from "@/components/MotionOrchestrator";
import OrganizationMark from "@/components/OrganizationMark";
import PublicProjectLinks from "@/components/PublicProjectLinks";
import YearJumpSelect from "../../../components/YearJumpSelect";
import ArchiveYearEffects from "@/components/ArchiveYearEffects";
import { projectHistory } from "@/content/project-history";
import { getSystemDeepDiveHref } from "@/lib/system-deep-dives";
import { getAllWorkSlugs } from "@/lib/work";

export const metadata: Metadata = {
  title: "All Projects",
  description: "Complete project history including platform, startup, and product work.",
  alternates: { canonical: "/work/all" }
};

const caseStudySlugs = new Set(getAllWorkSlugs());

const getProjectYear = (timeframe: string) => {
  const matches = timeframe.match(/\d{4}/g);
  if (!matches || matches.length === 0) {
    return "Archive";
  }

  const years = matches.map((value) => Number(value)).filter((value) => !Number.isNaN(value));
  if (!years.length) {
    return "Archive";
  }

  return String(Math.max(...years));
};

const getTimeframeSortMeta = (timeframe: string) => {
  const matches = timeframe.match(/\d{4}/g);
  if (!matches || matches.length === 0) {
    return {
      endYear: Number.NEGATIVE_INFINITY,
      startYear: Number.NEGATIVE_INFINITY
    };
  }

  const years = matches.map((value) => Number(value)).filter((value) => !Number.isNaN(value));
  if (!years.length) {
    return {
      endYear: Number.NEGATIVE_INFINITY,
      startYear: Number.NEGATIVE_INFINITY
    };
  }

  const hasPresent = /present/i.test(timeframe);
  return {
    endYear: hasPresent ? Number.POSITIVE_INFINITY : Math.max(...years),
    startYear: Math.min(...years)
  };
};

export default function AllProjectsPage() {
  const groupedProjects = projectHistory
    .reduce<
    Array<{
      year: string;
      projects: Array<(typeof projectHistory)[number]>;
    }>
    >((groups, project) => {
      const year = getProjectYear(project.timeframe);
      const existingGroup = groups.find((group) => group.year === year);

      if (existingGroup) {
        existingGroup.projects.push(project);
      } else {
        groups.push({ year, projects: [project] });
      }

      return groups;
    }, [])
    .map((group) => ({
      ...group,
      projects: [...group.projects].sort((a, b) => {
        const aMeta = getTimeframeSortMeta(a.timeframe);
        const bMeta = getTimeframeSortMeta(b.timeframe);

        if (aMeta.endYear !== bMeta.endYear) {
          return bMeta.endYear - aMeta.endYear;
        }

        if (aMeta.startYear !== bMeta.startYear) {
          return bMeta.startYear - aMeta.startYear;
        }

        return a.title.localeCompare(b.title);
      })
    }))
    .sort((a, b) => {
      if (a.year === "Archive") return 1;
      if (b.year === "Archive") return -1;
      return Number(b.year) - Number(a.year);
    });
  const yearSections = groupedProjects.map((group) => ({
    year: group.year,
    id: `work-year-${group.year.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`
  }));

  return (
    <main className="main work-all-page" id="main-content" tabIndex={-1}>
      <MotionOrchestrator />
      <ArchiveYearEffects />
      <section className="section work-all-hero scene-04-work">
        <div className="scene-layers" aria-hidden="true">
          <div className="scene-layer layer-bg">
            <div className="scene-panel-bg work-page-panel-bg" />
          </div>
        </div>
        <div className="container scene-layer layer-ui">
          <div className="panel angled-panel">
            <p className="eyebrow">Project Archive</p>
            <h1 className="headline">
              <span className="tone-strong">The complete collection.</span>
              <span className="tone-lite">Projects and notable builds.</span>
            </h1>
            <p className="lead">
              <span className="tone-strong">
                Payments, platforms, startups, and the experiments along the way.
              </span>
              <span className="tone-lite">
                Explore the work, from early experiments to production platforms.
              </span>
            </p>
            <div className="hero-actions">
              <Link className="text-link sfx-anchor" href="/#work" data-sfx-trigger>
                Back to work section
                <span
                  className="sfx-pop"
                  aria-hidden="true"
                  data-sfx="SWISH"
                  data-sfx-asset="burst"
                  data-sfx-frames="12"
                  data-sfx-fps="12"
                  data-sfx-cols="4"
                  data-sfx-rows="3"
                >
                  <span className="sfx-burst" aria-hidden="true" />
                  SWISH
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section work-all-list">
        <YearJumpSelect sections={yearSections} />
        {groupedProjects.map((group, groupIndex) => (
          <div key={group.year} id={yearSections[groupIndex]?.id} className="work-all-year-block">
            <div className="chapter-card speed-lines work-all-year-divider" role="separator">
              <div className="work-all-year-heading">
                <span className="chapter-label">Project Year / {String(groupIndex + 1).padStart(2, "0")}</span>
                <p className="chapter-title">{group.year}</p>
              </div>
              <span className="work-all-year-count">{group.projects.length} {group.projects.length === 1 ? "story" : "stories"} inside ↘</span>
            </div>
            <div className="container">
              <div className="work-all-year-tiles">
                {group.projects.map((project, index) => {
                  const hasCaseStudy = caseStudySlugs.has(project.slug);
                  const deepDiveHref = getSystemDeepDiveHref(project.slug);

                  return (
                    <article
                      key={project.slug}
                      id={project.slug}
                      className="panel angled-panel project-history-tile"
                      data-side={index % 2 === 0 ? "left" : "right"}
                    >
                      <p className="eyebrow organization-byline">
                        {project.organization ? <OrganizationMark organization={project.organization} /> : null}
                        {project.organization
                          ? `${project.organization} · ${project.timeframe}`
                          : project.timeframe}
                      </p>
                      <h2 className="section-title">{project.title}</h2>
                      <p className="body-copy">{project.summary}</p>

                      <ul className="resume-list" aria-label={`${project.title} details`}>
                        {project.details.map((detail) => (
                          <li key={`${project.slug}-${detail}`} className="body-copy">
                            {detail}
                          </li>
                        ))}
                      </ul>

                      <ul className="tag-list" aria-label={`${project.title} technologies`}>
                        {project.technologies.map((technology) => (
                          <li key={`${project.slug}-${technology}`} className="tag">
                            {technology}
                          </li>
                        ))}
                      </ul>
                      {(hasCaseStudy || deepDiveHref) && (
                        <div className="hero-actions">
                          {hasCaseStudy && (
                            <Link className="text-link" href={`/work/${project.slug}`} aria-label={`Read the ${project.title} case study`}>
                              Read case study
                            </Link>
                          )}
                          {deepDiveHref && (
                            <Link className="text-link" href={deepDiveHref} aria-label={`Systems design deep dive: ${project.title}`}>
                              Systems design deep dive
                            </Link>
                          )}
                        </div>
                      )}
                      {project.links?.length ? (
                        <details className="archive-public-references">
                          <summary>Public references</summary>
                          <PublicProjectLinks links={project.links} />
                        </details>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </section>

      <div className="chapter-card speed-lines" role="separator" aria-label="The End">
        <span className="chapter-label">The End</span>
        <p className="chapter-title">To be Continued...</p>
      </div>
    </main>
  );
}
