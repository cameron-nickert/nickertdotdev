import type { Metadata } from "next";
import InterviewSheet from "./InterviewSheet";
import RefundWalkthrough from "./RefundWalkthrough";
import ValuesNotes from "./ValuesNotes";
import notes from "./round-one.module.css";
import Link from "next/link";
import OrganizationMark from "@/components/OrganizationMark";
import { merchantCues } from "@/content/system-deep-dives/interview-merchant";
import { paymentCues } from "@/content/system-deep-dives/interview-payments";
import { interviewReflections } from "@/content/system-deep-dives/interview-reflections";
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
const cues = { ...paymentCues, ...merchantCues };
const projects = systems.map(({ slug }) => {
  const project = deepDives.find((dive) => dive.slug === slug);
  if (!project) throw new Error(`Missing portfolio project: ${slug}`);
  if (!Object.hasOwn(interviewReflections, slug)) throw new Error(`Missing reflection: ${slug}`);
  const key = slug as keyof typeof interviewReflections;
  return { ...project, reflection: interviewReflections[key], probe: cues[key].followUp };
});

export default function RoundOnePage() {
  return (
    <main id="main-content" className={`main ${styles.page}`} tabIndex={-1}>
      <div className={`container ${styles.shell} ${notes.shell}`}>
        <InterviewSheet />
        <details className={notes.drawer}>
          <summary>What to ask the team</summary>
          <div id="ask" className={notes.inside}>
            <ul>
              <li>On your last lender launch, what still needed custom engineering?</li>
              <li>What would you want me to own in my first 90 days?</li>
              <li>Thinking about last week, where did your engineering time go?</li>
            </ul>
            <a href="/upstart#role-questions">Full role questions ↗</a>
          </div>
        </details>
        <details className={notes.drawer}>
          <summary>Core values · one example each</summary>
          <ValuesNotes />
        </details>
        <details className={notes.drawer}>
          <summary>My introduction and why Upstart</summary>
          <div id="opening" className={notes.inside}>
            <p>I’m a senior engineer on Shopify’s Payments Platform. I led a third-party refund migration and helped merchants set up local payment methods. I like owning both the API and what happens to the person using it.</p>
            <p><strong>Why White Label?</strong> I’d like to bring that experience to lender onboarding: what can every lender share, and what needs to vary?</p>
          </div>
        </details>
        <details className={notes.drawer}>
          <summary>Refund follow-ups and worked example</summary>
          <RefundWalkthrough />
        </details>
        <details className={notes.drawer}>
          <summary>Project one-pagers</summary>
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
                <details className={styles.roleQuestion}>
                  <summary><strong>Model, failure case and hindsight</strong></summary>
                  <div>
                    <p><strong>Data model.</strong> {project.reflection.model}</p>
                    <p><strong>Alternative.</strong> {project.reflection.alternative}</p>
                    <p><strong>{project.probe.question}</strong> {project.probe.answer}</p>
                    <p><strong>What I learned.</strong> {project.reflection.learned}</p>
                    <p><strong>Next time.</strong> {project.reflection.improve}</p>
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

        </details>
      </div>
    </main>
  );
}
