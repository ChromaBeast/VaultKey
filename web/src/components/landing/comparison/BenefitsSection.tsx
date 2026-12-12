import React from 'react';
import { BenefitsList } from './BenefitsList';

export const BenefitsSection: React.FC = () => (
  <section id="comparison" className="home-row section-shell" aria-labelledby="benefits-title">
    <div className="home-side">
      <h2 id="benefits-title" className="section-title">One place for your team&apos;s secrets.</h2>
      <p>Store passwords and keys together. Control who can use them, and see what changed.</p>
    </div>
    <BenefitsList />
  </section>
);
