import Link from "next/link";
import { merchantCues } from "@/content/system-deep-dives/interview-merchant";
import { paymentCues } from "@/content/system-deep-dives/interview-payments";
import { interviewReflections } from "@/content/system-deep-dives/interview-reflections";
import { getSystemDeepDives } from "@/lib/system-deep-dives";
import styles from "./interview-sheet.module.css";

const choices = [
  {
    slug: "payment-methods-rollout-refund-api-ppp",
    label: "Refund API",
    prompt: "Start here · Shared API and rollout"
  },
  {
    slug: "mb-way-bizum",
    label: "Bizum",
    prompt: "Partner onboarding and product"
  },
  {
    slug: "hold-for-review",
    label: "Hold for Review",
    prompt: "Lifecycle and reliability"
  },
  {
    slug: "shopify-payments-card-present-gateway",
    label: "POS Gateway",
    prompt: "External provider integration"
  }
] as const;

const deepDives = getSystemDeepDives();
const cues = { ...merchantCues, ...paymentCues };
const stories = choices.map((choice) => {
  const project = deepDives.find(({ slug }) => slug === choice.slug);
  const cue = cues[choice.slug];
  if (!project || !cue) throw new Error(`Missing interview story: ${choice.slug}`);

  return { ...choice, project, cue, reflection: interviewReflections[choice.slug], id: `interview-${choice.slug}` };
});

const runtimeLabels = {
  documented: "Documented",
  platform: "Platform context",
  unverified: "Deployment unverified"
};

export default function InterviewSheet() {
  return (
    <section id="tldr" className={styles.sheet} aria-labelledby="interview-sheet-title">
      <header className={styles.header}>
        <h1 id="interview-sheet-title">Interview cheat sheet</h1>
        <nav className={styles.links} aria-label="Upstart interview resources">
          <a href="#refund-walkthrough">Refund walkthrough <span aria-hidden="true">↓</span></a>
          <a href="#values">Core values <span aria-hidden="true">↓</span></a>
          <a href="#opening">Intro and pacing <span aria-hidden="true">↓</span></a>
          <a href="#ask">Questions to ask <span aria-hidden="true">↓</span></a>
          <Link href="/upstart">Upstart portfolio <span aria-hidden="true">↗</span></Link>
          <a href="/upstart#role-questions">Full role questions <span aria-hidden="true">↗</span></a>
        </nav>
        <p className={styles.recommendation}>
          If you have one story, lead with <strong>Refund API</strong>. If there’s time for two, pair it with <strong>Bizum</strong> to show how a shared platform feels to the person setting it up.
        </p>
      </header>

      <nav id="interview-story-picker" className={styles.picker} aria-label="Choose an interview story" tabIndex={-1}>
        <ul>
          {stories.map(({ id, label, prompt }) => (
            <li key={id}>
              <a href={`#${id}`}>
                <strong>{label} <span aria-hidden="true">↓</span></strong>
                <span>{prompt}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className={styles.stories}>
        {stories.map(({ id, project, cue, reflection }) => (
          <article key={id} id={id} tabIndex={-1} className={styles.story} aria-labelledby={`${id}-title`}>
            <header className={styles.storyHeader}>
              <h2 id={`${id}-title`}>{project.title}</h2>
              <div className={styles.links}>
                <Link href={`${project.href}?from=round1#architecture`} aria-label={`Architecture diagram for ${project.title}`} prefetch={false}>
                  Architecture <span aria-hidden="true">↗</span>
                </Link>
                <Link href={`${project.href}?from=round1#presentation`} aria-label={`Sequence for ${project.title}`} prefetch={false}>
                  Sequence <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </header>

            <dl className={styles.cues}>
              <div className={styles.opening}><dt>Opening</dt><dd>{cue.opening}</dd></div>
              <div><dt>Decision</dt><dd>{cue.decision}</dd></div>
              <div><dt>My contribution</dt><dd>{cue.ownership}</dd></div>
              <div><dt>Outcome</dt><dd>{cue.impact}</dd></div>
              <div>
                <dt>Flow</dt>
                <dd>
                  <ol className={styles.flow}>
                    {cue.flow.map((step) => <li key={step}>{step}</li>)}
                  </ol>
                </dd>
              </div>
              <div>
                <dt>If asked</dt>
                <dd><strong>{cue.followUp.question}</strong><p>{cue.followUp.answer}</p></dd>
              </div>
              <div className={styles.scope}><dt>Evidence scope</dt><dd>{cue.limit}</dd></div>
            </dl>

            <details className={styles.runtime}>
              <summary>Data model, alternatives and hindsight</summary>
              <dl>
                <div><dt>Data model</dt><dd>{reflection.model}</dd></div>
                <div><dt>Alternative and cost</dt><dd>{reflection.alternative}</dd></div>
                <div><dt>What became clear</dt><dd>{reflection.learned}</dd></div>
                <div><dt>What I’d change today</dt><dd>{reflection.improve}</dd></div>
              </dl>
            </details>
            <details className={styles.runtime}>
              <summary>Runtime and trade-offs</summary>
              <h3>Runtime</h3>
              <dl>
                {project.diagrams.implementation.runtime.map(({ title, detail, status }) => (
                  <div key={title}>
                    <dt>{title} <span>{runtimeLabels[status]}</span></dt>
                    <dd>{detail}</dd>
                  </div>
                ))}
              </dl>
              <h3>Trade-offs</h3>
              <dl>
                {project.diagrams.implementation.decisions.map(({ title, detail }) => (
                  <div key={title}><dt>{title}</dt><dd>{detail}</dd></div>
                ))}
              </dl>
            </details>

            <footer className={styles.storyFooter}>
              <a href="#interview-story-picker">Story picker <span aria-hidden="true">↑</span></a>
            </footer>
          </article>
        ))}
      </div>
    </section>
  );
}
