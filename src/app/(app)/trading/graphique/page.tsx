import type { Metadata } from "next"
import { ChartWorkspace } from "@/components/trading/chart-workspace"

export const metadata: Metadata = { title: "Graphique · compte démo" }

export default function GraphiquePage() {
  return <ChartWorkspace />
}
