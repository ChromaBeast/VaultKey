import React from 'react';
import { Link } from 'react-router-dom';

interface ConsentCheckboxProps {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** Explicit, unticked-by-default consent to the Terms and Privacy Policy. */
export const ConsentCheckbox: React.FC<ConsentCheckboxProps> = ({ id, checked, onChange }) => (
  <label htmlFor={id} className="flex items-start gap-2.5 text-xs text-muted-foreground leading-relaxed cursor-pointer">
    <input
      id={id}
      type="checkbox"
      required
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--vk-accent)]"
    />
    <span>
      I have read and agree to the{' '}
      <Link to="/terms" target="_blank" className="underline underline-offset-4 hover:text-foreground">Terms of Service</Link>{' '}
      and the{' '}
      <Link to="/privacy" target="_blank" className="underline underline-offset-4 hover:text-foreground">Privacy Policy</Link>,
      and consent to VaultKey processing my email and organization details to run my account.
    </span>
  </label>
);
