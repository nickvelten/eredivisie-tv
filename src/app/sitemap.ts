import type { MetadataRoute } from 'next'
import { espnIdToSlug } from '@/data/club-mapping'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://eredivisie.tv'
  const now = new Date()

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${baseUrl}/programma`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/uitslagen`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/stand`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/topscorers`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/kijken`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
  ]

  // Club pages
  const clubPages: MetadataRoute.Sitemap = Object.values(espnIdToSlug).map((slug) => ({
    url: `${baseUrl}/club/${slug}`,
    lastModified: now,
    changeFrequency: 'daily' as const,
    priority: 0.7,
  }))

  return [...staticPages, ...clubPages]
}
