export * from '@gora/web/cosmetics'

export function isCollectionAchievement({ project }: { project: string }) {
  return project === 'shop' || project === 'inventory'
}
