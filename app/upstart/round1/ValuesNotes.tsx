import styles from "./rubric.module.css";

const values = [
  {
    title: "Every second counts",
    story: "Hold for Review",
    slug: "hold-for-review",
    cue: "When the review workflow started to need its own recovery logic, we reused the existing capture flow. That let us focus on placing and releasing holds."
  },
  {
    title: "Do the right thing even when it’s hard",
    story: "Refund API",
    slug: "payment-methods-rollout-refund-api-ppp",
    cue: "I kept both refund handlers during migration. Each refund kept its original handler for retries and callbacks, even if we rolled back new traffic."
  },
  {
    title: "Make clever use of numbers",
    story: "Refund API",
    slug: "payment-methods-rollout-refund-api-ppp",
    cue: "I added retry monitoring and led the phased rollout. By the end, 100% of eligible new third-party refunds used the shared path."
  },
  {
    title: "Be smart but know you might be wrong",
    story: "Bizum",
    slug: "mb-way-bizum",
    cue: "We reused the merchant form. Walking through setup in testing showed me the required ID was easy to miss, and the checklist could still ask for it after the merchant saved it."
  },
  {
    title: "Don’t assume it can’t be done",
    story: "POS Gateway",
    slug: "shopify-payments-card-present-gateway",
    cue: "I split starting a payment from continuing it. After a PIN prompt, the register could resume the same charge through the original processor."
  }
];

export default function ValuesNotes() {
  return (
    <section id="values" className={styles.section} aria-labelledby="values-title">
      <header className={styles.head}>
        <h2 id="values-title">Upstart values</h2>
        <a href="https://careers.upstart.com/blogs/upstartblog/a-day-in-the-life-at-upstart-coding-the-future-of-credit">Upstart Careers <span aria-hidden="true">↑</span></a>
      </header>
      <div className={styles.grid}>
        {values.map(({ title, story, slug, cue }) => (
          <article key={title} className={styles.item}>
            <h3>{title}</h3>
            <p>{cue}</p>
            <div className={styles.links}>
              <a href={`#interview-${slug}`}>{story} <span aria-hidden="true">↑</span></a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
