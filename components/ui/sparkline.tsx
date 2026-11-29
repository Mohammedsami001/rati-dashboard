import React from "react"
import { cn } from "@/lib/utils"

interface SparklineProps {
  data?: number[]
  color?: string
  className?: string
}

export function Sparkline({
  data,
  color = "#1E40AF",
  className,
}: SparklineProps) {
  // If no data or insufficient points, handle gracefully without fabricating data
  if (!data || data.length < 2) return null

  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1

  const viewBoxWidth = 100
  const viewBoxHeight = 36
  const paddingX = 4
  const paddingY = 4

  const points = data.map((val, idx) => {
    const x = paddingX + (idx / (data.length - 1)) * (viewBoxWidth - paddingX * 2)
    const y = (viewBoxHeight - paddingY) - ((val - min) / range) * (viewBoxHeight - paddingY * 2)
    return { x, y }
  })

  // Monotonic smooth cubic Bezier curve that never overshoots top/bottom bounds
  let pathD = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i]
    const p1 = points[i + 1]
    const dx = (p1.x - p0.x) * 0.45
    const cp1x = p0.x + dx
    const cp1y = p0.y
    const cp2x = p1.x - dx
    const cp2y = p1.y
    pathD += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`
  }

  const gradientId = React.useId()

  return (
    <svg
      viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
      preserveAspectRatio="none"
      className={cn("w-full h-full overflow-hidden block", className)}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0.0" />
        </linearGradient>
      </defs>

      {/* Area gradient under curve */}
      <path
        d={`${pathD} L ${points[points.length - 1].x.toFixed(1)} ${viewBoxHeight} L ${points[0].x.toFixed(1)} ${viewBoxHeight} Z`}
        fill={`url(#${gradientId})`}
      />

      {/* Main trend line */}
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
