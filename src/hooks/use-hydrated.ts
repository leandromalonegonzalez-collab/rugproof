import { useSyncExternalStore } from "react"

const noop = () => () => {}
/** true on the client after hydration, false during SSR and the hydration pass. */
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false)
}
