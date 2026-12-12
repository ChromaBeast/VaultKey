import { DevExperienceSection } from '../components/landing/devex/DevExperienceSection';
import { ConnectList } from '../components/landing/home/HomeSections';
import { PageIntro } from '../components/landing/PageIntro';

export function HowItWorksPage() {
  return <>
    <PageIntro title="From your vault to your running app." linkTo="/docs#cli" linkLabel="Open the setup guide">
      Store credentials once. Use the CLI, SDK, or API to access them from your applications.
    </PageIntro>
    <DevExperienceSection />
    <section className="home-row section-shell" aria-labelledby="integrations-title">
      <div className="home-side">
        <h2 id="integrations-title" className="section-title">Choose how you connect.</h2>
        <p>The run command avoids local secret files. Pull and export commands write plaintext to the files you choose.</p>
      </div>
      <ConnectList className="home-main" />
    </section>
  </>;
}
