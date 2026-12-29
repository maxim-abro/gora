import { metadata } from '#shared/seo'

export function useSiteSeo() {
  const route = useRoute()
  const series = useState<{ path: string; title: string; description: string } | null>(
    'seriesMeta',
    () => null,
  )
  const page = computed(() =>
    metadata(route.path, route.query.topic, series.value?.path === route.path ? series.value : undefined),
  )
  useSeoMeta({
    title: () => page.value?.title,
    description: () => page.value?.description,
    robots: () => (page.value?.indexable ? 'index, follow, max-image-preview:large' : 'noindex, nofollow'),
    ogTitle: () => page.value?.title,
    ogDescription: () => page.value?.description,
    ogType: 'website',
    ogSiteName: 'GORA Labs',
    ogLocale: 'ru_RU',
    ogUrl: () => page.value?.url,
    ogImage: () => page.value?.image,
    ogImageType: 'image/webp',
    ogImageAlt: () => page.value?.title,
    twitterCard: 'summary_large_image',
    twitterTitle: () => page.value?.title,
    twitterDescription: () => page.value?.description,
    twitterImage: () => page.value?.image,
    twitterImageAlt: () => page.value?.title,
  })
  useHead(() => ({
    link: [
      ...(page.value ? [{ rel: 'canonical' as const, href: page.value.url }] : []),
      ...(route.path === '/'
        ? [
            {
              rel: 'preload' as const,
              as: 'image' as const,
              href: '/art/mountain.webp',
              fetchpriority: 'high' as const,
            },
          ]
        : []),
    ],
    script: page.value?.indexable
      ? [
          {
            type: 'application/ld+json',
            textContent: JSON.stringify(page.value.schema).replaceAll('<', '\\u003c'),
          },
        ]
      : [],
  }))
}
