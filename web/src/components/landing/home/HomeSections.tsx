import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const STEPS: { title: string; text: string; cmd: string }[] = [
  { title: 'Store', text: 'Add secrets in the dashboard or the CLI. Each value is encrypted before it is saved.', cmd: 'vaultkey secrets set STRIPE_KEY' },
  { title: 'Run', text: 'Start your app through VaultKey. Secrets go into the process environment, not a file.', cmd: 'vaultkey run -- npm start' },
  { title: 'Audit', text: 'Every read and change is chained and signed. Verify the ledger whenever you need to.', cmd: 'vaultkey audit verify' },
];

export const WorkflowRow: React.FC = () => (
  <section className="home-row section-shell" aria-labelledby="workflow-title">
    <div className="home-side">
      <h2 id="workflow-title" className="section-title">Keep your start command.</h2>
      <p>Put <code>vaultkey run --</code> in front of the command you already use.</p>
      <Link to="/how-it-works" className="home-textlink">See the full workflow</Link>
    </div>
    <ol className="home-main home-list">
      {STEPS.map((s) => (
        <li key={s.title}>
          <h3>{s.title}</h3>
          <p>{s.text}</p>
          <code>$ {s.cmd}</code>
        </li>
      ))}
    </ol>
  </section>
);

const SPECS: [string, string][] = [
  ['Encryption at rest', 'AES-256-GCM with a random nonce for every secret'],
  ['Master key', 'Derived from your password with Argon2id (3 passes, 64 MiB), held in memory only while the vault is unlocked'],
  ['Audit ledger', 'Each entry chained to the previous one with HMAC-SHA256'],
  ['Access', 'Admin, write and read roles, plus scoped API tokens for CI'],
  ['Clients', 'CLI, REST API, MCP server, and SDKs for Node.js, Python and Dart'],
  ['Storage', 'SQLite, with optional Litestream replication'],
  ['Self-hosting', 'Docker image and Compose file'],
  ['Free plan', '25 secrets, 2 team members, 2 API tokens'],
];

export const SpecsRow: React.FC = () => (
  <section className="home-row section-shell" aria-labelledby="specs-title">
    <div className="home-side">
      <h2 id="specs-title" className="section-title">Know how your vault works.</h2>
      <p>Read the security model before you connect anything to it.</p>
      <Link to="/security" className="home-textlink">Security model</Link>
    </div>
    <table className="home-main home-specs">
      <caption className="sr-only">VaultKey specifications</caption>
      <tbody>{SPECS.map(([label, value]) => <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>)}</tbody>
    </table>
  </section>
);

const CONNECT: { to: string; title: string; text: string }[] = [
  { to: '/docs#cli', title: 'Command line', text: 'Inject secrets into a child process with your usual start command.' },
  { to: '/docs#sdk', title: 'SDKs', text: 'Read credentials from Node.js, Python or Dart code.' },
  { to: '/docs#mcp', title: 'MCP for AI agents', text: 'Let Claude Code, Cursor or Antigravity use a secret without the value entering the chat.' },
  { to: '/docs#api', title: 'REST API', text: 'Connect your own tools with authenticated requests.' },
];

export const ConnectList: React.FC<{ className?: string }> = ({ className = '' }) => (
  <dl className={`home-list ${className}`}>
    {CONNECT.map((c) => (
      <div key={c.title}>
        <dt><Link to={c.to}>{c.title}</Link></dt>
        <dd>{c.text}</dd>
      </div>
    ))}
  </dl>
);

export const ConnectRow: React.FC = () => (
  <section className="home-row section-shell" aria-labelledby="connect-title">
    <div className="home-side">
      <h2 id="connect-title" className="section-title">Choose how you connect.</h2>
      <p>Each client signs in with a scoped API token.</p>
    </div>
    <ConnectList className="home-main" />
  </section>
);

export const StartRow: React.FC = () => (
  <section className="home-row section-shell" aria-labelledby="start-title">
    <div className="home-side">
      <h2 id="start-title" className="section-title">Start with your own project.</h2>
    </div>
    <div className="home-main">
      <p className="home-lede">The free plan includes 25 secrets, two team members and two API tokens. Compare plans when your team needs more.</p>
      <div className="home-dock">
        <Button asChild size="xl" className="shadow-none"><Link to="/signup">Start free</Link></Button>
        <Link to="/pricing" className="home-textlink">Compare plans</Link>
      </div>
    </div>
  </section>
);
