import { ref } from 'vue'
import { projects, type Project } from './projects'

type ProjectId = Project['id']

function loadFavorites(): ProjectId[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem('gora-favorites') ?? '[]')
    if (Array.isArray(saved)) return projects.filter(p => saved.includes(p.id)).map(p => p.id)
  } catch {
    // Invalid data or unavailable storage.
  }
  return []
}

export const favorites = ref(loadFavorites())

export function toggleFavorite(id: ProjectId) {
  favorites.value = favorites.value.includes(id)
    ? favorites.value.filter(item => item !== id)
    : [...favorites.value, id]
  try {
    localStorage.setItem('gora-favorites', JSON.stringify(favorites.value))
  } catch {
    // The selection remains available in this tab when storage is disabled.
  }
}
