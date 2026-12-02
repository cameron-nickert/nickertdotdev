import Link from "next/link";
import styles from "./rubric.module.css";

const diagram = "/work/payment-methods-rollout-refund-api-ppp/deep-dive?from=round1";

export default function RefundWalkthrough() {
  return (
    <section id="refund-walkthrough" className={styles.section} aria-labelledby="refund-walkthrough-title">
      <header className={styles.head}>
        <h2 id="refund-walkthrough-title">Walk through the Unified Refund API</h2>
        <nav className={styles.links} aria-label="Refund walkthrough diagrams">
          <Link href={`${diagram}#architecture`}>Architecture</Link>
          <Link href={`${diagram}#presentation`}>Sequence</Link>
          <a href="#values">Values examples</a>
          <a href="#tldr">Story picker</a>
        </nav>
      </header>
      <p className={styles.lead}>
        “A merchant could already refund a customer from the order screen. Behind that button, each provider integration handled retries differently. I led the migration to a shared refund flow for eligible third-party payments. The hard part was keeping the order balance correct when the app reported success before our original request returned.”
      </p>

      <h3>Trace one partial refund</h3>
      <ol className={styles.flow}>
        <li><strong>Check the amount.</strong> Say a customer paid $100, got $20 back and has another $10 pending. The merchant can request up to $70. Counting pending refunds keeps that $10 from being promised twice.</li>
        <li><strong>Record the operation.</strong> We check the charge and currency. Before calling the payments app, we persist a refund attempt against the charge and associate an order transaction with it. The attempt gives retries a stable ID. The order transaction carries the status the merchant sees.</li>
        <li><strong>Follow the two replies.</strong> We send the ID and amount over HTTP. A 201 means the app received the request. The app reports success or rejection through GraphQL and can do so before the 201 arrives. Until the outcome is known, the refund can stay pending.</li>
        <li><strong>Finish the order.</strong> The provider moves the money. We apply its result to the same transaction. On success, order accounting applies any adjustment still owed for that transaction.</li>
      </ol>

      <div className={styles.grid}>
        <article className={styles.item}>
          <h3>Why keep two handlers?</h3>
          <p>I could have checked the rollout setting on every callback. The risk was that a rollback could send an in-flight refund to a handler that had never seen it. I routed callbacks and retries to the handler that started the attempt. A rollback redirected new refunds. We maintained both paths while existing refunds finished.</p>
        </article>
        <article className={styles.item}>
          <h3>What was hardest to reason about?</h3>
          <p>A fast success callback arrived while the order workflow was calculating the balance. Both that workflow and the completion job could post the same adjustment. I changed the check to ask how much was still owed on that migrated transaction. If the order had already accounted for it, the job had nothing to post.</p>
        </article>
        <article className={styles.item}>
          <h3>What did I own?</h3>
          <p>I helped design the shared flow, implemented refund persistence, changed callback and retry routing, added monitoring, and led the third-party rollout. The external payments app handled the movement of money.</p>
        </article>
        <article className={styles.item}>
          <h3>How did it end?</h3>
          <p>By rollout completion, 100% of eligible new third-party refunds used the shared path. If I led this again, I’d make an early-callback scenario a rollout gate and check the provider outcome, merchant-visible status and order balance together.</p>
        </article>
      </div>

      <h3>If the interviewer pushes further</h3>
      <details className={styles.item}>
        <summary>What if every reply is lost?</summary>
        <p>I’d treat the financial result as unknown. A permitted resend reuses the attempt’s ID under the provider’s retry contract. If retries run out, I’d seek confirmation from the provider before issuing another refund.</p>
      </details>
      <details className={styles.item}>
        <summary>Does a second click have the same protection as a retry?</summary>
        <p>A delivery retry reopens the existing attempt. A fresh merchant submission can have its own ID. For requests from the order screen, the balance check accounts for earlier pending and successful refunds.</p>
      </details>
      <details className={styles.item}>
        <summary>Why fix the race in order accounting?</summary>
        <p>Delaying the callback would still depend on timing. Checking the adjustment owed let either path finish first. The cost was keeping payment completion dependent on the order transaction’s accounting state.</p>
      </details>
    </section>
  );
}
