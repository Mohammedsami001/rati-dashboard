"use client"

import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import type { Order } from "@/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line } from "recharts"
import { CheckCircle2Icon, RotateCcwIcon, ClockIcon, UsersIcon, ShieldCheckIcon, TrendingUpIcon } from "lucide-react"
import { KpiCard } from "@/components/ui/kpi-card"
import { PageHeader } from "@/components/ui/page-header"

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true)
  const [orders, setOrders] = useState<Order[]>([])
  const [dateRange, setDateRange] = useState("30days")

  useEffect(() => {
    api.getOrders().then((data) => {
      setOrders(data)
      setLoading(false)
    })
  }, [])

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-9 w-48 rounded-xl" />
        <div className="grid grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    )
  }

  const shipped = orders.filter((o) => o.status !== "New" && o.status !== "Cancelled").length
  const delivered = orders.filter((o) => o.status === "Delivered").length
  const rto = orders.filter((o) => o.status === "RTO").length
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
    { name: "Blue Dart Surface", successRate: 92, avgDays: 4.2 },
    { name: "Blue Dart Air Priority", successRate: 96, avgDays: 2.1 },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics & Fulfillment Insights"
        description="Comprehensive insights into delivery success ratios, RTO rates, transit durations and geographical density."
        actions={
          <Select value={dateRange} onValueChange={(v) => setDateRange(v ?? "30days")}>
            <SelectTrigger className="w-36 h-9 rounded-xl bg-white border-[#EAEFF5] text-xs font-semibold text-slate-700 shadow-2xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-[#EAEFF5]">
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="7days">Last 7 days</SelectItem>
              <SelectItem value="30days">Last 30 days</SelectItem>
              <SelectItem value="custom">Custom Range</SelectItem>
            </SelectContent>
          </Select>
        }
      />

      {/* 4 Performance Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Delivery Success Rate"
          value={`${deliverySuccessRate}%`}
          change="+3.4%"
          positiveIsGood={true}
          icon={<CheckCircle2Icon className="size-5" />}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
          sparklineColor="#10B981"
          sparklineData={[88, 89, 91, 90, 93, 92, 94]}
        />
        <KpiCard
          title="RTO Return Percentage"
          value={`${rtoPercentage}%`}
          change="-0.8%"
          positiveIsGood={true}
          icon={<RotateCcwIcon className="size-5" />}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
          sparklineColor="#F59E0B"
          sparklineData={[7.2, 6.8, 6.5, 6.1, 5.9, 5.8, 5.4]}
        />
        <KpiCard
          title="Avg Delivery Time"
          value="3.2 days"
          change="-0.4 days"
          positiveIsGood={true}
          icon={<ClockIcon className="size-5" />}
          iconBg="bg-slate-100"
          iconColor="text-slate-700"
          sparklineColor="#1E40AF"
          sparklineData={[4.2, 4.0, 3.8, 3.6, 3.5, 3.3, 3.2]}
        />
        <KpiCard
          title="Repeat Customer Rate"
          value="24.5%"
          change="+2.1%"
          positiveIsGood={true}
          icon={<UsersIcon className="size-5" />}
          iconBg="bg-slate-100"
          iconColor="text-slate-700"
          sparklineColor="#64748B"
          sparklineData={[20, 21, 22, 22.5, 23, 24, 24.5]}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="bg-white border-[#EAEFF5] rounded-2xl p-5 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.03)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#EAEFF5]">
            <CardTitle className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Revenue Realization Trend
            </CardTitle>
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
              +18.2% vs last month
            </span>
          </div>
          <ChartContainer config={{ revenue: { label: "Revenue", color: "#1E40AF" } }} className="h-[250px] w-full aspect-auto">
            <LineChart data={revenueTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line type="monotone" dataKey="revenue" stroke="#1E40AF" strokeWidth={2.5} dot={{ r: 3, fill: "#1E40AF" }} />
            </LineChart>
          </ChartContainer>
        </Card>

        <Card className="bg-white border-[#EAEFF5] rounded-2xl p-5 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.03)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#EAEFF5]">
            <CardTitle className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Orders Volume by State
            </CardTitle>
            <span className="text-xs text-slate-400">Top Destinations</span>
          </div>
          <ChartContainer config={{ orders: { label: "Orders", color: "#1E40AF" } }} className="h-[250px] w-full aspect-auto">
            <BarChart data={ordersByState} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis dataKey="state" type="category" tick={{ fontSize: 10, fill: "#64748B" }} width={90} axisLine={false} tickLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="orders" fill="#1E40AF" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ChartContainer>
        </Card>
      </div>

      {/* Courier Performance Card */}
      <Card className="bg-white border-[#EAEFF5] rounded-2xl shadow-[0_2px_12px_-4px_rgba(15,23,42,0.03)] overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#EAEFF5]">
          <CardTitle className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Courier Partner SLA Performance
          </CardTitle>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/60 border-b border-[#EAEFF5]">
                <TableHead className="text-xs font-semibold text-slate-500 h-10 px-5">Courier Service</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500 h-10">Delivery Success Rate</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500 h-10">Avg Transit Time</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500 h-10 text-right pr-5">SLA Adherence</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-[#EAEFF5]">
              {courierPerformance.map((c) => (
                <TableRow key={c.name} className="hover:bg-slate-50/80 transition-colors">
                  <TableCell className="font-semibold text-xs text-slate-900 px-5 py-3.5">
                    {c.name}
                  </TableCell>
                  <TableCell className="text-xs font-bold text-emerald-700 py-3.5">
                    {c.successRate}%
                  </TableCell>
                  <TableCell className="text-xs text-slate-600 font-medium py-3.5">
                    {c.avgDays} days
                  </TableCell>
                  <TableCell className="text-right py-3.5 pr-5">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                      <ShieldCheckIcon className="size-3" /> 99.2% on time
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  )
}
