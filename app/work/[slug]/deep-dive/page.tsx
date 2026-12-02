import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import OrganizationMark from "@/components/OrganizationMark";
import PublicProjectLinks from "@/components/PublicProjectLinks";
import { getSystemDeepDives } from "@/lib/system-deep-dives";
import { ArchitectureDiagram, FailureDiagram, SequenceDiagram } from "./Diagrams";
import FlowPresentation from "./FlowPresentation";
import InfrastructureDiagram from "./InfrastructureDiagram";
import styles from "./deep-dive.module.css";

type PageProps = { params: Promise<{ slug: string }> };

const deepDives = getSystemDeepDives();
const sections = [
  ["presentation", "Flow presentation"],
  ["architecture", "Architecture"],
  ["walkthrough", "Walkthrough"],
  ["contributions", "My contributions"],
  ["trade-offs", "Decisions and trade-offs"],
  ["scale", "Infrastructure and scale"],
  ["failure-modes", "Failure modes"],
  ["outcome", "Validation and impact"],
  ["discussion", "Discussion"]
] as const;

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
        <header className={`panel angled-panel ${styles.hero}`}>
          <p className="eyebrow organization-byline">
            {project.organization ? <OrganizationMark organization={project.organization} /> : null}
            {project.organization ? `${project.organization} · ` : ""}Systems Design · {project.timeframe}
          </p>
          <h1 className="headline">{project.title}</h1>
          <p className="lead">{project.focus}</p>
          <dl className={styles.scope}>
            <dt>Problem and constraints</dt>
            <dd>{project.constraint}</dd>
          </dl>
          <div className={styles.links}>
            <Link className="text-link" href={`${project.href}/markup`}>Open live markup</Link>
            <a className="text-link" href="#presentation">Present the flow</a>
            <a className="text-link" href="#scale">Infrastructure diagram</a>
            <a className="text-link" href="#outcome">See the impact</a>
            <Link className="text-link" href={project.projectHref}>{project.projectLabel}</Link>
            <Link className="text-link" href="/work/all">All projects</Link>
          </div>
        </header>

        <div className={styles.layout}>
          <nav className={`panel ${styles.index}`} aria-label="On this page">
            <p className="eyebrow">On this page</p>
            <ul>
              {sections.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}
            </ul>
          </nav>

          <div className={styles.reading}>
            <section id="presentation" className={`panel ${styles.panel}`} aria-labelledby="presentation-title">
              <h2 id="presentation-title" className="section-title">Flow presentation</h2>
              <FlowPresentation
                title={project.title}
                operation={project.operation.title}
                opening={project.focus}
                outcome={project.outcome}
                sequence={project.diagrams.sequence}
              />
              <p className={styles.annotation}>{project.diagrams.sequence.caption}</p>
            </section>

            <section id="architecture" className={`panel ${styles.panel}`} aria-labelledby="architecture-title">
              <h2 id="architecture-title" className="section-title">Architecture and data</h2>
              <ArchitectureDiagram diagram={project.diagrams.architecture} />
              <Link className="text-link" href={`${project.href}/markup#board=architecture`}>Mark up this map</Link>
              <dl className={styles.components}>
                {project.components.map(({ name, responsibility, state }) => (
                  <div key={name} className={styles.component}>
                    <dt>{name}</dt>
                    <dd>{responsibility}</dd>
                    <dd className={styles.state}><strong>State or output.</strong> {state}</dd>
                  </div>
                ))}
              </dl>
              <ul className="tag-list" aria-label="Relevant technologies and systems">
                {project.technologies.map((technology) => <li className="tag" key={technology}>{technology}</li>)}
              </ul>
              <h3 className={styles.contractHeading}>Interface and state boundaries</h3>
              <dl className={styles.results}>
                {project.interfaces.map(({ name, exchange }) => (
                  <div key={name}><dt>{name}</dt><dd>{exchange}</dd></div>
                ))}
              </dl>
            </section>

            <section id="walkthrough" className={`panel ${styles.panel}`} aria-labelledby="walkthrough-title">
              <h2 id="walkthrough-title" className="section-title">One transaction</h2>
              <p className={styles.annotation}>{project.operation.title}</p>
              <SequenceDiagram diagram={project.diagrams.sequence} />
              <Link className="text-link" href={`${project.href}/markup#board=sequence`}>Mark up this sequence</Link>
              <ol className={styles.flow} role="list">
                {project.operation.steps.map(({ label, detail }, index) => (
                  <li key={label}>
                    <span className={styles.stepNumber} aria-hidden="true">{index + 1}</span>
                    <h3>{label}</h3>
                    <p>{detail}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section id="contributions" className={`panel ${styles.panel}`} aria-labelledby="contributions-title">
              <h2 id="contributions-title" className="section-title">My contributions</h2>
              <ul className={`resume-list ${styles.ownership}`}>
                {project.ownership.map((contribution) => <li key={contribution}>{contribution}</li>)}
              </ul>
            </section>

            <section id="trade-offs" className={`panel ${styles.panel}`} aria-labelledby="trade-offs-title">
              <h2 id="trade-offs-title" className="section-title">Decisions and trade-offs</h2>
              <div className={styles.entries}>
                {project.decisions.map(({ title, choice, tradeoff }) => (
                  <div key={title}>
                    <h3>{title}</h3>
                    <p>{choice}</p>
                    <p className={styles.annotation}><strong>Trade-off.</strong> {tradeoff}</p>
                  </div>
                ))}
              </div>
            </section>

            <section id="scale" className={`panel ${styles.panel}`} aria-labelledby="scale-title">
              <h2 id="scale-title" className="section-title">Infrastructure and scale</h2>
              <Link className="text-link" href={`${project.href}/markup#board=infrastructure`}>Open infrastructure whiteboard</Link>
              <InfrastructureDiagram diagram={project.diagrams.infrastructure} />
              <div className={styles.implemented}>
                <h3>What we used</h3>
                <p>{project.scale.implemented}</p>
              </div>
              <details className={`${styles.discussion} ${styles.contractHeading}`}>
                <summary>More scaling considerations</summary>
                <dl className={styles.scaleChoices}>
                  {project.scale.considerations.map(({ name, detail }) => (
                    <div key={name} className={styles.component}><dt>{name}</dt><dd>{detail}</dd></div>
                  ))}
                </dl>
              </details>
            </section>

            <section id="failure-modes" className={`panel ${styles.panel}`} aria-labelledby="failure-modes-title">
              <h2 id="failure-modes-title" className="section-title">Failure modes</h2>
              <FailureDiagram diagram={project.diagrams.failure} />
              <Link className="text-link" href={`${project.href}/markup#board=failure`}>Mark up these failure paths</Link>
              <div className={styles.entries}>
                {project.edgeCases.map(({ title, response }) => (
                  <div key={title}>
                    <h3>{title}</h3>
                    <p>{response}</p>
                  </div>
                ))}
              </div>
            </section>

            <section id="outcome" className={`panel ${styles.panel}`} aria-labelledby="outcome-title">
              <h2 id="outcome-title" className="section-title">Validation and impact</h2>
              <dl className={styles.impactMetrics} aria-label="Documented project scale">
                {project.reach.indicators.map(({ value, label, context }) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd><strong className={styles.metricValue}>{value}</strong><span>{context}</span></dd>
                  </div>
                ))}
              </dl>
              <dl className={styles.results}>
                <div><dt>Who it affects</dt><dd>{project.reach.audience}</dd></div>
                <div><dt>How we validated it</dt><dd>{project.validation}</dd></div>
                <div><dt>What changed</dt><dd>{project.outcome}</dd></div>
                <div><dt>What I’d revisit</dt><dd>{project.lesson}</dd></div>
              </dl>
              <p className={styles.measurement}><strong>Measurement scope.</strong> {project.reach.evidence}</p>
            </section>

            <section id="discussion" className={`panel ${styles.panel}`} aria-labelledby="discussion-title">
              <h2 id="discussion-title" className="section-title">Discussion</h2>
              {project.discussion.map(({ question, cue }) => (
                <details key={question} className={styles.discussion}>
                  <summary>{question}</summary>
                  <p>{cue}</p>
                </details>
              ))}
            </section>

            {project.references.length > 0 ? (
              <section className={`panel ${styles.panel}`} aria-labelledby="references-title">
                <h2 id="references-title" className="section-title">Further reading</h2>
                <PublicProjectLinks links={project.references} />
              </section>
            ) : null}
          </div>
        </div>

        <nav className={`panel ${styles.related}`} aria-labelledby="related-title">
          <h2 id="related-title" className="section-title">More systems design</h2>
          <ul>
            {deepDives.filter((dive) => dive.slug !== slug).map((dive) => (
              <li key={dive.slug}><Link className="text-link" href={dive.href}>{dive.title}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
    </main>
  );
}
