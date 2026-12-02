import type { InfrastructureMap } from "@/content/system-deep-dives/types";
import styles from "./infrastructure-diagram.module.css";

const layerNames = {
  traffic: "Traffic and servers",
  cache: "Caching",
  data: "Databases and sharding",
  events: "Events and queues"
};

export default function InfrastructureDiagram({ diagram }: { diagram: InfrastructureMap }) {
  return (
    <figure className={styles.diagram} aria-labelledby="infrastructure-map-title">
      <header className={styles.header}>
        <h3 id="infrastructure-map-title">Infrastructure map</h3>
        <ul className={styles.legend} role="list" aria-label="Infrastructure map legend">
          <li><span aria-hidden="true" />Documented flow</li>
          <li><span aria-hidden="true" />Design option</li>
        </ul>
      </header>

      <ol className={styles.flow} role="list" aria-label="Workflow and infrastructure placement">
        {diagram.stages.map((stage, index) => {
          const layers = diagram.layers.filter((layer) => layer.stage === index);

          return (
            <li key={stage.name} className={styles.stage}>
              <div className={styles.node}>
                <span className={styles.number} aria-hidden="true">0{index + 1}</span>
                <h4>{stage.name}</h4>
                <p>{stage.detail}</p>
                {stage.technology ? <strong className={styles.technology}>{stage.technology}</strong> : null}
              </div>
              {stage.next ? (
                <div className={styles.edge}>
                  <span>{stage.next}<span className={styles.srOnly}> to {diagram.stages[index + 1]?.name}</span></span>
                  <span className={styles.arrow} aria-hidden="true" />
                </div>
              ) : null}
              {layers.length > 0 ? (
                <ul className={styles.branches} role="list" aria-label={`Design options at ${stage.name}`}>
                  {layers.map(({ kind, option }) => (
                    <li key={kind} className={styles.branch}>
                      <span>{layerNames[kind]}</span>
                      <strong>{option.name}</strong>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ol>

      <div className={styles.evidence}>
        <h4>What the evidence supports</h4>
        <div className={styles.layers}>
          {diagram.layers.map(({ kind, known, unknown, option }) => (
            <div key={kind} className={styles.layer}>
              <h5>{layerNames[kind]}</h5>
              <dl>
                <dt>Documented</dt>
                <dd>{known}</dd>
                <dt>Unknown</dt>
                <dd>{unknown}</dd>
                <dt>Design option</dt>
                <dd>{option.detail}</dd>
              </dl>
            </div>
          ))}
        </div>
      </div>
      <figcaption>Solid arrows trace the workflow at a conceptual level. Dashed branches show hypothetical placement at scale.</figcaption>
    </figure>
  );
}
