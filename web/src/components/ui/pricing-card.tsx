import * as React from 'react';
import { Button } from './button';
import type { PricingPlan } from './pricing-module';

interface PricingCardProps {
  plan: PricingPlan;
  onSelectPlan?: (plan: PricingPlan) => void;
}

/** One plan column: name, price, what is included and one action. No box; columns are ruled. */
export const PricingCard: React.FC<PricingCardProps> = ({ plan, onSelectPlan }) => (
  <div className="plan">
    <h3>{plan.name}</h3>
    <p className="plan-desc">{plan.description}</p>
    <p className="plan-price">
      <strong>{plan.id === 'enterprise' ? 'Custom' : plan.priceMonthly === 0 ? '₹0' : `₹${plan.priceMonthly.toLocaleString('en-IN')}`}</strong>
      {plan.id !== 'enterprise' && <span>{plan.priceMonthly === 0 ? 'forever' : 'per workspace per month'}</span>}
    </p>
    {plan.comingSoon && <p className="plan-note">Online billing is coming soon.</p>}
    <ul>
      {plan.features.filter((feature) => feature.included).map((feature) => <li key={feature.label}>{feature.label}</li>)}
    </ul>
    <Button type="button" variant={plan.recommended ? 'default' : 'secondary'} onClick={() => onSelectPlan?.(plan)} className="mt-auto h-12 w-full">
      {plan.id === 'enterprise' ? 'Contact us' : plan.comingSoon ? 'Start free for now' : 'Get started'}
    </Button>
  </div>
);
