import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { VaultKeyHeroVisual } from './VaultKeyHeroVisual';

export const HeroSection: React.FC = () => (
  <section id="hero" className="landing-hero section-shell">
    <h1 className="marketing-hero-title">Keep app secrets out of your files.</h1>
    <div className="marketing-hero-grid">
      <div className="marketing-hero-copy">
        <p>Store API keys and passwords in an encrypted vault. Load them into your app at runtime.</p>
        <div className="marketing-dock">
          <Button asChild size="lg" className="h-11 px-6 rounded-lg font-semibold">
            <Link to="/signup">Start free</Link>
          </Button>
          <Link to="/how-it-works" className="marketing-text-link">How it works</Link>
        </div>
      </div>
      <div className="marketing-hero-product">
        <VaultKeyHeroVisual />
      </div>
    </div>
  </section>
);
