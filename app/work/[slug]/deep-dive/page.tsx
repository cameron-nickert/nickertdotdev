import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import OrganizationMark from "@/components/OrganizationMark";
import { getSystemDeepDives } from "@/lib/system-deep-dives";
import SystemWorkspace from "./SystemWorkspace";
import styles from "./deep-dive.module.css";

type PageProps = { params: Promise<{ slug: string }> };
const deepDives = getSystemDeepDives();

export const dynamicParams = false;

export function generateStaticParams() {
  return deepDives.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = deepDives.find((dive) => dive.slug === slug);
  if (!project) notFound();

  return {
    title: `${project.title} · Systems Design`,
    description: project.focus,
    alternates: { canonical: project.href },
    robots: { index: false, follow: true },
    openGraph: { title: `${project.title} · Systems Design`, description: project.focus, url: project.href, type: "article" }
  };
}

export default async function SystemDeepDivePage({ params }: PageProps) {
  const { slug } = await params;
  const project = deepDives.find((dive) => dive.slug === slug);
  if (!project) notFound();

  return (
    <main id="main-content" className={`main work-detail-page ${styles.page}`} tabIndex={-1}>
      <div className={`container ${styles.shell}`}>
        <header className={`panel ${styles.hero}`}>
          <div>
            <p className="eyebrow organization-byline">
              {project.organization ? <OrganizationMark organization={project.organization} /> : null}
              {project.organization ? `${project.organization} · ` : ""}Systems Design · {project.timeframe}
            </p>
            <h1 className="headline">{project.title}</h1>
            <p className={styles.problem}>{project.focus}</p>
            <p id="contributions" className={styles.contribution}>{project.contribution}</p>
          </div>
          <section id="outcome" className={styles.impact} aria-labelledby="impact-title">
            <h2 id="impact-title" className={styles.label}>Project impact</h2>
            <strong>{project.outcome.headline}</strong>
            <p>{project.outcome.detail}</p>
          </section>
        </header>

        <details id="one-pager" className={`panel ${styles.onePager}`}>
          <summary>System one-pager</summary>
          <div className={styles.onePagerBody}>
            <p>{project.summary}</p>
            <h2>{project.onePager.operation}</h2>
            <ol className={styles.onePagerStages} aria-label="Workflow concerns">
              {project.onePager.stages.map((stage) => <li key={stage}>{stage}</li>)}
            </ol>
            <ol className={styles.onePagerSteps}>
              {project.onePager.walkthrough.map((step) => <li key={step}>{step}</li>)}
            </ol>
            <dl className={styles.onePagerFacts}>
              <div><dt>Design choice</dt><dd>{project.onePager.decision}</dd></div>
              <div><dt>My contribution</dt><dd>{project.onePager.contribution}</dd></div>
              <div><dt>Outcome</dt><dd>{project.outcome.headline}. {project.outcome.detail}</dd></div>
              <div><dt>Design takeaway</dt><dd>{project.onePager.takeaway}</dd></div>
            </dl>
          </div>
        </details>

        <SystemWorkspace
          slug={project.slug}
          title={project.title}
          href={project.href}
          operation={project.operation}
          sequence={project.diagrams.sequence}
          graph={project.diagrams.topology}
          infrastructure={project.diagrams.infrastructure}
          implementation={project.diagrams.implementation}
          decision={project.decision}
          exception={project.exception}
        />

        <footer className={styles.footer}>
          <div className={styles.resources}>
            <Link className="text-link" href={project.projectHref}>{project.projectLabel}</Link>
            <Link className="text-link" href="/work/all">Project archive</Link>
            {project.references.length > 0 ? (
              <details id="references">
                <summary>Sources</summary>
                <ul>
                  {project.references.map(({ href, label }) => <li key={href}><a href={href}>{label}</a></li>)}
                </ul>
              </details>
            ) : null}
          </div>
          <nav className={styles.related} aria-label="Other systems design projects">
            {deepDives.filter((dive) => dive.slug !== slug).map((dive) => (
              <Link key={dive.slug} href={dive.href}>{dive.title}</Link>
            ))}
          </nav>
        </footer>
      </div>
    </main>
  );
}
