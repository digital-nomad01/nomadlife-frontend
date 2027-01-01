import type { MetadataRoute } from 'next'
import { supabase } from '@/lib/supabase'
import { SITE_URL } from '@/config/site'

// Rebuild the sitemap at most once an hour so new listings show up without a redeploy.
export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/spaces`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/bike-rental`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/gym`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/healthcare`, changeFrequency: 'monthly', priority: 0.5 },
  ]

  const { data, error } = await supabase
    .from('spaces')
    .select('id, updated_at')
    .eq('status', 'published')

  if (error) {
    console.error('Sitemap: could not load spaces', error)
    return pages
  }

  return [
    ...pages,
    ...(data || []).map((space) => ({
      url: `${SITE_URL}/space/${space.id}`,
      lastModified: space.updated_at ? new Date(space.updated_at) : undefined,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
  ]
}
