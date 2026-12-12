"use client";

import { PricingCard } from "./pricing-card";

export interface PlanFeature {
  label: string;
  included: boolean;
}

export interface PricingPlan {
  id: string;
  name: string;
  description: string;
  priceMonthly: number;
  features: PlanFeature[];
  recommended?: boolean;
  /** Paid plan shown before online billing is switched on. */
  comingSoon?: boolean;
}

export interface PricingModuleProps {
  title?: string;
  subtitle?: string;
  plans: PricingPlan[];
  className?: string;
  onSelectPlan?: (plan: PricingPlan) => void;
}

export function PricingModule({
  title = "Pricing Plans",
  subtitle,
  plans,
  onSelectPlan,
}: PricingModuleProps) {
  return (
    <div className="w-full">
      {/* Header */}
      {title && <div className="section-header-center">
        <h2 className="section-title">
          {title}
        </h2>
        {subtitle && (
          <p className="text-base sm:text-lg text-muted-foreground max-w-xl mx-auto mt-3 leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>}

      {/* Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-x-6 gap-y-14 max-w-6xl mx-auto items-stretch">
        {plans.map((plan) => (
          <PricingCard
            key={plan.id}
            plan={plan}
            onSelectPlan={onSelectPlan}
          />
        ))}
      </div>
    </div>
  );
}

export default PricingModule;
