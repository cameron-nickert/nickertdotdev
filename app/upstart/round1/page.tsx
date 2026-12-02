import type { Metadata } from "next";
import InterviewSheet from "./InterviewSheet";
import RefundWalkthrough from "./RefundWalkthrough";
import ValuesNotes from "./ValuesNotes";
import { RoleQuestions } from "../RoleBrief";
import notes from "./round-one.module.css";
import Link from "next/link";
import OrganizationMark from "@/components/OrganizationMark";
import { systems } from "@/content/system-deep-dives/summaries";
import { getSystemDeepDives } from "@/lib/system-deep-dives";
import styles from "../upstart.module.css";

const description = "Four Shopify Payments systems, with example workflows and the design decisions behind them, by Cameron Nickert.";

export const metadata: Metadata = {
  title: "For Upstart · Systems Interview Notes",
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
      <div className={`container ${styles.shell} ${notes.shell}`}>
        <InterviewSheet />
        <RefundWalkthrough />
        <ValuesNotes />

        <section id="opening" className={notes.block} aria-labelledby="opening-title">
          <div className={notes.sectionHead}><h2 id="opening-title">Opening and walkthrough</h2><a href="#tldr">Choose a system ↑</a></div>
          <blockquote>I’m a senior engineer on Shopify’s Payments Platform. I’ve worked on what happens after a customer pays, from refunding an order safely to deciding when a merchant can collect funds. Before Shopify, I worked on identity at Indeed and payments at Ford. I like finding the part that partners can share and owning it all the way to the experience a person sees.</blockquote>
          <p><strong>Why White Label?</strong> With refunds, the shared API could own retries while each provider owned the financial outcome. With Bizum, we reused merchant setup and added one method’s requirements. I’d bring that same judgment to deciding which parts of a lender’s onboarding can be shared.</p>
          <h3>Walk one transaction through the diagram</h3>
          <ol className={notes.pacing}>
            <li><strong>First 30 seconds</strong>Who is trying to do what? Name the failure that would matter to them.</li>
            <li><strong>Next minute</strong>Draw the caller, the system that owns the record, and the external dependency. Trace one request.</li>
            <li><strong>Go one level deeper</strong>Pick the retry, race, or state transition. Explain your choice, the alternative, and what each costs.</li>
            <li><strong>Close and pause</strong>Give your contribution and the measured or tested outcome. Let the interviewer choose where to zoom in.</li>
          </ol>
          <p><strong>If they ask about scale:</strong> identify the hot read, durable write, and slow external call. Say what you observed. If they change the traffic assumptions, ask for volume and latency targets before proposing replicas, caching, or partitioning.</p>
        </section>

        <section id="ask" className={notes.block} aria-labelledby="ask-title">
          <div className={notes.sectionHead}><h2 id="ask-title">Questions for Upstart</h2><a href="#tldr">Choose a system ↑</a></div>
          <p>My first pick is <strong>“What still requires custom engineering when a new lender launches?”</strong> Follow their example into ownership, rollout safety, or how they measure success.</p>
          <RoleQuestions />
          <nav className={notes.links} aria-label="Upstart references">
            <Link href="/upstart">Upstart overview</Link>
            <a href="/upstart#role-questions">Full role guide and questions</a>
            <Link href="/resume/fullscreen">Résumé</Link>
          </nav>
        </section>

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
