import { BenefitsSection } from '../components/landing/comparison/BenefitsSection';
import { SecurityFlow } from '../components/landing/comparison/SecurityFlow';
import { PageIntro } from '../components/landing/PageIntro';
import { SecurityDocSection } from '../components/docs/SecurityDocSection';

export function SecurityPage() {
  return <>
    <PageIntro title="Understand the vault before you trust it." linkTo="/docs#security" linkLabel="Read the technical security model">
      How VaultKey stores secrets, controls access, and records activity for your team.
    </PageIntro>
    <BenefitsSection />
    <section className="home-row section-shell" aria-labelledby="security-flow-title">
      <div className="home-side">
        <h2 id="security-flow-title" className="section-title">How a secret reaches your app.</h2>
        <p>VaultKey decrypts secrets in server memory when they are read, and your app receives plaintext at runtime. Protect the server, your API tokens and your app processes.</p>
      </div>
      <SecurityFlow />
    </section>
    <section className="marketing-reading-section section-shell" aria-label="Security model details">
      <div className="marketing-security-model"><SecurityDocSection /></div>
    </section>
  </>;
}
