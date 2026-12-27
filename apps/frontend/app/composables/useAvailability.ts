import type { Controls, Feature } from '@gora/shared'
import { useSession } from '~/account'
import { featureFor } from '#shared/visibility'

export function useAvailability() {
  const controls = useState<Controls>('availability', () => ({ revision: 0, maintenance: false, flags: {} }))
  const { account } = useSession()
  const route = useRoute()
  const admin = computed(() => account.value?.role === 'admin' && !account.value.mustChangePassword)
  function allowed(feature?: Feature) {
    const mode = feature && controls.value.flags[feature]
    return !mode || mode === 'everyone' || (mode === 'admin' && admin.value)
  }
  const offline = computed(
    () =>
      controls.value.maintenance &&
      !admin.value &&
      !/^\/(?:login|forgot-password|reset-password|change-password|verify-email|admin|legal|privacy-settings)(?:\/|$)/.test(
        route.path,
      ),
  )
  const hidden = computed(() => !allowed(featureFor(route.path, route.query.tab)))
  return { controls, allowed, offline, hidden, admin }
}
