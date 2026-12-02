"use client";

import Link from "next/link";
import { useEffect, useState, type KeyboardEvent } from "react";
import type { ImplementationMap, InfrastructureMap, SystemDeepDive } from "@/content/system-deep-dives/types";
import type { SystemTopology } from "@/content/system-deep-dives/topology";
import FlowPresentation from "./FlowPresentation";
import InfrastructureDiagram from "./InfrastructureDiagram";
import styles from "./deep-dive.module.css";

type View = "sequence" | "architecture";
type Selection = { view: View; scale: boolean; failure: boolean };
type Props = Pick<SystemDeepDive, "operation" | "decision" | "exception"> & {
  title: string;
  slug: string;
  href: string;
  sequence: SystemDeepDive["diagrams"]["sequence"];
  graph: SystemTopology;
  infrastructure: InfrastructureMap;
  implementation: ImplementationMap;
};

const sequenceView: Selection = { view: "sequence", scale: false, failure: false };
const views = [
  { id: "sequence", label: "Sequence" },
  { id: "architecture", label: "Architecture" }
] as const;
const systemAnchors = ["presentation", "walkthrough", "architecture", "scale", "failure-modes"];

function readSelection(hash: string): Selection {
  if (hash === "#architecture" || hash === "#scale") {
    return { view: "architecture", scale: hash === "#scale", failure: false };
  }
  return hash === "#failure-modes" ? { ...sequenceView, failure: true } : sequenceView;
}

export default function SystemWorkspace({ title, slug, href, operation, sequence, infrastructure, graph, implementation, decision, exception }: Props) {
  const [selection, setSelection] = useState(sequenceView);
  const [failureVisits, setFailureVisits] = useState(0);
  const [fromRoundOne, setFromRoundOne] = useState(false);
  const { view, scale, failure } = selection;

  useEffect(() => {
    function syncSelection() {
      setFromRoundOne(new URLSearchParams(window.location.search).get("from") === "round1");
      const hash = window.location.hash;
      if (systemAnchors.includes(hash.slice(1)) || hash === "#system" || !hash) {
        setSelection(readSelection(hash));
      }
    }
    syncSelection();
    window.addEventListener("hashchange", syncSelection);
    window.addEventListener("popstate", syncSelection);
    return () => {
      window.removeEventListener("hashchange", syncSelection);
      window.removeEventListener("popstate", syncSelection);
    };
  }, []);

  function navigate(hash: string) {
    if (window.location.hash !== hash) window.history.pushState(window.history.state, "", hash);
    setSelection(readSelection(hash));
  }

  function selectView(next: View) {
    if (view !== next) navigate(next === "sequence" ? "#presentation" : "#architecture");
  }

  function handleTabs(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const next = {
      ArrowLeft: view === "sequence" ? "architecture" : "sequence",
      ArrowRight: view === "sequence" ? "architecture" : "sequence",
      Home: "sequence",
      End: "architecture"
    } as const;
    const target = next[event.key as keyof typeof next];
    if (!target) return;
    event.preventDefault();
    selectView(target);
    event.currentTarget.querySelector<HTMLButtonElement>(`#system-tab-${target}`)?.focus();
  }

  const board = view === "sequence" ? "sequence" : scale ? "infrastructure" : "topology";
  const markup = `${href}/markup#board=${board}`;

  return (
    <>
      <section id="system" className={`panel ${styles.system}`} aria-labelledby="system-title">
        {systemAnchors.map((id) => <span key={id} id={id} className={styles.anchor} aria-hidden="true" />)}
        <h2 id="system-title" className="section-title">System</h2>
        <div className={styles.workspaceBar}>
          <div className={styles.tabs} role="tablist" aria-label="System diagrams" onKeyDown={handleTabs}>
            {views.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                id={`system-tab-${id}`}
                role="tab"
                aria-controls={`system-panel-${id}`}
                aria-selected={view === id}
                tabIndex={view === id ? 0 : -1}
                onClick={() => selectView(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className={styles.systemActions}>
            {fromRoundOne ? (
              <Link className="text-link" href={`/upstart/round1#interview-${slug}`}>Back to interview notes</Link>
            ) : null}
            {view === "architecture" ? (
              <label className={styles.scaleToggle}>
                <input type="checkbox" checked={scale} onChange={(event) => navigate(event.target.checked ? "#scale" : "#architecture")} />
                Scale options
              </label>
            ) : null}
            <Link className={styles.collaborate} href={markup} prefetch={false}>Draw together</Link>
          </div>
        </div>
        <div id="system-panel-sequence" role="tabpanel" aria-labelledby="system-tab-sequence" hidden={view !== "sequence"}>
          {view === "sequence" ? (
            <FlowPresentation
              key={failure ? failureVisits : "flow"}
              title={title}
              operation={operation}
              sequence={sequence}
              exception={exception}
              initialStep={failure ? exception.step : 1}
            />
          ) : null}
        </div>
        <div id="system-panel-architecture" role="tabpanel" aria-labelledby="system-tab-architecture" hidden={view !== "architecture"}>
          {view === "architecture" ? <InfrastructureDiagram graph={graph} diagram={infrastructure} implementation={implementation} showScaleOptions={scale} /> : null}
        </div>
      </section>
      <section id="trade-offs" className={`panel ${styles.decision}`} aria-labelledby="decision-title">
        <span id="discussion" className={styles.anchor} aria-hidden="true" />
        <p className={styles.label}>Key decision</p>
        <h2 id="decision-title" className="section-title">{decision.title}</h2>
        <p>{decision.detail} {decision.tradeoff}</p>
        <a
          className="text-link"
          href="#failure-modes"
          onClick={() => setFailureVisits((count) => count + 1)}
        >See the failure scenario</a>
      </section>
    </>
  );
}
