// Business details shown on the Terms, Refund, Contact, About and Grievance pages and the footer.
// Razorpay's website review expects a legal entity name and operating address on the Contact page;
// fill these in before switching Razorpay to live mode. Empty values render as a visible
// "[TO BE ADDED: ...]" marker (see components/legal/Tbd.tsx) instead of silently disappearing.
export const LEGAL = {
  productName: 'VaultKey',
  legalEntity: 'Sheersh Jaiswal (individual developer, not a registered business)',
  address: '',
  supportEmail: 'sheersh@vaultkey.dev',
  phone: '',
  jurisdiction: 'India',
  lastUpdated: 'December 2026',
} as const;
