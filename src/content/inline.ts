export type Inline = { kind: "text"; text: string } | { kind: "bold"; text: string } | { kind: "italic"; text: string } | { kind: "term"; text: string; ref: string }

/** Parses [[texte|terme]], [[terme]], **gras**, *italique* into tokens. */
export function parseInline(src: string): Inline[] {
  const out: Inline[] = []
  const re = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|\*\*([^*]+)\*\*|\*([^*]+)\*/g
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(src))) {
    if (m.index > last) out.push({ kind: "text", text: src.slice(last, m.index) })
    if (m[1]) out.push({ kind: "term", text: m[1], ref: m[2] ?? m[1] })
    else if (m[3]) out.push({ kind: "bold", text: m[3] })
    else if (m[4]) out.push({ kind: "italic", text: m[4] })
    last = re.lastIndex
  }
  if (last < src.length) out.push({ kind: "text", text: src.slice(last) })
  return out
}
