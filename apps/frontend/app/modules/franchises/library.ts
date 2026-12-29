import { useSession } from '~/account'

export const categories = { games: 'Игры', films: 'Кино', mixed: 'Игры и кино' }
export function useLibrary() {
  const { api } = useSession()
  const base = useRuntimeConfig().public.apiOrigin
  function load<T>(path: string): Promise<T> {
    return import.meta.server
      ? ($fetch<T>(base + '/franchises' + path, { retry: 0, timeout: 3200 }) as Promise<T>)
      : api<T>('/franchises' + path)
  }
  return { load }
}
export const years = (first: number | null, last: number | null) =>
  first === last ? String(first ?? '') : first + ' — ' + last
export function countLabel(n: number) {
  const form =
    n % 100 >= 11 && n % 100 <= 14
      ? 'статей'
      : n % 10 === 1
        ? 'статья'
        : n % 10 >= 2 && n % 10 <= 4
          ? 'статьи'
          : 'статей'
  return n + ' ' + form
}
