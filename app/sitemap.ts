import type { MetadataRoute } from 'next'

import { getAllPosts } from '@/lib/posts'
import { site } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts({ includeDrafts: false })

  return [
    {
      url: site.url,
      lastModified: posts[0] ? new Date(`${posts[0].date}T00:00:00.000Z`) : new Date(),
    },
    ...posts.map((post) => ({
      url: `${site.url}/writing/${post.slug}`,
      lastModified: new Date(`${post.date}T00:00:00.000Z`),
    })),
  ]
}
