import * as React from "react"
import { Card } from "@/components/ui/card"
import { Sparkline } from "@/components/ui/sparkline"
import { ArrowUpIcon, ArrowDownIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface KpiCardProps {
  title: string
  value: string | number
  change?: string
  positive?: boolean
  subtitle?: string
  icon?: React.ReactNode
  iconBg?: string
  iconColor?: string
  sparklineData?: number[]
  sparklineColor?: string
  className?: string
}

export function KpiCard({
  title,
  value,
  change,
  positive = true,
  subtitle = "vs yesterday",
  icon,
  iconBg = "bg-blue-50",
  iconColor = "text-blue-600",
  sparklineData = [10, 16, 12, 22, 18, 30, 26, 38],
  sparklineColor = "#2563EB",
  className,
}: KpiCardProps) {
  return (
    <Card
      className={cn(
        "relative p-4 sm:p-5 bg-white border border-[#EAEFF5] rounded-2xl shadow-[0_2px_10px_-3px_rgba(15,23,42,0.03)] hover:shadow-[0_8px_20px_-6px_rgba(15,23,42,0.06)] hover:border-slate-300/80 transition-all duration-200",
        className
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          {icon && (
            <div
              className={cn(
                "flex size-10 items-center justify-center rounded-xl shrink-0 font-medium",
                iconBg,
                iconColor
              )}
            >
              {icon}
            </div>
          )}
          <div>
            <span className="text-xs font-medium text-slate-500 tracking-tight block">
              {title}
            </span>
            <div className="mt-1 text-2xl sm:text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {value}
            </div>
          </div>
        </div>

        {/* Mini sparkline curve matching the reference */}
        {sparklineData && (
          <Sparkline
            data={sparklineData}
            color={sparklineColor}
            width={72}
            height={32}
            className="hidden sm:block"
          />
        )}
      </div>

      {(change || subtitle) && (
        <div className="mt-3 pt-2.5 border-t border-slate-100/90 flex items-center justify-between text-xs">
          <span className="text-slate-400 font-normal">{subtitle}</span>
          {change && (
            <div
              className={cn(
                "inline-flex items-center gap-0.5 font-semibold px-1.5 py-0.5 rounded-md",
                positive
                  ? "text-emerald-700 bg-emerald-50"
                  : "text-rose-700 bg-rose-50"
              )}
            >
              {positive ? (
                <ArrowUpIcon className="size-3 stroke-[2.5]" />
              ) : (
                <ArrowDownIcon className="size-3 stroke-[2.5]" />
              )}
              <span>{change}</span>
            </div>
          )}
        </div>
      )}
    </Card>
  )
}
