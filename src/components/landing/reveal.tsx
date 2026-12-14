"use client"

import { motion, useInView, useReducedMotion } from "motion/react"
import { useRef, type ReactNode } from "react"
import { useHydrated } from "@/hooks/use-hydrated"

/**
 * Scroll reveal. Content is fully visible in the server HTML (SEO, no-JS, LCP);
 * once hydrated, off-screen blocks are hidden and fade in when scrolled into view.
 */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: "-60px" })
  const reduce = useReducedMotion()
  const armed = useHydrated()
  const visible = !armed || inView || reduce
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={false}
      animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
      transition={{ duration: visible ? 0.45 : 0, delay: visible ? delay : 0, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
