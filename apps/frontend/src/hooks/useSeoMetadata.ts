import { useEffect } from 'react';
import { SeoMetadata } from '@/types/portfolio';

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let tag = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

/**
 * Applies CMS-managed SEO & Open Graph social sharing metadata to the document head.
 */
export function useSeoMetadata(seo: SeoMetadata) {
  useEffect(() => {
    document.title = seo.title;
    setMetaTag('name', 'description', seo.description);
    setMetaTag('property', 'og:title', seo.ogTitle);
    setMetaTag('property', 'og:description', seo.ogDescription);
    setMetaTag('property', 'og:type', seo.ogType);
  }, [seo]);
}
