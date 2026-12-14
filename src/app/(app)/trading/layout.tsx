import { FictiveMoneyBanner, RiskBanner } from "@/components/layout/risk-banner"

export default function TradingLayout({ children }: LayoutProps<"/trading">) {
  return (
    <div className="space-y-4">
      <FictiveMoneyBanner className="top-14 z-20 rounded-lg" />
      <RiskBanner compact />
      {children}
    </div>
  )
}
