import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { HeroTerminal } from './HeroTerminal';

export const HeroSection: React.FC = () => (
  <section id="hero" className="landing-hero section-shell home-hero">
    <h1>Keep app secrets out of your files.</h1>
    <div className="home-hero-grid">
      <div className="home-hero-copy">
        <p>Store API keys and passwords in an encrypted vault. VaultKey loads them into your app when it starts, so no .env file sits on disk.</p>
        <div className="home-dock">
          <Button asChild size="xl" className="shadow-none"><Link to="/signup">Start free</Link></Button>
          <Link to="/how-it-works" className="home-textlink">How it works</Link>
        </div>
      </div>
      <HeroTerminal />
    </div>
  </section>
);
