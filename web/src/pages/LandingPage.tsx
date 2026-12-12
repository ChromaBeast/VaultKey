import { Link, Navigate, useLocation } from 'react-router-dom';
import { HeroSection } from '../components/landing/hero/HeroSection';
import { RunCommand } from '../components/landing/devex/RunCommand';
const LEGACY_SECTIONS: Record<string, string> = {
  '#workflow': '/how-it-works', '#comparison': '/security', '#pricing': '/pricing',
};
const SPECS: [string, string][] = [
  ['Encryption at rest', 'AES-256-GCM with a random nonce for every secret'],
  ['Master key', 'Derived from your password with Argon2id (3 passes, 64 MiB), held in memory only while unlocked'],
  ['Audit ledger', 'Each entry chained to the previous one with HMAC-SHA256'],
  ['Access', 'Scoped API tokens with admin, write or read roles'],
  ['Clients', 'CLI, REST API, MCP server, and SDKs for Node.js, Python and Dart'],
  ['Storage', 'SQLite, with optional Litestream replication'],
  ['Self-hosting', 'Docker image and Compose file'],
  ['Free plan', '25 secrets, 2 team members, 2 API tokens'],
];
export function LandingPage() {
  const { hash } = useLocation();
  if (LEGACY_SECTIONS[hash]) return <Navigate to={LEGACY_SECTIONS[hash]} replace />;
  return <>
    <HeroSection />
    <section className="home-row section-shell" aria-labelledby="home-workflow-title">
      <div className="home-side">
        <h2 id="home-workflow-title" className="section-title">Keep your start command.</h2>
        <p>VaultKey injects secrets into your app process when it starts, so no local secret file is needed.</p>
        <Link to="/how-it-works" className="marketing-text-link">Explore the workflow</Link>
      </div>
      <div className="home-main"><RunCommand /></div>
    </section>
    <section className="home-row section-shell" aria-labelledby="home-specs-title">
      <div className="home-side">
        <h2 id="home-specs-title" className="section-title">Know how your vault works.</h2>
        <p>Read the security model before you connect, then compare plans when your team needs more.</p>
        <div className="marketing-dock">
          <Link to="/security" className="marketing-text-link">Security model</Link>
          <Link to="/pricing" className="marketing-text-link">Compare plans</Link>
        </div>
      </div>
      <table className="home-main marketing-specs">
        <caption className="sr-only">VaultKey specifications</caption>
        <tbody>{SPECS.map(([label, value]) => <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>)}</tbody>
      </table>
    </section>
  </>;
}
