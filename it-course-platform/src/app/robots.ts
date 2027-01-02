import type { MetadataRoute } from 'next';
import { PRIVATE_PREFIXES } from '@/lib/private-routes';
import { SITE_URL } from '@/lib/site-url';

export default function robots(): MetadataRoute.Robots {
  return {
    // /verify hiện tên học viên.
    rules: { userAgent: '*', allow: '/', disallow: [...PRIVATE_PREFIXES, '/dev', '/verify'] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
