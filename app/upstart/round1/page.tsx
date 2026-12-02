import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import OrganizationMark from "@/components/OrganizationMark";
import { projectHistory } from "@/content/project-history";
import { getSystemDeepDiveHref } from "@/lib/system-deep-dives";
import { getWorkBySlug } from "@/lib/work";
import styles from "../upstart.module.css";
import { systems } from "./systems";

const description = "Four Shopify Payments systems, with example workflows and the design decisions behind them, by Cameron Nickert.";

export const metadata: Metadata = {
  title: "For Upstart · Payments Systems",
  description,
  alternates: { canonical: "/upstart/round1" },
  robots: { index: false, follow: true },
  openGraph: {
    title: "Payments Systems · Cameron Nickert",
    description,
    url: "/upstart/round1",
    type: "website"
  }
};

const projects = systems.map((system) => {
  const caseStudy = getWorkBySlug(system.slug);
  const deepDiveHref = getSystemDeepDiveHref(system.slug);
  const history = projectHistory.find(({ slug }) => slug === system.slug);
  if (!history || !deepDiveHref) throw new Error(`Missing portfolio project or deep dive: ${system.slug}`);

  return {
    ...system,
    title: caseStudy?.title ?? history.title,
    summary: caseStudy?.summary ?? history.summary,
    year: caseStudy?.year ?? history.timeframe,
    organization: history.organization ?? "Shopify",
    deepDiveHref,
    href: caseStudy ? `/work/${system.slug}` : `/work/all#${system.slug}`,
    linkLabel: caseStudy ? "Read case study" : "View project in archive"
  };
});

export default function RoundOnePage() {
  return (
    <main id="main-content" className={`main ${styles.page}`} tabIndex={-1}>
      <div className={`container ${styles.shell}`}>
        <header className={styles.cover}>
          <div className={styles.coverCopy}>
            <p className={`eyebrow ${styles.kicker}`}>For Upstart’s White Label Platform team</p>
            <h1>Four systems for moving money.</h1>
            <p className={styles.intro}>
              I’m <strong>Cameron Nickert</strong>, a Senior Software Engineer on Shopify’s Payments Platform.
              These projects show how I approach shared financial infrastructure, partner-specific requirements, and the workflows people use every day.
            </p>
            <div className={styles.actions}>
              <a className={`button ${styles.primary}`} href="#systems">Explore the systems <span aria-hidden="true">↓</span></a>
              <Link className={styles.link} href="/resume/fullscreen">Read my résumé <span aria-hidden="true">↗</span></Link>
            </div>
          </div>
          <figure className={styles.portrait}>
            <Image
              src="/assets/scene-01-hero/portrait-cameron.png"
              alt="Comic portrait of Cameron Nickert"
              width={928}
              height={1152}
              sizes="(max-width: 600px) 1px, (max-width: 760px) 210px, 320px"
              fetchPriority="high"
            />
            <figcaption>Shopify Payments Platform</figcaption>
          </figure>
        </header>

        <section id="systems" className={styles.section} aria-labelledby="systems-title">
          <div className={styles.sectionHeading}>
            <h2 id="systems-title">Selected systems</h2>
            <Link href="/work/all" className={styles.link}>Full project archive <span aria-hidden="true">↗</span></Link>
          </div>
          <p className={styles.roundLead}>Each system shows a design choice, my contribution, and the outcome. Open a walkthrough to follow a representative operation.</p>
          <nav className={styles.roundIndex} aria-label="Jump to a selected system">
            <ul>
              {projects.map((project) => (
                <li key={project.slug}><a className={styles.link} href={`#${project.slug}`}>{project.title}</a></li>
              ))}
            </ul>
          </nav>
          <div className={styles.workGrid}>
            {projects.map((project) => (
              <article key={project.slug} id={project.slug} className={`work-card ${styles.roundCard}`} aria-labelledby={`${project.slug}-title`}>
                <header>
                  <p className="eyebrow organization-byline">
                    <OrganizationMark organization={project.organization} />
                    <span>{project.organization} · {project.year}</span>
                  </p>
                  <h3 className="work-title" id={`${project.slug}-title`}>
                    <Link className={styles.roundTitleLink} href={project.deepDiveHref}>{project.title}</Link>
                  </h3>
                  <p className="work-summary">{project.summary}</p>
                </header>
                <div className={styles.roundOperation}>
                  <h4>{project.operation}</h4>
                  <ul className="tag-list" aria-label="Workflow concerns">
                    {project.stages.map((stage) => <li key={stage} className="tag">{stage}</li>)}
                  </ul>
                </div>
                <dl className={styles.roundFacts}>
                  <div><dt>Design choice</dt><dd>{project.decision}</dd></div>
                  <div><dt>My contribution</dt><dd>{project.contribution}</dd></div>
                  <div><dt>Outcome</dt><dd>{project.outcome}</dd></div>
                </dl>
                <details className={`${styles.roleQuestion} ${styles.roundWalkthrough}`}>
                  <summary><strong>Walk through the flow</strong></summary>
                  <div>
                    <ol className={styles.roleList}>
                      {project.walkthrough.map((step) => <li key={step}>{step}</li>)}
                    </ol>
                    <p><strong>Design takeaway.</strong> {project.takeaway}</p>
                  </div>
                </details>
                <div className={styles.roundLinks}>
                  <Link className={styles.link} href={project.deepDiveHref} aria-label={`Systems design deep dive: ${project.title}`}>
                    Systems design deep dive <span aria-hidden="true">↗</span>
                  </Link>
                  <Link className={styles.link} href={project.href} aria-label={`${project.linkLabel}: ${project.title}`}>
                    {project.linkLabel} <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.closing} aria-labelledby="round-one-fit">
          <div>
            <h2 id="round-one-fit">Why this work fits</h2>
            <p>I like finding what can stay shared when each partner or payment method has different needs. At Upstart, I’m interested in applying that judgment to lender onboarding and the tools people use to manage those workflows.</p>
          </div>
          <nav className={styles.contact} aria-label="More about Cameron">
            <Link href="/upstart">Upstart portfolio</Link>
            <Link href="/resume/fullscreen">Résumé</Link>
          </nav>
        </section>
      </div>
    </main>
  );
}
