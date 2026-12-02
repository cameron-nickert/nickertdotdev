import type { InfrastructureMap } from "@/content/system-deep-dives/types";
import styles from "./infrastructure-diagram.module.css";

const layerNames = {
  traffic: "Traffic and servers",
  cache: "Caching",
  data: "Databases and sharding",
  events: "Events and queues"
};

type Props = {
  diagram: InfrastructureMap;
  showScaleOptions: boolean;
};

export default function InfrastructureDiagram({ diagram, showScaleOptions }: Props) {
  return (
    <figure className={styles.diagram} aria-label="System architecture">
      <figcaption className={styles.legend}>
        <span><i className={styles.documented} aria-hidden="true" />Documented flow</span>
        {showScaleOptions ? <span><i className={styles.hypothetical} aria-hidden="true" />Hypothetical scale options</span> : null}
      </figcaption>

      <ol className={styles.flow} role="list" aria-label="Components and data flow">
        {diagram.stages.map((stage, index) => {
          const options = showScaleOptions ? diagram.layers.filter((layer) => layer.stage === index) : [];
          const nextStage = diagram.stages[index + 1];

          return (
            <li key={stage.name} className={styles.stage}>
              <div className={styles.node}>
                <strong className={styles.nodeTitle}>{stage.name}</strong>
                <p>{stage.detail}</p>
                {stage.technology ? <span className={styles.technology}>{stage.technology}</span> : null}
              </div>
              {stage.next && nextStage ? (
                <div className={styles.edge}>
                  <span>{stage.next}<span className={styles.srOnly}> to {nextStage.name}</span></span>
                  <span className={styles.arrow} aria-hidden="true" />
                </div>
              ) : null}
              {options.length ? (
                <ul className={styles.branches} role="list" aria-label={`Scale options at ${stage.name}`}>
                  {options.map(({ kind, option }) => (
                    <li key={kind}>
                      <details className={styles.option}>
                        <summary>{option.name}</summary>
                        <p>{option.detail}</p>
                      </details>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ol>

      <details className={styles.evidence}>
        <summary>Technology and evidence limits</summary>
        <dl>
          {diagram.layers.map(({ kind, known, unknown }) => (
            <div key={kind}>
              <dt>{layerNames[kind]}</dt>
              <dd>
                <p>{known}</p>
                <p><strong>Unverified.</strong> {unknown}</p>
              </dd>
            </div>
          ))}
        </dl>
      </details>
    </figure>
  );
}
