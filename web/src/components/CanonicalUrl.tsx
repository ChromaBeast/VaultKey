import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE = 'https://vaultkey.sheershjaiswal.in';

/** Keeps <link rel="canonical"> and og:url on the current route, so each page is indexed as itself. */
export function CanonicalUrl() {
  const { pathname } = useLocation();
  useEffect(() => {
    const path = pathname !== '/' ? pathname.replace(/\/+$/, '') : '/';
    const url = `${SITE}${path}`;
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = url;
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', url);
  }, [pathname]);
  return null;
}
