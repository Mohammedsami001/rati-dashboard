import * as React from "react"
import { Card } from "@/components/ui/card"
import { Sparkline } from "@/components/ui/sparkline"
import { ArrowUpIcon, ArrowDownIcon, MinusIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export type TrendDirection = "up" | "down" | "neutral"
export type TrendSentiment = "favorable" | "unfavorable" | "neutral"

export interface KpiCardProps {
  title: string
  value: string | number
  /**
   * Raw change string (e.g. "+3.4%", "-0.8%", "-0.4 days", "+12%", "-₹2,340")
   * or a numeric change amount (e.g. 3.4, -0.8).
   */
  change?: string | number
  /**
   * Numeric change value when passed separately from string formatting.
   */
  changeValue?: number
  /**
   * Unit of the change (e.g. "%", " days", " orders") when changeValue is provided.
   */
  changeUnit?: string
  /**
   * Explicit direction of the change ("up" | "down" | "neutral").
   * Automatically inferred from change/changeValue if omitted.
   */
  changeDirection?: TrendDirection
  /**
   * Whether an increase in this metric is considered favorable/beneficial:
   * - true (default): Increase is good (Green Up), Decrease is bad (Red Down).
   *   e.g. Delivery Success Rate, Revenue, Orders, Repeat Customer Rate.
   * - false: Decrease is good (Green Down), Increase is bad (Red Up).
   *   e.g. RTO Return Percentage, Avg Delivery Time, NDR Rate.
   */
  positiveIsGood?: boolean
  /**
   * @deprecated Legacy prop for backward compatibility. Use positiveIsGood instead.
   */
  positive?: boolean
  subtitle?: string
  icon?: React.ReactNode
  iconBg?: string
  iconColor?: string
  sparklineData?: number[]
  sparklineColor?: string
  className?: string
}

interface ResolvedTrend {
  direction: TrendDirection | null
  sentiment: TrendSentiment
  displayChange: string | null
}

function resolveTrend({
  change,
  changeValue,
  changeUnit,
  changeDirection,
  positiveIsGood,
  positive,
  title,
}: {
  change?: string | number
  changeValue?: number
  changeUnit?: string
  changeDirection?: TrendDirection
  positiveIsGood?: boolean
  positive?: boolean
  title?: string
}): ResolvedTrend {
  // If neither change nor changeValue is provided, return null
  if (change === undefined && changeValue === undefined) {
    return { direction: null, sentiment: "neutral", displayChange: null }
  }

  // 1. Determine the displayed change text
  let displayChange = ""
  if (change !== undefined && change !== null) {
    displayChange = String(change)
  } else if (typeof changeValue === "number") {
    const formattedNum = changeValue > 0 ? `+${changeValue}` : `${changeValue}`
    displayChange = `${formattedNum}${changeUnit ?? ""}`
  }

  if (!displayChange.trim()) {
    return { direction: null, sentiment: "neutral", displayChange: null }
  }

  // 2. Determine mathematical direction (up / down / neutral)
  let direction: TrendDirection | null = changeDirection ?? null

  if (!direction) {
    if (typeof changeValue === "number") {
      if (Math.abs(changeValue) < 0.000001) direction = "neutral"
      else if (changeValue > 0) direction = "up"
      else direction = "down"
    } else if (typeof change === "number") {
      if (Math.abs(change) < 0.000001) direction = "neutral"
      else if (change > 0) direction = "up"
      else direction = "down"
    } else {
      // Parse string: normalize minus characters (hyphen, en-dash, em-dash, unicode minus −)
      const normalized = displayChange.trim().replace(/[−–—]/g, "-")

      // Extract number if present: handles "+3.4%", "-0.8%", "-0.4 days", "-₹2,340", "0%", etc.
      const match = normalized.match(/([+-]?)\s*([₹$€£]?)\s*([\d,]+(?:\.\d+)?)/)
      if (match) {
        const sign = match[1]
        const rawNumStr = match[3].replace(/,/g, "")
        const num = parseFloat(rawNumStr)

        if (!isNaN(num)) {
          if (num === 0 || Math.abs(num) < 0.000001) {
            direction = "neutral"
          } else if (sign === "-" || (sign === "" && normalized.startsWith("-"))) {
            direction = "down"
          } else if (sign === "+" || num > 0) {
            direction = "up"
          }
        }
      }

      if (!direction) {
        if (normalized.startsWith("+")) direction = "up"
        else if (normalized.startsWith("-")) direction = "down"
        else if (
          normalized === "0" ||
          normalized === "0%" ||
          normalized === "0.0%" ||
          normalized === "flat"
        ) {
          direction = "neutral"
        } else {
          direction = "neutral"
        }
      }
    }
  }

  // 3. Determine business polarity (is an increase good?)
  // Default: Up is positive/green, Down is negative/red (standard consistent dashboard behavior)
  const isGood = positiveIsGood ?? true

  // 4. Determine sentiment (favorable / unfavorable / neutral)
  let sentiment: TrendSentiment = "neutral"
  if (direction === "up") {
    sentiment = isGood ? "favorable" : "unfavorable"
  } else if (direction === "down") {
    sentiment = isGood ? "unfavorable" : "favorable"
  } else {
    sentiment = "neutral"
  }

  return { direction, sentiment, displayChange }
}

export function KpiCard({
  title,
  value,
  change,
  changeValue,
  changeUnit,
  changeDirection,
  positiveIsGood,
  positive,
  subtitle = "vs yesterday",
  icon,
  iconBg = "bg-slate-100",
  iconColor = "text-slate-700",
  sparklineData,
  sparklineColor = "#1E40AF",
  className,
}: KpiCardProps) {
  const { direction, sentiment, displayChange } = resolveTrend({
    change,
    changeValue,
    changeUnit,
    changeDirection,
    positiveIsGood,
    positive,
    title,
  })

  return (
    <Card
      className={cn(
        "p-4 sm:p-5 bg-white border border-[#EAEFF5] rounded-2xl shadow-[0_2px_10px_-3px_rgba(15,23,42,0.03)] hover:shadow-[0_8px_20px_-6px_rgba(15,23,42,0.06)] hover:border-slate-300/80 transition-all duration-200 flex flex-col justify-between h-full",
        className
      )}
    >
      {/* Top Row: Icon on left, Sparkline graph on right (matching reference layout) */}
      <div className="flex items-center justify-between gap-3 min-h-10 sm:min-h-[42px]">
        {icon && (
          <div
            className={cn(
              "flex size-10 items-center justify-center rounded-xl shrink-0 font-medium shadow-2xs",
              iconBg,
              iconColor
            )}
          >
            {icon}
          </div>
        )}

        {sparklineData && sparklineData.length >= 2 ? (
          <div className="w-[104px] sm:w-32 h-9 sm:h-[42px] flex items-center justify-end shrink-0">
            <Sparkline
              data={sparklineData}
              color={sparklineColor}
            />
          </div>
        ) : (
          <div className="h-9 sm:h-[42px]" />
        )}
      </div>

      {/* Middle Row: Title and Value (has full width of card, never collides with sparkline) */}
      <div className="mt-3.5 space-y-1">
        <span className="text-xs font-medium text-slate-500 tracking-tight block truncate">
          {title}
        </span>
        <div className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 tabular-nums truncate">
          {value}
        </div>
      </div>

      {/* Bottom Row: Subtitle & Semantic Trend Change badge */}
      {(displayChange || subtitle) && (
        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="text-slate-400 font-normal truncate mr-1">{subtitle}</span>
          {displayChange && (
            <div
              className={cn(
                "inline-flex items-center gap-0.5 font-semibold px-1.5 py-0.5 rounded-md shrink-0 transition-colors",
                sentiment === "favorable" && "text-emerald-700 bg-emerald-50",
                sentiment === "unfavorable" && "text-rose-700 bg-rose-50",
                sentiment === "neutral" && "text-slate-600 bg-slate-100"
              )}
            >
              {direction === "up" && (
                <ArrowUpIcon className="size-3 stroke-[2.5]" />
              )}
              {direction === "down" && (
                <ArrowDownIcon className="size-3 stroke-[2.5]" />
              )}
              {direction === "neutral" && (
                <MinusIcon className="size-3 stroke-[2.5]" />
              )}
              <span>{displayChange}</span>
            </div>
          )}
        </div>
      )}
    </Card>
  )
}
