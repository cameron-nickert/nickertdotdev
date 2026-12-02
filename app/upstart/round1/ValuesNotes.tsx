import styles from "./round-one.module.css";

const values = [
  ["Every second counts", "Hold for Review", "Reuse the existing capture flow.", "hold-for-review"],
  ["Do the right thing", "Refund API", "Honor in-flight refunds through rollback.", "payment-methods-rollout-refund-api-ppp"],
  ["You might be wrong", "Bizum", "Testing showed a saved ID could still look missing.", "mb-way-bizum"],
  ["Use numbers", "Refund API", "100% of new eligible third-party refunds migrated.", "payment-methods-rollout-refund-api-ppp"],
  ["Don’t assume it can’t be done", "POS", "Resume the original charge after a PIN prompt.", "shopify-payments-card-present-gateway"]
];

export default function ValuesNotes() {
  return (
    <dl id="values" className={styles.values} aria-label="Upstart values and examples">
      {values.map(([value, project, cue, slug]) => (
        <div key={value}><dt>{value}</dt><dd><a href={`#interview-${slug}`}>{project}</a> · {cue}</dd></div>
      ))}
    </dl>
  );
}
