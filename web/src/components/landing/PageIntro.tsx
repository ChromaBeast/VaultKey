import React from 'react';
import { Link } from 'react-router-dom';

interface PageIntroProps {
  title: string;
  children: React.ReactNode;
  linkTo?: string;
  linkLabel?: string;
}

/** Page header for marketing pages: one large headline, a lede and an optional text link. */
export const PageIntro: React.FC<PageIntroProps> = ({ title, children, linkTo, linkLabel }) => (
  <section className="page-intro section-shell" aria-labelledby="page-intro-title">
    <h1 id="page-intro-title">{title}</h1>
    <p>{children}</p>
    {linkTo && linkLabel && <Link to={linkTo} className="home-textlink">{linkLabel}</Link>}
  </section>
);
