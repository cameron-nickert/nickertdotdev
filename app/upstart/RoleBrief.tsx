import styles from "./upstart.module.css";

export const roleUrl = "https://careers.upstart.com/jobs/senior-software-engineer-white-label-platform";
const productUrl = "https://www.upstart.com/lenders/personal-lending-lender-branded/";

const questions = [
  {
    topic: "Team & ownership",
    question: "How does White Label App relate to White Label Platform in the posting?",
    followUp: "Which surfaces does this team own: borrower applications, partner setup, internal operations, or investor tools? Where do adjacent teams take over?",
    signal: "Establish the team’s actual boundaries before going deep on architecture."
  },
  {
    topic: "Product & onboarding",
    question: "What still requires custom engineering when a new lender launches?",
    followUp: "Which repeated work should become configuration, and what differences between partners genuinely need a different flow?",
    signal: "Understand the platform’s next useful abstraction, rather than assuming every difference is a setting."
  },
  {
    topic: "Configuration & safety",
    question: "Who changes partner configuration, and how do changes reach production safely?",
    followUp: "How are changes reviewed, validated, versioned, and rolled back? What prevents a change for one partner from affecting another?",
    signal: "Explore the balance between partner autonomy and reliable financial behavior."
  },
  {
    topic: "Borrower experience",
    question: "Where do borrowers or partner operators get stuck today?",
    followUp: "Is the hardest problem completing an application, understanding a missing requirement, recovering from an interruption, or something else?",
    signal: "Connect service behavior to a visible customer problem."
  },
  {
    topic: "Delivery & operations",
    question: "Which workflows would I own through launch and production support?",
    followUp: "How do engineers work with Product, Pricing, Analytics, and Lending Partnerships? How are partner-specific paths tested and incidents investigated?",
    signal: "Learn what ownership means beyond writing the implementation."
  },
  {
    topic: "Success & priorities",
    question: "What would make the first 90 days successful?",
    followUp: "Which outcome matters most right now: partner launch time, application completion, support effort, operational accuracy, or another measure?",
    signal: "Ask for the team’s priorities and measures; these are possibilities, not known goals."
  }
];

