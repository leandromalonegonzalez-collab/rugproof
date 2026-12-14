import { cn } from "@/lib/utils"

export function LogoMark({ className, title = "Rugproof" }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" role="img" aria-label={title} className={cn("size-8", className)}>
      <path
        d="M32 5.5 52.5 12a3.5 3.5 0 0 1 2.5 3.3V30c0 13.2-9.6 23.3-23 28.5C18.6 53.3 9 43.2 9 30V15.3A3.5 3.5 0 0 1 11.5 12Z"
        fill="#141A26" stroke="#8B5CF6" strokeWidth="5" strokeLinejoin="round"
      />
      <path d="M32 16v32" stroke="#22E58B" strokeWidth="4.5" strokeLinecap="round" />
      <rect x="24.5" y="23" width="15" height="17" rx="4" fill="#22E58B" />
    </svg>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight", className)}>
      <LogoMark />
      <span>
        Rug<span className="text-gain">proof</span>
      </span>
    </span>
  )
}
