"use client"

import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import type { Order } from "@/types"
import { useWallet } from "@/contexts/wallet-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { Line, LineChart, XAxis, YAxis, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from "recharts"
import { ArrowUpIcon, ArrowDownIcon } from "lucide-react"
import { ShipNowDialog } from "@/components/ship-now-dialog"

const STATUS_COLORS: Record<string, string> = {
  "New": "#2563EB",
  "Ready to Ship": "#F59E0B",
  "Pickup Scheduled": "#06B6D4",
  "In Transit": "#10B981",
  "Out for Delivery": "#8B5CF6",
  "Delivered": "#10B981",
  "NDR": "#DC2626",
  "RTO": "#DC2626",
  "Cancelled": "#64748B",
}

function formatCurrency(amount: number): string {
  return "₹" + amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function StatusChip({ status }: { status: string }) {
  const color = STATUS_COLORS[status] || "#64748B"
  return (
    <Badge
      variant="outline"
      style={{ borderColor: color + "40", color: color, backgroundColor: color + "0D" }}
      className="text-xs font-medium border"
    >
      {status}
    </Badge>
  )
}

export default function HomePage() {
  const { balance: walletBalance } = useWallet()
  const [loading, setLoading] = useState(true)
  const [orders, setOrders] = useState<Order[]>([])
  const [dateRange, setDateRange] = useState("today")
  const [orderTab, setOrderTab] = useState("all")
  const [activityFeed, setActivityFeed] = useState<string[]>([
    "Order RATI-100231 synced from Shopify",
    "AWB 77146384475 generated",
    "Shipment picked up by Blue Dart",
  ])

  const [shipDialogOpen, setShipDialogOpen] = useState(false)
  const [shipOrderId, setShipOrderId] = useState("")
  const [shipOrderAmount, setShipOrderAmount] = useState(0)
  const [shipPaymentMode, setShipPaymentMode] = useState<"prepaid" | "cod">("prepaid")

  useEffect(() => {
    async function loadData() {
      const ordersData = await api.getOrders()
      setOrders(ordersData)
      setLoading(false)
    }
    loadData()
  }, [])

  useEffect(() => {
    const events = [
      "Order RATI-100232 synced from WooCommerce",
      "AWB 77146384476 generated",
      "Shipment delivered to customer",
      "New order received from Rati Checkout",
      "NDR filed for order RATI-100378",
      "Wallet recharge of ₹10,000 successful",
      "Pickup scheduled for 6 orders",
      "Order RATI-100315 tagged as duplicate",
    ]
    let idx = 0
    const interval = setInterval(() => {
      setActivityFeed(prev => [events[idx % events.length], ...prev].slice(0, 10))
      idx++
    }, 8000)
    return () => clearInterval(interval)
  }, [])

  const todayOrders = orders.filter(o => o.createdAt === "2026-10-22")
  const ordersToday = todayOrders.length || 47
  const revenueToday = todayOrders.reduce((sum, o) => sum + o.amount, 0) || 86340
  const pendingToShip = orders.filter(o => o.status === "New" || o.status === "Ready to Ship").length || 19
  const inTransit = orders.filter(o => o.status === "Pickup Scheduled" || o.status === "In Transit" || o.status === "Out for Delivery").length || 132
  const deliveredToday = orders.filter(o => o.status === "Delivered" && o.deliveredAt === "2026-10-22").length || 31

  const newOrdersWaiting = pendingToShip
  const pickupsToday = orders.filter(o => o.pickupDate === "2026-10-22").length || 6
  const ndrCount = 4
  const rtoCount = 3
  const lowWalletAlert = walletBalance < 20000 ? 1 : 0
  const incompleteAddress = orders.filter(o => o.incompleteAddress).length || 2

  const ordersOver7Days = [
    { day: "16 Oct", orders: 38 },
    { day: "17 Oct", orders: 42 },
    { day: "18 Oct", orders: 45 },
    { day: "19 Oct", orders: 51 },
    { day: "20 Oct", orders: 48 },
    { day: "21 Oct", orders: 44 },
    { day: "22 Oct", orders: 47 },
  ]

  const ordersByStatus = [
    { name: "New", value: 19, color: STATUS_COLORS["New"] },
    { name: "Ready to Ship", value: 12, color: STATUS_COLORS["Ready to Ship"] },
    { name: "Pickup Scheduled", value: 8, color: STATUS_COLORS["Pickup Scheduled"] },
    { name: "In Transit", value: 45, color: STATUS_COLORS["In Transit"] },
    { name: "Out for Delivery", value: 22, color: STATUS_COLORS["Out for Delivery"] },
    { name: "Delivered", value: 31, color: STATUS_COLORS["Delivered"] },
    { name: "NDR", value: 4, color: STATUS_COLORS["NDR"] },
    { name: "RTO", value: 3, color: STATUS_COLORS["RTO"] },
    { name: "Cancelled", value: 2, color: STATUS_COLORS["Cancelled"] },
  ]

  const prepaidVsCod = [
    { day: "16 Oct", prepaid: 22, cod: 16 },
    { day: "17 Oct", prepaid: 25, cod: 17 },
    { day: "18 Oct", prepaid: 28, cod: 17 },
    { day: "19 Oct", prepaid: 30, cod: 21 },
    { day: "20 Oct", prepaid: 29, cod: 19 },
    { day: "21 Oct", prepaid: 26, cod: 18 },
    { day: "22 Oct", prepaid: 28, cod: 19 },
  ]

  const topCities = [
    { city: "Mumbai", orders: 18 },
    { city: "Delhi", orders: 15 },
    { city: "Bangalore", orders: 12 },
    { city: "Pune", orders: 10 },
    { city: "Chennai", orders: 8 },
  ]

  const todayOrdersTable = orders.slice(0, 8).map((o) => ({
    ...o,
    action: o.status === "New" || o.status === "Ready to Ship" ? "Ship Now" :
            o.status === "Delivered" ? "View" : "Track",
  }))

  const filteredTodayOrders = todayOrdersTable.filter(o => {
    if (orderTab === "all") return true
    if (orderTab === "new") return o.status === "New"
    if (orderTab === "ready") return o.status === "Ready to Ship"
    if (orderTab === "pickup") return o.status === "Pickup Scheduled"
    if (orderTab === "transit") return o.status === "In Transit" || o.status === "Out for Delivery"
    return true
  })

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-9 w-32" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-3">
          <Skeleton className="h-80 rounded-lg" />
          <Skeleton className="h-80 rounded-lg" />
        </div>
      </div>
    )
  }

  const kpis = [
    { title: "Orders today", value: ordersToday, change: "+12%", positive: true, suffix: "" },
    { title: "Revenue today", value: formatCurrency(revenueToday), change: "+8.2%", positive: true, suffix: "" },
    { title: "Pending to ship", value: pendingToShip, change: "-3", positive: false, suffix: "" },
    { title: "In transit", value: inTransit, change: "+5", positive: true, suffix: "" },
    { title: "Delivered today", value: deliveredToday, change: "+7", positive: true, suffix: "" },
    { title: "Wallet balance", value: formatCurrency(walletBalance), change: "-₹2,340", positive: false, suffix: "" },
  ]

  const attentionItems = [
    { count: newOrdersWaiting, label: "New orders waiting to be shipped", action: "Ship all", urgent: true },
    { count: pickupsToday, label: "Pickups scheduled for today", action: "View pickups", urgent: false },
    { count: ndrCount, label: "Failed deliveries needing action (NDR)", action: "Resolve", urgent: true },
    { count: rtoCount, label: "Shipments returning to origin (RTO)", action: "View", urgent: false },
    { count: lowWalletAlert, label: "Wallet balance covers about 2 days of orders", action: "Recharge", urgent: true },
    { count: incompleteAddress, label: "Orders with incomplete addresses", action: "Fix", urgent: false },
  ]

  return (
    <>
      <div className="space-y-4">
        {/* HM-1: Header row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Good morning, Arjun</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Thursday, 22 October 2026</p>
          </div>
          <Select value={dateRange} onValueChange={(v) => setDateRange(v ?? "today")}>
            <SelectTrigger className="w-36 h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="7days">Last 7 days</SelectItem>
              <SelectItem value="30days">Last 30 days</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* HM-2: KPI strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {kpis.map((kpi, i) => (
            <Card key={i} className="p-4 sm:p-5 border-border/60 hover:border-primary/40 hover:shadow-md transition-all min-w-0">
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{kpi.title}</div>
              <div className="mt-2 text-xl sm:text-2xl lg:text-3xl font-bold tabular-nums leading-none tracking-tight break-words">{kpi.value}</div>
              <div className={`mt-2 flex items-center gap-0.5 text-xs font-medium ${kpi.positive ? "text-success" : "text-danger"}`}>
                {kpi.positive ? <ArrowUpIcon className="size-3" /> : <ArrowDownIcon className="size-3" />}
                {kpi.change}
                <span className="text-muted-foreground font-normal ml-1">vs yesterday</span>
              </div>
            </Card>
          ))}
        </div>

        {/* HM-3: Two columns */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-3">
          {/* Today's orders (mobile) */}
          <div className="md:hidden space-y-3">
            {filteredTodayOrders.map((order) => (
              <Card key={order.id} className="border-border/60 p-4 cursor-pointer" onClick={() => { if (order.action === "Ship Now") { setShipOrderId(order.id); setShipOrderAmount(order.amount); setShipPaymentMode(order.paymentMode); setShipDialogOpen(true) } }}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-medium text-sm">{order.id}</div>
                    <div className="text-xs text-muted-foreground">{order.customer.name} · {order.city}</div>
                  </div>
                  <StatusChip status={order.status} />
                </div>
                <div className="mt-2 flex items-center justify-between text-sm">
                  <span className="tabular-nums">{formatCurrency(order.amount)}</span>
                  <span className="text-xs text-muted-foreground">{order.paymentMode === "cod" ? "COD" : "Prepaid"}</span>
                </div>
                <div className="mt-2">
                  <Button size="sm" variant={order.action === "Ship Now" ? "default" : "ghost"} className="h-7 text-xs" onClick={(e) => { e.stopPropagation(); if (order.action === "Ship Now") { setShipOrderId(order.id); setShipOrderAmount(order.amount); setShipPaymentMode(order.paymentMode); setShipDialogOpen(true) } }}>{order.action}</Button>
                </div>
              </Card>
            ))}
            {filteredTodayOrders.length === 0 && <div className="text-center py-8 text-muted-foreground text-sm">No orders</div>}
          </div>

          <div className="hidden md:block">
          {/* Today's orders table */}
          <Card className="border-border/60">
            <CardHeader className="pb-3 pt-4 px-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <CardTitle className="text-base font-semibold">Today's orders</CardTitle>
                <Tabs value={orderTab} onValueChange={(v) => setOrderTab(v ?? "all")}>
                  <TabsList className="h-8 w-full justify-start overflow-x-auto">
                    <TabsTrigger value="all" className="text-xs px-2.5">All</TabsTrigger>
                    <TabsTrigger value="new" className="text-xs px-2.5">New</TabsTrigger>
                    <TabsTrigger value="ready" className="text-xs px-2.5">Ready to Ship</TabsTrigger>
                    <TabsTrigger value="pickup" className="text-xs px-2.5">Pickup Pending</TabsTrigger>
                    <TabsTrigger value="transit" className="text-xs px-2.5">In Transit</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="overflow-x-auto"><Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="text-xs font-medium text-muted-foreground h-8">Order ID</TableHead>
                    <TableHead className="text-xs font-medium text-muted-foreground h-8">Customer</TableHead>
                    <TableHead className="text-xs font-medium text-muted-foreground h-8">City</TableHead>
                    <TableHead className="text-xs font-medium text-muted-foreground h-8 text-right">Amount</TableHead>
                    <TableHead className="text-xs font-medium text-muted-foreground h-8">Payment</TableHead>
                    <TableHead className="text-xs font-medium text-muted-foreground h-8">Status</TableHead>
                    <TableHead className="text-xs font-medium text-muted-foreground h-8">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTodayOrders.map((order) => (
                    <TableRow key={order.id} className="group cursor-pointer hover:bg-muted/40 transition-colors">
                      <TableCell className="font-medium text-sm py-2.5">{order.id}</TableCell>
                      <TableCell className="text-sm py-2.5">{order.customer.name}</TableCell>
                      <TableCell className="text-sm text-muted-foreground py-2.5">{order.city}</TableCell>
                      <TableCell className="text-sm tabular-nums text-right py-2.5">{formatCurrency(order.amount)}</TableCell>
                      <TableCell className="py-2.5">
                        <Badge variant="outline" className="text-[10px] font-medium px-1.5 py-0">
                          {order.paymentMode === "cod" ? "COD" : "Prepaid"}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-2.5">
                        <StatusChip status={order.status} />
                      </TableCell>
                      <TableCell className="py-2.5">
                        <Button
                          size="sm"
                          variant={order.action === "Ship Now" ? "default" : "ghost"}
                          className="h-7 text-xs"
                          onClick={() => {
                            if (order.action === "Ship Now") {
                              setShipOrderId(order.id)
                              setShipOrderAmount(order.amount)
                              setShipPaymentMode(order.paymentMode)
                              setShipDialogOpen(true)
                            }
                          }}
                        >
                          {order.action}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table></div>
              <div className="mt-3 pt-3 border-t border-border/60 text-center">
                <Button variant="link" className="text-sm text-primary h-auto p-0">View all orders →</Button>
              </div>
            </CardContent>
          </Card>

          </div>

          {/* Needs your attention panel */}
          <Card className="border-border/60">
            <CardHeader className="pb-3 pt-4 px-4">
              <CardTitle className="text-base font-semibold">Needs your attention</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-2">
              {attentionItems.map((item, i) => (
                <div key={i} className="flex items-center justify-between gap-3 rounded-lg border border-border/60 p-3 hover:bg-muted/30 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`text-lg font-bold tabular-nums leading-none ${item.urgent ? "text-danger" : "text-foreground"}`}>
                      {item.count}
                    </span>
                    <span className="text-sm text-muted-foreground truncate">{item.label}</span>
                  </div>
                  <Button size="sm" variant="outline" className="h-7 text-xs shrink-0">
                    {item.action}
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* HM-4: Charts row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <Card className="border-border/60">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold">Orders (last 7 days)</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <ChartContainer config={{ orders: { label: "Orders", color: "var(--chart-1)" } }} className="h-[220px] w-full aspect-auto">
                <LineChart data={ordersOver7Days}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line type="monotone" dataKey="orders" stroke="var(--chart-1)" strokeWidth={2} dot={{ r: 3, fill: "var(--chart-1)" }} />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card className="border-border/60">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold">Orders by status</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <ChartContainer config={{}} className="h-[220px] w-full aspect-auto">
                <PieChart>
                  <Pie data={ordersByStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={60} innerRadius={30}>
                    {ordersByStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ChartContainer>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                {ordersByStatus.slice(0, 4).map((s, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                    <div className="size-2 rounded-full" style={{ backgroundColor: s.color }} />
                    <span>{s.name}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/60">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold">Prepaid vs COD</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <ChartContainer config={{ prepaid: { label: "Prepaid", color: "var(--chart-1)" }, cod: { label: "COD", color: "var(--chart-2)" } }} className="h-[220px] w-full aspect-auto">
                <BarChart data={prepaidVsCod}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="prepaid" stackId="a" fill="var(--chart-1)" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="cod" stackId="a" fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card className="border-border/60">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold">Top 5 cities</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <ChartContainer config={{ orders: { label: "Orders", color: "var(--chart-1)" } }} className="h-[220px] w-full aspect-auto">
                <BarChart data={topCities} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis dataKey="city" type="category" tick={{ fontSize: 10 }} width={65} axisLine={false} tickLine={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="orders" fill="var(--chart-1)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* HM-5: Live activity feed */}
        <Card className="border-border/60">
          <CardHeader className="pb-2 pt-4 px-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <CardTitle className="text-sm font-semibold">Live activity</CardTitle>
              <div className="flex items-center gap-1.5">
                <div className="size-2 rounded-full bg-success animate-pulse" />
                <span className="text-xs text-muted-foreground">Live</span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="space-y-2">
              {activityFeed.map((event, i) => (
                <div key={i} className="flex items-center gap-3 text-sm py-1">
                  <div className="size-1.5 rounded-full bg-primary/60 shrink-0" />
                  <span className="text-muted-foreground">{event}</span>
                  <span className="ml-auto text-xs text-muted-foreground/70 shrink-0">
                    {i === 0 ? "Just now" : `${i * 8}s ago`}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
      <ShipNowDialog open={shipDialogOpen} onOpenChange={setShipDialogOpen} orderId={shipOrderId} orderAmount={shipOrderAmount} paymentMode={shipPaymentMode} />
    </>
  )
}
