import { Link } from 'react-router-dom';
import { PageIntro } from '../components/landing/PageIntro';
import { PricingSection } from '../components/landing/pricing/PricingSection';
import { PlanCompare } from '../components/landing/pricing/PlanCompare';

export function PricingPage() {
  return <>
    <PageIntro title="Start free and add your team when you need it.">
      Try VaultKey on your own project, choose a team workspace, or discuss a custom setup.
    </PageIntro>
    <h2 className="sr-only">Compare plans</h2>
    <PricingSection showHeading={false} />
    <PlanCompare />
    <section className="home-row section-shell" aria-labelledby="pricing-questions-title">
      <div className="home-side">
        <h2 id="pricing-questions-title" className="section-title">Before you choose.</h2>
        <p>Need to understand the product first? <Link to="/how-it-works">Explore how it works.</Link></p>
      </div>
      <div className="home-main marketing-faq">
        <details open><summary>What does the free plan include?</summary><p>25 secrets, two team members and two access keys, with CLI and SDK access to run your applications.</p></details>
        <details><summary>Is Team priced per person?</summary><p>The listed ₹1,499 monthly price applies to your workspace. It is not a per-seat price.</p></details>
        <details><summary>What if I need a custom deployment?</summary><p><a href="mailto:sheersh@vaultkey.dev?subject=VaultKey%20Enterprise%20inquiry">Contact us</a> to discuss your infrastructure and requirements.</p></details>
      </div>
    </section>
  </>;
}
