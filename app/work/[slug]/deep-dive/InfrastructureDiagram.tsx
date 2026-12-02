import type { ImplementationMap, InfrastructureMap } from "@/content/system-deep-dives/types";
import styles from "./infrastructure-diagram.module.css";

const runtimeStatus = {
  documented: "Documented",
  platform: "Platform context",
  unverified: "Deployment unverified"
};

type Props = {
  diagram: InfrastructureMap;
  implementation: ImplementationMap;
  showScaleOptions: boolean;
};

export default function InfrastructureDiagram({ diagram, implementation, showScaleOptions }: Props) {
  return (
    <figure className={styles.diagram} aria-label="System architecture">
      <figcaption className={styles.legend}>
        <span><i className={styles.documented} aria-hidden="true" />Documented flow</span>
        {showScaleOptions ? <span><i className={styles.hypothetical} aria-hidden="true" />Hypothetical scale options</span> : null}
      </figcaption>

      <ol className={styles.flow} data-options={showScaleOptions} role="list" aria-label="Components and data flow">
        {diagram.stages.map((stage, index) => {
          const boundaries = implementation.boundaries.filter((boundary) => boundary.stage === index);
          const options = showScaleOptions ? diagram.layers.filter((layer) => layer.stage === index) : [];
          const nextStage = diagram.stages[index + 1];

          return (
            <li key={stage.name} className={styles.stage}>
              <div className={styles.node}>
                <strong className={styles.nodeTitle}>{stage.name}</strong>
                <p>{stage.detail}</p>
                {stage.technology ? <span className={styles.technology}>{stage.technology}</span> : null}
                {boundaries.length ? (
                  <ul className={styles.boundaries} role="list" aria-label={`Implementation at ${stage.name}`}>
                    {boundaries.map(({ title, technology, detail }) => (
                      <li key={title}>
                        <details className={styles.boundary}>
                          <summary>
                            {title}
                            {technology && technology !== stage.technology ? <span className={styles.boundaryTechnology}>{technology}</span> : null}
                          </summary>
                          <p>{detail}</p>
                        </details>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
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
              {stage.next && nextStage ? (
                <div className={styles.edge}>
                  <span>{stage.next}<span className={styles.srOnly}> to {nextStage.name}</span></span>
                  <span className={styles.arrow} aria-hidden="true" />
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>

      <section className={styles.runtime} aria-label="Runtime and dependencies">
        <h3>Runtime and dependencies</h3>
        <dl className={styles.runtimeGrid}>
          {implementation.runtime.map(({ title, detail, status }) => (
            <div key={title} className={styles.runtimeCard} data-status={status}>
              <dt><span className={styles.runtimeStatus}>{runtimeStatus[status]}</span>{title}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>

        <details className={styles.platformReference}>
          <summary>Shopify deployment reference · load balancers and MySQL shards</summary>
          <ol aria-label="Historical Shopify shop-web request path">
            <li>Shop web request</li>
            <li>Shop-aware load balancer</li>
            <li>Application pod and MySQL shard</li>
          </ol>
          <p>This is Shopify’s 2021 description of its shop-web platform. Payment service routing, replicas, shard assignments, and fleet sizes are unverified for this project.</p>
          <p className={styles.platformLinks}>
            <a href="https://shopify.engineering/mysql-database-shard-balancing-terabyte-scale">Load balancing and shards</a>
            <a href="https://shopify.engineering/five-common-data-stores-usage">Search and cache technologies</a>
            <a href="https://shopify.engineering/high-availability-background-jobs">Rails jobs and workers</a>
            <a href="https://shopify.engineering/e-commerce-at-scale-inside-shopifys-tech-stack">Published Shopify stack</a>
          </p>
        </details>
      </section>

      <div className={styles.implementation}>
        <h3>Implementation choices</h3>
        <dl className={styles.choices}>
          {implementation.decisions.map(({ title, detail }) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
        <dl className={styles.scope}>
          <div>
            <dt>Platform scope</dt>
            <dd>{implementation.platformScope}</dd>
          </div>
          <div>
            <dt>Evidence limits</dt>
            <dd>{implementation.limits}</dd>
          </div>
        </dl>
      </div>
    </figure>
  );
}
