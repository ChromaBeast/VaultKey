import React from 'react';
import { Link } from 'react-router-dom';
import { RunCommand } from './RunCommand';

export const DevExperienceSection: React.FC = () => (
  <section id="workflow" className="home-row section-shell" aria-labelledby="workflow-title">
    <div className="home-side">
      <h2 id="workflow-title" className="section-title">Run your app with one command.</h2>
      <p>VaultKey gives your app the passwords and keys it needs when you start it.</p>
      <Link to="/docs#cli" className="home-textlink">Read the CLI setup guide</Link>
    </div>
    <div className="home-main">
      <ol className="home-list">
        <li><h3>Store a secret</h3><p>Create a project and add your application's keys in the dashboard.</p></li>
        <li><h3>Connect the CLI</h3><p>Install the CLI and configure your server URL and a scoped API token.</p></li>
        <li><h3>Run your app</h3><p>Inject your project's secrets into the process without writing a local file.</p></li>
      </ol>
      <RunCommand />
    </div>
  </section>
);
