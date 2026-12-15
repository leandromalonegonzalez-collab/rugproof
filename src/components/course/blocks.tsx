import { Lightbulb, TriangleAlert, OctagonAlert } from "lucide-react"
import type { Block } from "@/content/types"
import { cn } from "@/lib/utils"
import { Diagram } from "./diagrams"
import { RichText } from "./rich-text"

const TONE = {
  tip: { cls: "border-violet/40 bg-violet/10", icon: Lightbulb, color: "text-violet-soft" },
  warn: { cls: "border-warn/40 bg-warn/10", icon: TriangleAlert, color: "text-warn" },
  danger: { cls: "border-loss/50 bg-loss/10", icon: OctagonAlert, color: "text-loss" },
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-4 leading-relaxed text-foreground/90">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "p": return <p key={i}><RichText text={b.text} /></p>
          case "h": return <h2 key={i} className="pt-2 text-xl font-bold">{b.text}</h2>
          case "list": {
            const L = b.ordered ? "ol" : "ul"
            return (
              <L key={i} className={cn("space-y-2 pl-5", b.ordered ? "list-decimal" : "list-disc marker:text-gain")}>
                {b.items.map((it, j) => <li key={j}><RichText text={it} /></li>)}
              </L>
            )
          }
          case "callout": {
            const t = TONE[b.tone]
            return (
              <div key={i} className={cn("flex gap-3 rounded-xl border p-4 text-sm", t.cls)}>
                <t.icon className={cn("mt-0.5 size-5 shrink-0", t.color)} aria-hidden />
                <p><RichText text={b.text} /></p>
              </div>
            )
          }
          case "example":
            return (
              <div key={i} className="rounded-xl border-l-4 border-gain bg-surface p-4 text-sm">
                <p className="font-semibold">{b.title}</p>
                <p className="mt-1 text-muted-foreground"><RichText text={b.text} /></p>
              </div>
            )
          case "diagram": return <Diagram key={i} id={b.id} caption={b.caption} />
        }
      })}
    </div>
  )
}
