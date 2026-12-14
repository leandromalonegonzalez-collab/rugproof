import { parseInline } from "@/content/inline"
import { TermLink } from "./term"

export function RichText({ text }: { text: string }) {
  return (
    <>
      {parseInline(text).map((t, i) => {
        if (t.kind === "term") return <TermLink key={i} text={t.text} refName={t.ref} />
        if (t.kind === "bold") return <strong key={i} className="font-semibold text-foreground">{t.text}</strong>
        if (t.kind === "italic") return <em key={i}>{t.text}</em>
        return <span key={i}>{t.text}</span>
      })}
    </>
  )
}
