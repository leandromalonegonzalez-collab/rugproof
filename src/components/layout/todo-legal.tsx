/** Visible marker for points a lawyer must validate before public launch. */
export function TodoJuriste({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg border border-warn/50 bg-warn/10 px-3 py-2 text-sm text-warn">À VALIDER PAR UN JURISTE · {children}</p>
}
