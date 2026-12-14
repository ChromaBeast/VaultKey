import React from 'react';

/**
 * A legal detail the owner has not supplied yet. Highlighted so it cannot ship unnoticed:
 * search the repo for "TO BE ADDED" before launch.
 */
export const Tbd: React.FC<{ what: string }> = ({ what }) => (
  <mark className="tbd" data-placeholder="true">[TO BE ADDED: {what}]</mark>
);
