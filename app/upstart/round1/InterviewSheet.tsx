"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { glanceCues } from "@/content/system-deep-dives/glance-cues";
import styles from "./interview-sheet.module.css";

const choices = [
  { slug: "payment-methods-rollout-refund-api-ppp", label: "Refund API" },
  { slug: "mb-way-bizum", label: "Bizum" },
  { slug: "hold-for-review", label: "Hold for Review" },
  { slug: "shopify-payments-card-present-gateway", label: "POS Gateway" }
] as const;

const defaultChoice = () => choices[0];

function choiceFromLocation() {
  const hash = window.location.hash;
  return choices.find(({ slug }) => hash === `#interview-${slug}` || hash === `#${slug}`) ?? defaultChoice();
}

function watchLocation(update: () => void) {
  window.addEventListener("hashchange", update);
  window.addEventListener("popstate", update);
  return () => {
    window.removeEventListener("hashchange", update);
    window.removeEventListener("popstate", update);
  };
}

export default function InterviewSheet() {
  const active = useSyncExternalStore(watchLocation, choiceFromLocation, defaultChoice);
  const cue = glanceCues[active.slug];
  const deepDive = `/work/${active.slug}/deep-dive?from=round1`;

  return (
    <section id="tldr" className={styles.sheet} aria-labelledby="interview-sheet-title">
      <h1 id="interview-sheet-title">Interview cheat sheet</h1>
      <div id="refund-walkthrough" className={styles.controls}>
        <nav id="interview-story-picker" aria-label="Choose an interview story" className={styles.picker}>
          {choices.map(({ label, slug }) => (
            <a
              key={slug}
              id={`interview-${slug}`}
              href={`#interview-${slug}`}
              aria-controls="speaking-card"
              aria-current={active.slug === slug ? "location" : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
      </div>

      <article id="speaking-card" className={styles.card} aria-labelledby="speaking-card-title">
        <header className={styles.cardHeader}>
          <h2 id="speaking-card-title">{active.label}</h2>
          <p>{cue.say}</p>
        </header>
        <dl className={styles.cues}>
          <div className={styles.flow}><dt>Flow</dt><dd>{cue.flow}</dd></div>
          <div><dt>My part</dt><dd>{cue.mine}</dd></div>
          <div><dt>Trade-off</dt><dd>{cue.choice}</dd></div>
          <div><dt>Outcome</dt><dd>{cue.result}</dd></div>
          <div><dt>Hindsight</dt><dd>{cue.next}</dd></div>
        </dl>
        <nav className={styles.deepLinks} aria-label={`${active.label} follow-ups`}>
          <Link href={`${deepDive}#architecture`} prefetch={false}>Architecture ↗</Link>
          <Link href={`${deepDive}#presentation`} prefetch={false}>Sequence ↗</Link>
          {active.slug === choices[0].slug && <a href="#refund-detail">Refund walkthrough ↓</a>}
        </nav>
      </article>

      <nav className={styles.resources} aria-label="Upstart interview resources">
        <a href="#opening">Opening</a>
        <a href="#values">Core values</a>
        <a href="#ask">Questions to ask</a>
        <Link href="/upstart">Upstart overview ↗</Link>
        <a href="/upstart#role-questions">Role questions ↗</a>
      </nav>
    </section>
  );
}
