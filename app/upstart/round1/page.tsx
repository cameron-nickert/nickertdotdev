import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import OrganizationMark from "@/components/OrganizationMark";
import { systems } from "@/content/system-deep-dives/summaries";
import { getSystemDeepDives } from "@/lib/system-deep-dives";
import styles from "../upstart.module.css";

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

const deepDives = getSystemDeepDives();
const projects = systems.map(({ slug }) => {
  const project = deepDives.find((dive) => dive.slug === slug);
  if (!project) throw new Error(`Missing portfolio project: ${slug}`);
  return project;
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
          <p className={styles.roundLead}>Each project has an architecture diagram you can draw on and a sequence you can follow one step at a time.</p>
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
                    {project.organization ? <OrganizationMark organization={project.organization} /> : null}
                    <span>{project.organization} · {project.timeframe}</span>
                  </p>
                  <h3 className="work-title" id={`${project.slug}-title`}>
                    <Link className={styles.roundTitleLink} href={project.href}>{project.title}</Link>
                  </h3>
                  <p className="work-summary">{project.summary}</p>
                </header>
                <div className={styles.roundOperation}>
                  <h4>{project.onePager.operation}</h4>
                  <ul className="tag-list" aria-label="Workflow concerns">
                    {project.onePager.stages.map((stage) => <li key={stage} className="tag">{stage}</li>)}
                  </ul>
                </div>
                <dl className={styles.roundFacts}>
                  <div><dt>Design choice</dt><dd>{project.onePager.decision}</dd></div>
                  <div><dt>My contribution</dt><dd>{project.onePager.contribution}</dd></div>
                  <div><dt>Outcome</dt><dd>{project.outcome.headline}. {project.outcome.detail}</dd></div>
                </dl>
                <details className={`${styles.roleQuestion} ${styles.roundWalkthrough}`}>
                  <summary><strong>Walk through the flow</strong></summary>
                  <div>
                    <ol className={styles.roleList}>
                      {project.onePager.walkthrough.map((step) => <li key={step}>{step}</li>)}
                    </ol>
                    <p><strong>Design takeaway.</strong> {project.onePager.takeaway}</p>
                  </div>
                </details>
                <div className={styles.roundLinks}>
                  <Link className={styles.link} href={`${project.href}#architecture`} aria-label={`Open architecture diagram for ${project.title}`}>
                    Open architecture diagram <span aria-hidden="true">↗</span>
                  </Link>
                  <Link className={styles.link} href={project.projectHref} aria-label={`${project.projectLabel}: ${project.title}`}>
                    {project.projectLabel} <span aria-hidden="true">↗</span>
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
