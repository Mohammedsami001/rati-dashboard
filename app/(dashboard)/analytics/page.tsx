"use client"

import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import type { Order } from "@/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LineChart, Line } from "recharts"

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true)
  const [orders, setOrders] = useState<Order[]>([])
  const [dateRange, setDateRange] = useState("30days")

  useEffect(() => {
    api.getOrders().then(data => {
      setOrders(data)
      setLoading(false)
    })
  }, [])

  if (loading) {
    return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-96" /></div>
  }

  const shipped = orders.filter(o => o.status !== "New" && o.status !== "Cancelled").length
  const delivered = orders.filter(o => o.status === "Delivered").length
  const rto = orders.filter(o => o.status === "RTO").length
  const deliverySuccessRate = shipped > 0 ? ((delivered / shipped) * 100).toFixed(1) : "0"
  const rtoPercentage = shipped > 0 ? ((rto / shipped) * 100).toFixed(1) : "0"

  const ordersByState = [
    { state: "Maharashtra", orders: 28 },
    { state: "Delhi", orders: 15 },
    { state: "Karnataka", orders: 12 },
    { state: "Tamil Nadu", orders: 10 },
    { state: "Gujarat", orders: 8 },
    { state: "West Bengal", orders: 6 },
  ]

  const revenueTrend = [
    { day: "16 Oct", revenue: 45000 },
    { day: "17 Oct", revenue: 52000 },
    { day: "18 Oct", revenue: 48000 },
    { day: "19 Oct", revenue: 61000 },
    { day: "20 Oct", revenue: 55000 },
    { day: "21 Oct", revenue: 58000 },
    { day: "22 Oct", revenue: 86340 },
  ]

  const courierPerformance = [
    { name: "Surface", successRate: 92, avgDays: 4.2 },
    { name: "Air", successRate: 96, avgDays: 2.1 },
  ]

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Analytics</h1>
        <Select value={dateRange} onValueChange={v => setDateRange(v ?? "30days")}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="today">Today</SelectItem>
            <SelectItem value="7days">7 days</SelectItem>
            <SelectItem value="30days">30 days</SelectItem>
            <SelectItem value="custom">Custom</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="text-sm text-muted-foreground">Delivery Success Rate</div>
          <div className="text-2xl font-bold tabular-nums mt-1">{deliverySuccessRate}%</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-muted-foreground">RTO Percentage</div>
          <div className="text-2xl font-bold tabular-nums mt-1">{rtoPercentage}%</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-muted-foreground">Avg Delivery Time</div>
          <div className="text-2xl font-bold tabular-nums mt-1">3.2 days</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-muted-foreground">Repeat Customer Rate</div>
          <div className="text-2xl font-bold tabular-nums mt-1">24.5%</div>
        </Card>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base">Revenue Trend</CardTitle></CardHeader>
          <CardContent>
            <ChartContainer config={{ revenue: { label: "Revenue", color: "var(--chart-1)" } }} className="h-[260px] w-full aspect-auto">
              <LineChart data={revenueTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="day" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line type="monotone" dataKey="revenue" stroke="var(--chart-1)" strokeWidth={2} />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Orders by State</CardTitle></CardHeader>
          <CardContent>
            <ChartContainer config={{ orders: { label: "Orders", color: "var(--chart-1)" } }} className="h-[260px] w-full aspect-auto">
              <BarChart data={ordersByState} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis dataKey="state" type="category" tick={{ fontSize: 10 }} width={90} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="orders" fill="var(--chart-1)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Courier Performance</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto"><Table>
            <TableHeader>
              <TableRow>
                <TableHead>Service</TableHead>
                <TableHead>Success Rate</TableHead>
                <TableHead>Avg Delivery Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {courierPerformance.map(c => (
                <TableRow key={c.name}>
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell>{c.successRate}%</TableCell>
                  <TableCell>{c.avgDays} days</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table></div>
        </CardContent>
      </Card>
    </div>
  )
}
