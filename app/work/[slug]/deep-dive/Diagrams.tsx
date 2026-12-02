import type { CSSProperties } from "react";
import type { SystemDiagrams } from "@/content/system-deep-dives/types";
import styles from "./diagrams.module.css";

const directions = {
  in: { symbol: "↑", label: "Sends to" },
  out: { symbol: "↓", label: "Receives from" },
  both: { symbol: "↕", label: "Exchanges with" }
};

export function ArchitectureDiagram({ diagram }: { diagram: SystemDiagrams["architecture"] }) {
  return (
    <figure className={styles.diagram} aria-labelledby="component-map-title">
      <h3 id="component-map-title" className={styles.title}>Component map</h3>
      <div className={styles.hub}>
        <strong>{diagram.hub}</strong>
        <p>{diagram.description}</p>
      </div>
      <ul className={styles.connections} role="list">
        {diagram.branches.map(({ node, relation, direction }) => (
          <li key={node}>
            <span className={styles.connector} aria-hidden="true">
              <span>{directions[direction].symbol}</span>
            </span>
            <div className={styles.node}>
              <strong>{node}</strong>
              <span className={styles.srOnly}>{directions[direction].label} {diagram.hub}. </span>
              <p>{relation}</p>
            </div>
          </li>
        ))}
      </ul>
      <figcaption>{diagram.caption}</figcaption>
    </figure>
  );
}

const messageKinds = { request: "Request", response: "Response", event: "Event or handoff" };

export function SequenceDiagram({ diagram }: { diagram: SystemDiagrams["sequence"] }) {
  return (
    <figure className={styles.diagram} aria-labelledby="sequence-map-title">
      <h3 id="sequence-map-title" className={styles.title}>Sequence diagram</h3>
      <ul className={styles.actors} aria-hidden="true">
        {diagram.actors.map((actor) => <li key={actor}>{actor}</li>)}
      </ul>
      <ol className={styles.messages} role="list">
        {diagram.messages.map(({ from, to, label, kind }) => {
          const start = diagram.actors.indexOf(from);
          const end = diagram.actors.indexOf(to);
          if (start < 0 || end < 0 || start === end) throw new Error(`Invalid diagram step: ${label}`);

          const laneWidth = 100 / diagram.actors.length;
          const position = {
            "--message-start": `${(Math.min(start, end) + 0.5) * laneWidth}%`,
            "--message-length": `${Math.abs(end - start) * laneWidth}%`
          } as CSSProperties;

          return (
            <li key={`${from}-${to}-${label}`} className={styles.message} data-kind={kind} data-direction={start < end ? "right" : "left"} style={position}>
              <span className={styles.route}>{from} <span aria-hidden="true">→</span><span className={styles.srOnly}> to </span> {to} <span>· {messageKinds[kind]}</span></span>
              <span className={styles.signal}>{label}</span>
            </li>
          );
        })}
      </ol>
      <ul className={styles.legend} aria-label="Sequence legend">
        {Object.entries(messageKinds).map(([kind, label]) => (
          <li key={kind} data-kind={kind}><span aria-hidden="true" />{label}</li>
        ))}
      </ul>
      <figcaption>{diagram.caption}</figcaption>
    </figure>
  );
}

export function FailureDiagram({ diagram }: { diagram: SystemDiagrams["failure"] }) {
  return (
    <figure className={styles.diagram} aria-labelledby="failure-map-title">
      <h3 id="failure-map-title" className={styles.title}>{diagram.title}</h3>
      <div className={styles.hub}><strong>{diagram.trigger}</strong></div>
      <ul className={`${styles.connections} ${styles.failureBranches}`} role="list">
        {diagram.branches.map(({ condition, result }) => (
          <li key={condition}>
            <span className={styles.connector} aria-hidden="true"><span>↓</span></span>
            <div className={styles.node}>
              <strong>{condition}</strong>
              <p>{result}</p>
            </div>
          </li>
        ))}
      </ul>
      <figcaption>{diagram.caption}</figcaption>
    </figure>
  );
}