export default function RoleBrief() {
  return (
    <details className={styles.roleBrief} id="role">
      <summary className={styles.roleSummary}>
        <span className={styles.roleLabel}>Role</span>
        <span className={styles.roleSummaryCopy}>
          <strong>White Label App / Platform</strong>
          <span>The product, the engineering work, and questions worth asking</span>
        </span>
        <span className={styles.roleExpand} aria-hidden="true">+</span>
      </summary>
      <div className={styles.roleBody}>
        <header className={styles.roleIntro}>
          <p className={styles.kicker}>Role field guide</p>
          <h2>One shared foundation. Room for each lender.</h2>
          <p>A useful way to think about the opportunity: make a lender’s launch feel like enabling supported capabilities, with fewer one-off implementations to maintain. That is a platform and product problem, extending beyond visual branding.</p>
          <nav className={styles.roleJumpLinks} aria-label="Role guide sections">
            <a href="#role-remit">The remit</a>
            <a href="#role-product">The product</a>
            <a href="#role-engineering">Engineering lens</a>
            <a href="#role-questions">Questions to ask</a>
          </nav>
        </header>

        <section className={styles.roleBlock} id="role-remit" aria-labelledby="role-remit-title">
          <p className={styles.roleSourceLabel}>Posting confirms</p>
          <h3 id="role-remit-title">The remit</h3>
          <p>The White Label Platform team sits in Capital Marketplace and owns the white-label offering. Its direction is reusable, configuration-driven partner onboarding.</p>
          <ul className={styles.roleList}>
            <li><strong>Build across the stack:</strong> partner APIs, services, and interfaces for performance data, operational workflows, and program controls.</li>
            <li><strong>Improve self-service:</strong> the posting also names investor tools and internal business workflows.</li>
            <li><strong>Own quality:</strong> security, availability, performance, testing, and deployment, alongside cross-functional delivery.</li>
          </ul>
          <p className={styles.roleSmall}>The technology examples include Rails, Kotlin, PostgreSQL, React, Next.js, Python, cloud platforms, and event processing. They describe relevant experience, not a confirmed team stack. <a href={roleUrl}>Official job posting ↗</a></p>
          <aside className={styles.roleNote}>
            <strong>Clarify the scope first.</strong>
            <p>The team introduction emphasizes white-label partner experiences; the responsibilities also mention investors. Confirm how “White Label App” maps to this posting and which products the team directly owns.</p>
          </aside>
        </section>

        <section className={styles.roleBlock} id="role-product" aria-labelledby="role-product-title">
          <p className={styles.roleSourceLabel}>Public product context</p>
          <h3 id="role-product-title">What the lender and borrower see</h3>
          <p>Upstart’s lender-branded personal lending product lets a bank or credit union offer a digital lending experience on its own website. The institution retains its identity and controls credit policy and pricing.</p>
          <ol className={styles.roleJourney} aria-label="Publicly described borrower journey">
            <li><span>01</span><strong>Apply</strong><small>Mobile-friendly, lender-branded application</small></li>
            <li><span>02</span><strong>Decision</strong><small>Assessment within the lender’s credit criteria</small></li>
            <li><span>03</span><strong>Verify</strong><small>Application checks and supporting documents</small></li>
            <li><span>04</span><strong>Close</strong><small>Digital signing and closing</small></li>
          </ol>
          <p className={styles.roleSmall}>Lender-branded servicing is an optional offering. This is product context, not a map of this team’s ownership or internal architecture. <a href={productUrl}>Upstart’s lender-branded product ↗</a></p>
        </section>

        <section className={styles.roleBlock} id="role-engineering" aria-labelledby="role-engineering-title">
          <p className={styles.roleSourceLabel}>Engineering interpretation · validate in conversation</p>
          <h3 id="role-engineering-title">The problems I would explore</h3>
          <div className={styles.roleLenses}>
            <article><h4>Shared flows, deliberate variation</h4><p>Separate a stable journey from partner-specific requirements. Decide when a capability, configuration, or custom integration is the simplest useful choice.</p><p className={styles.roleConnection}>My parallel: the unified refund API and Ford’s shared payment library.</p></article>
            <article><h4>Readiness that users can act on</h4><p>Make missing requirements understandable. Keep the interface and downstream state aligned when information changes or work completes asynchronously.</p><p className={styles.roleConnection}>My parallel: Bizum eligibility, merchant setup, and end-to-end readiness testing.</p></article>
            <article><h4>Financial workflows that stay coherent</h4><p>Think through interruptions, retries, state transitions, and support visibility. Prefer established lifecycle behavior when it avoids unnecessary recovery paths.</p><p className={styles.roleConnection}>My parallel: Hold for Review and payment orchestration.</p></article>
          </div>
        </section>

        <section className={styles.roleBlock} id="role-questions" aria-labelledby="role-questions-title">
          <p className={styles.roleSourceLabel}>Conversation guide</p>
          <h3 id="role-questions-title">Questions that reveal how the team works</h3>
          <p className={styles.roleSmall}>Start with ownership and the next partner launch. Use the follow-ups where the conversation is most useful.</p>
          <div className={styles.roleQuestions}>
            {questions.map(({ topic, question, followUp, signal }) => (
              <details key={topic} className={styles.roleQuestion}>
                <summary><span>{topic}</span><strong>{question}</strong></summary>
                <div><p>{followUp}</p><p className={styles.roleSmall}>{signal}</p></div>
              </details>
            ))}
          </div>
        </section>
        <p className={styles.roleFootnote}>Based on Upstart’s public posting and product materials, reviewed December 2, 2026. Open questions are prompts for discussion, not claims about the team.</p>
      </div>
    </details>
  );
}
