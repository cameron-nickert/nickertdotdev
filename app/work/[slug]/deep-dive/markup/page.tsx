import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSystemDeepDives } from "@/lib/system-deep-dives";
import MarkupWorkspace from "./MarkupWorkspace";
import styles from "./markup.module.css";

type PageProps = { params: Promise<{ slug: string }> };
const projects = getSystemDeepDives();

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((entry) => entry.slug === slug);
  if (!project) notFound();
  return {
    title: `Live Markup · ${project.title}`,
    alternates: { canonical: `${project.href}/markup` },
    robots: { index: false, follow: false }
  };
}

export default async function MarkupPage({ params }: PageProps) {
  const { slug } = await params;
  const project = projects.find((entry) => entry.slug === slug);
  if (!project) notFound();

  return (
    <main id="main-content" className={`main ${styles.workspace}`} tabIndex={-1}>
      <div className={styles.shell}>
        <header className={styles.heading}>
          <div>
            <p className="eyebrow">Live markup</p>
            <h1>{project.title}</h1>
          </div>
          <Link className="text-link" href={project.href}>Back to deep dive</Link>
        </header>
        <MarkupWorkspace project={project.slug} diagrams={project.diagrams} />
      </div>
    </main>
  );
}
