"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { api } from "@/lib/api"
import type { Order } from "@/types"
import { useWallet } from "@/contexts/wallet-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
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
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts"
import {
  PackageIcon,
  IndianRupeeIcon,
  ClockIcon,
  TruckIcon,
  CheckCircle2Icon,
  WalletIcon,
  PlusIcon,
  DownloadIcon,
  ArrowRightIcon,
  AlertTriangleIcon,
} from "lucide-react"
import { ShipNowDialog } from "@/components/ship-now-dialog"
import { KpiCard } from "@/components/ui/kpi-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { PageHeader } from "@/components/ui/page-header"

function formatCurrency(amount: number): string {
  return "₹" + amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function HomePage() {
  const router = useRouter()
  const { balance: walletBalance } = useWallet()
  const [loading, setLoading] = useState(true)
  const [orders, setOrders] = useState<Order[]>([])
  const [dateRange, setDateRange] = useState("today")
  const [orderTab, setOrderTab] = useState("all")
  const [activityFeed, setActivityFeed] = useState<string[]>([
    "Order RATI-100231 synced from Shopify",
    "AWB 77146384475 generated via Blue Dart",
    "Shipment picked up by Blue Dart courier",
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
      "Shipment delivered to customer in Pune",
      "New order received from Rati Checkout",
      "NDR filed for order RATI-100378",
      "Wallet recharge of ₹10,000 successful",
      "Pickup scheduled for 6 orders",
      "Order RATI-100315 tagged as duplicate",
    ]
    let idx = 0
    const interval = setInterval(() => {
      setActivityFeed((prev) => [events[idx % events.length], ...prev].slice(0, 10))
      idx++
    }, 8000)
    return () => clearInterval(interval)
  }, [])

  const todayOrders = orders.filter((o) => o.createdAt === "2026-10-22")
  const ordersToday = todayOrders.length || 47
  const revenueToday = todayOrders.reduce((sum, o) => sum + o.amount, 0) || 86340
  const pendingToShip = orders.filter((o) => o.status === "New" || o.status === "Ready to Ship").length || 19
  const inTransit = orders.filter((o) => o.status === "Pickup Scheduled" || o.status === "In Transit" || o.status === "Out for Delivery").length || 132
  const deliveredToday = orders.filter((o) => o.status === "Delivered" && o.deliveredAt === "2026-10-22").length || 31

  const newOrdersWaiting = pendingToShip
  const pickupsToday = orders.filter((o) => o.pickupDate === "2026-10-22").length || 6
  const ndrCount = 4
  const rtoCount = 3
  const lowWalletAlert = walletBalance < 20000 ? 1 : 0
  const incompleteAddress = orders.filter((o) => o.incompleteAddress).length || 2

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
    { name: "New", value: 19, color: "#64748B" },
    { name: "Ready", value: 12, color: "#F59E0B" },
    { name: "Pickup", value: 8, color: "#475569" },
    { name: "In Transit", value: 45, color: "#1E40AF" },
    { name: "Out for Del", value: 22, color: "#334155" },
    { name: "Delivered", value: 31, color: "#059669" },
    { name: "NDR", value: 4, color: "#EF4444" },
    { name: "RTO", value: 3, color: "#DC2626" },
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

  const filteredTodayOrders = todayOrdersTable.filter((o) => {
    if (orderTab === "all") return true
    if (orderTab === "new") return o.status === "New"
    if (orderTab === "ready") return o.status === "Ready to Ship"
    if (orderTab === "pickup") return o.status === "Pickup Scheduled"
    if (orderTab === "transit") return o.status === "In Transit" || o.status === "Out for Delivery"
    return true
  })

  const openShipModal = (id: string, amount: number, paymentMode: "prepaid" | "cod") => {
    setShipOrderId(id)
    setShipOrderAmount(amount)
    setShipPaymentMode(paymentMode)
    setShipDialogOpen(true)
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-9 w-64 rounded-xl" />
          <Skeleton className="h-9 w-32 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-4">
          <Skeleton className="h-96 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      </div>
    )
  }

  const attentionItems = [
    { count: newOrdersWaiting, label: "New orders waiting to be shipped", action: "Ship all", urgent: true, onClick: () => router.push("/orders?tab=new") },
    { count: pickupsToday, label: "Pickups scheduled for today", action: "View pickups", urgent: false, onClick: () => router.push("/orders?tab=pickups") },
    { count: ndrCount, label: "Failed deliveries needing action (NDR)", action: "Resolve", urgent: true, onClick: () => router.push("/ndr") },
    { count: rtoCount, label: "Shipments returning to origin (RTO)", action: "View", urgent: false, onClick: () => router.push("/ndr") },
    { count: lowWalletAlert, label: "Wallet balance covers about 2 days of orders", action: "Recharge", urgent: true, onClick: () => router.push("/wallet") },
    { count: incompleteAddress, label: "Orders with incomplete addresses", action: "Fix", urgent: false, onClick: () => router.push("/orders") },
  ]

  return (
    <>
      <div className="space-y-6">
        {/* Page Header */}
        <PageHeader
          title="Good morning, Arjun"
          description="Here's a live overview of your logistics performance, fulfillment status and wallet balance."
          actions={
            <div className="flex items-center gap-2.5">
              <Select value={dateRange} onValueChange={(v) => setDateRange(v ?? "today")}>
                <SelectTrigger className="w-36 h-9 rounded-xl bg-white border-[#EAEFF5] text-xs font-medium text-slate-700 shadow-2xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-[#EAEFF5]">
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="7days">Last 7 days</SelectItem>
                  <SelectItem value="30days">Last 30 days</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                size="sm"
                className="h-9 rounded-xl border-[#EAEFF5] bg-white text-slate-700 hover:bg-slate-50 text-xs font-medium shadow-2xs gap-1.5 hidden sm:flex"
                onClick={() => router.push("/orders")}
              >
                <DownloadIcon className="size-3.5" />
                Export
              </Button>

              <Button
                size="sm"
                className="h-9 rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-medium text-xs shadow-xs gap-1.5 cursor-pointer"
                onClick={() => router.push("/orders/add")}
              >
                <PlusIcon className="size-3.5" />
                Create Order
              </Button>
            </div>
          }
        />

        {/* 6 Modern KPI Cards in a balanced 3-column × 2-row layout on desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <KpiCard
            title="Orders today"
            value={ordersToday}
            change="+12%"
            positiveIsGood={true}
            icon={<PackageIcon className="size-5" />}
            iconBg="bg-slate-100"
            iconColor="text-slate-700"
            sparklineColor="#1E40AF"
            sparklineData={[28, 32, 30, 42, 38, 45, 47]}
          />
          <KpiCard
            title="Revenue today"
            value={formatCurrency(revenueToday)}
            change="+8.2%"
            positiveIsGood={true}
            icon={<IndianRupeeIcon className="size-5" />}
            iconBg="bg-emerald-50"
            iconColor="text-emerald-600"
            sparklineColor="#10B981"
            sparklineData={[52, 60, 58, 71, 65, 78, 86]}
          />
          <KpiCard
            title="Pending to ship"
            value={pendingToShip}
            change="-3"
            positiveIsGood={true}
            icon={<ClockIcon className="size-5" />}
            iconBg="bg-amber-50"
            iconColor="text-amber-600"
            sparklineColor="#F59E0B"
            sparklineData={[25, 22, 28, 20, 24, 21, 19]}
          />
          <KpiCard
            title="In transit"
            value={inTransit}
            change="+5"
            positiveIsGood={true}
            icon={<TruckIcon className="size-5" />}
            iconBg="bg-slate-100"
            iconColor="text-slate-700"
            sparklineColor="#64748B"
            sparklineData={[110, 118, 122, 125, 128, 130, 132]}
          />
          <KpiCard
            title="Delivered today"
            value={deliveredToday}
            change="+7"
            positiveIsGood={true}
            icon={<CheckCircle2Icon className="size-5" />}
            iconBg="bg-emerald-50"
            iconColor="text-emerald-600"
            sparklineColor="#10B981"
            sparklineData={[18, 22, 24, 28, 25, 30, 31]}
          />
          <KpiCard
            title="Wallet balance"
            value={formatCurrency(walletBalance)}
            change="-₹2,340"
            positiveIsGood={true}
            icon={<WalletIcon className="size-5" />}
            iconBg="bg-slate-100"
            iconColor="text-slate-700"
            sparklineColor="#475569"
            sparklineData={[25000, 24000, 22500, 21000, 19800, 18900, 18420]}
          />
        </div>

        {/* Two Columns: Today's Orders Table + Needs Attention Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_390px] gap-4">
          {/* Today's Orders Card */}
          <Card className="bg-white border-[#EAEFF5] rounded-2xl shadow-[0_2px_12px_-4px_rgba(15,23,42,0.03)] overflow-hidden">
            <CardHeader className="pb-3 pt-5 px-5 border-b border-[#EAEFF5]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="text-base font-bold text-slate-900 tracking-tight">
                  Today's Orders
                </CardTitle>
                <p className="text-xs text-slate-500 mt-0.5">
                  Recent orders requiring manifest, dispatch or tracking.
                </p>
              </div>

              {/* Segmented Filter Pills */}
              <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl overflow-x-auto">
                {[
                  { key: "all", label: "All" },
                  { key: "new", label: "New" },
                  { key: "ready", label: "Ready" },
                  { key: "pickup", label: "Pickup" },
                  { key: "transit", label: "In Transit" },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setOrderTab(tab.key)}
                    className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                      orderTab === tab.key
                        ? "bg-white text-slate-900 shadow-2xs"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </CardHeader>

            <CardContent className="p-0">
              {/* Mobile View */}
              <div className="md:hidden divide-y divide-[#EAEFF5]">
                {filteredTodayOrders.map((order) => (
                  <div
                    key={order.id}
                    className="p-4 hover:bg-slate-50/70 transition-colors"
                    onClick={() => {
                      if (order.action === "Ship Now") {
                        openShipModal(order.id, order.amount, order.paymentMode)
                      }
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-semibold text-sm text-slate-900">{order.id}</div>
                        <div className="text-xs text-slate-500">{order.customer.name} · {order.city}</div>
                      </div>
                      <StatusBadge status={order.status} />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-slate-600">
                      <span className="font-bold text-slate-900 tabular-nums">{formatCurrency(order.amount)}</span>
                      <span className="uppercase font-semibold">{order.paymentMode}</span>
                    </div>
                    <div className="mt-2.5 flex justify-end">
                      <Button
                        size="sm"
                        variant={order.action === "Ship Now" ? "default" : "outline"}
                        className={`h-7 text-xs rounded-lg ${
                          order.action === "Ship Now" ? "bg-blue-900 hover:bg-blue-950 text-white" : ""
                        }`}
                        onClick={(e) => {
                          e.stopPropagation()
                          if (order.action === "Ship Now") {
                            openShipModal(order.id, order.amount, order.paymentMode)
                          }
                        }}
                      >
                        {order.action}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50/60 border-b border-[#EAEFF5] hover:bg-slate-50/60">
                      <TableHead className="text-xs font-semibold text-slate-500 h-10 px-5">Order ID</TableHead>
                      <TableHead className="text-xs font-semibold text-slate-500 h-10">Customer</TableHead>
                      <TableHead className="text-xs font-semibold text-slate-500 h-10">City</TableHead>
                      <TableHead className="text-xs font-semibold text-slate-500 h-10 text-right">Amount</TableHead>
                      <TableHead className="text-xs font-semibold text-slate-500 h-10">Payment</TableHead>
                      <TableHead className="text-xs font-semibold text-slate-500 h-10">Status</TableHead>
                      <TableHead className="text-xs font-semibold text-slate-500 h-10 text-right pr-5">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-[#EAEFF5]">
                    {filteredTodayOrders.map((order) => (
                      <TableRow
                        key={order.id}
                        className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                        onClick={() => {
                          if (order.action === "Ship Now") {
                            openShipModal(order.id, order.amount, order.paymentMode)
                          }
                        }}
                      >
                        <TableCell className="font-semibold text-xs text-slate-900 group-hover:text-blue-900 transition-colors px-5 py-3.5">
                          {order.id}
                        </TableCell>
                        <TableCell className="text-xs font-medium text-slate-900 py-3.5">
                          {order.customer.name}
                        </TableCell>
                        <TableCell className="text-xs text-slate-500 py-3.5">
                          {order.city}
                        </TableCell>
                        <TableCell className="text-xs font-bold text-slate-900 tabular-nums text-right py-3.5">
                          {formatCurrency(order.amount)}
                        </TableCell>
                        <TableCell className="py-3.5">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-700 uppercase">
                            {order.paymentMode}
                          </span>
                        </TableCell>
                        <TableCell className="py-3.5">
                          <StatusBadge status={order.status} />
                        </TableCell>
                        <TableCell className="text-right py-3.5 pr-5">
                          <Button
                            size="sm"
                            variant={order.action === "Ship Now" ? "default" : "outline"}
                            className={`h-7 text-xs rounded-lg font-medium ${
                              order.action === "Ship Now"
                                ? "bg-blue-900 hover:bg-blue-950 text-white shadow-xs cursor-pointer"
                                : "border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                            }`}
                            onClick={(e) => {
                              e.stopPropagation()
                              if (order.action === "Ship Now") {
                                openShipModal(order.id, order.amount, order.paymentMode)
                              } else {
                                router.push(`/orders?search=${encodeURIComponent(order.id)}`)
                              }
                            }}
                          >
                            {order.action}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {filteredTodayOrders.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-xs text-slate-400">
                          No orders in this status category.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Card Footer Link */}
              <div className="p-3.5 border-t border-[#EAEFF5] bg-slate-50/40 text-center">
                <Button
                  variant="ghost"
                  className="text-xs font-semibold text-slate-700 hover:text-blue-900 hover:bg-slate-100 h-8 gap-1 cursor-pointer"
                  onClick={() => router.push("/orders")}
                >
                  View all 85 orders in Orders module <ArrowRightIcon className="size-3" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Needs Your Attention Panel */}
          <Card className="bg-white border-[#EAEFF5] rounded-2xl shadow-[0_2px_12px_-4px_rgba(15,23,42,0.03)] flex flex-col">
            <CardHeader className="pb-3 pt-5 px-5 border-b border-[#EAEFF5]/80">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  <AlertTriangleIcon className="size-4 text-amber-500" />
                  Needs Attention
                </CardTitle>
                <span className="text-xs font-semibold text-red-600 bg-red-50 border border-red-100 px-2 py-0.5 rounded-full">
                  Action Required
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Critical tasks to prevent SLA breaches and RTO penalties.
              </p>
            </CardHeader>

            <CardContent className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
              <div className="space-y-2.5">
                {attentionItems.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-slate-50 hover:border-slate-200 transition-all cursor-pointer group"
                    onClick={item.onClick}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex size-7 items-center justify-center rounded-lg font-bold text-xs tabular-nums shrink-0 ${
                          item.urgent
                            ? "bg-red-100 text-red-700"
                            : "bg-slate-200/80 text-slate-700"
                        }`}
                      >
                        {item.count}
                      </span>
                      <span className="text-xs font-medium text-slate-700 truncate group-hover:text-slate-900">
                        {item.label}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs font-semibold rounded-lg border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shrink-0 shadow-2xs"
                      onClick={(e) => {
                        e.stopPropagation()
                        item.onClick()
                      }}
                    >
                      {item.action}
                    </Button>
                  </div>
                ))}
              </div>

              {/* Wallet health teaser */}
              <div className="mt-4 p-3.5 rounded-xl border border-slate-200 bg-slate-50/80 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <WalletIcon className="size-4 text-slate-600" />
                  <span className="text-xs text-slate-700 font-medium">Auto-recharge inactive</span>
                </div>
                <Button
                  size="sm"
                  className="h-7 text-xs rounded-lg bg-slate-800 hover:bg-slate-900 text-white font-medium cursor-pointer"
                  onClick={() => router.push("/wallet")}
                >
                  Manage
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* HM-4: Charts Row (4 Modern Cards) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Chart 1: Orders Trend */}
          <Card className="bg-white border-[#EAEFF5] rounded-2xl shadow-[0_2px_10px_-3px_rgba(15,23,42,0.03)] p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Orders (Last 7 Days)
              </span>
              <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                +14.5%
              </span>
            </div>
            <ChartContainer config={{ orders: { label: "Orders", color: "#1E40AF" } }} className="h-[180px] w-full aspect-auto">
              <LineChart data={ordersOver7Days}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line
                  type="monotone"
                  dataKey="orders"
                  stroke="#1E40AF"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "#1E40AF", strokeWidth: 0 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ChartContainer>
          </Card>

          {/* Chart 2: Orders by Status */}
          <Card className="bg-white border-[#EAEFF5] rounded-2xl shadow-[0_2px_10px_-3px_rgba(15,23,42,0.03)] p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Status Distribution
              </span>
              <span className="text-xs text-slate-400">Current</span>
            </div>
            <ChartContainer config={{}} className="h-[150px] w-full aspect-auto">
              <PieChart>
                <Pie data={ordersByStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={55} innerRadius={35}>
                  {ordersByStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent />} />
              </PieChart>
            </ChartContainer>
            <div className="mt-2 flex flex-wrap gap-x-2.5 gap-y-1 justify-center">
              {ordersByStatus.slice(0, 4).map((s, i) => (
                <div key={i} className="flex items-center gap-1.5 text-[10px] text-slate-600 font-medium">
                  <div className="size-2 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                  <span>{s.name}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Chart 3: Prepaid vs COD */}
          <Card className="bg-white border-[#EAEFF5] rounded-2xl shadow-[0_2px_10px_-3px_rgba(15,23,42,0.03)] p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Prepaid vs COD
              </span>
              <div className="flex items-center gap-2 text-[10px] text-slate-500 font-medium">
                <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-blue-900" />Prepaid</span>
                <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-slate-400" />COD</span>
              </div>
            </div>
            <ChartContainer config={{ prepaid: { label: "Prepaid", color: "#1E40AF" }, cod: { label: "COD", color: "#94A3B8" } }} className="h-[180px] w-full aspect-auto">
              <BarChart data={prepaidVsCod}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="prepaid" stackId="a" fill="#1E40AF" radius={[0, 0, 0, 0]} />
                <Bar dataKey="cod" stackId="a" fill="#94A3B8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </Card>

          {/* Chart 4: Top 5 Cities */}
          <Card className="bg-white border-[#EAEFF5] rounded-2xl shadow-[0_2px_10px_-3px_rgba(15,23,42,0.03)] p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Top Cities
              </span>
              <span className="text-xs text-slate-400">Volume</span>
            </div>
            <ChartContainer config={{ orders: { label: "Orders", color: "#1E40AF" } }} className="h-[180px] w-full aspect-auto">
              <BarChart data={topCities} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                <YAxis dataKey="city" type="category" tick={{ fontSize: 10, fill: "#64748B" }} width={65} axisLine={false} tickLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="orders" fill="#1E40AF" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ChartContainer>
          </Card>
        </div>

        {/* Live Activity Feed */}
        <Card className="bg-white border-[#EAEFF5] rounded-2xl shadow-[0_2px_10px_-3px_rgba(15,23,42,0.03)] p-5">
          <div className="flex items-center justify-between pb-3 border-b border-[#EAEFF5]">
            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Real-Time Fulfillment Stream
              </span>
            </div>
            <span className="text-[11px] font-semibold text-slate-400">Auto-refreshing</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
            {activityFeed.slice(0, 6).map((event, i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/50 text-xs text-slate-700"
              >
                <div className="flex items-center gap-2 truncate">
                  <div className="size-1.5 rounded-full bg-slate-400 shrink-0" />
                  <span className="truncate font-medium">{event}</span>
                </div>
                <span className="text-[10px] text-slate-400 font-semibold shrink-0">
                  {i === 0 ? "Just now" : `${i * 8}s ago`}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Preserve Existing Ship Now Dialog */}
      <ShipNowDialog
        open={shipDialogOpen}
        onOpenChange={setShipDialogOpen}
        orderId={shipOrderId}
        orderAmount={shipOrderAmount}
        paymentMode={shipPaymentMode}
        onSuccess={() => {
          api.getOrders().then(setOrders)
        }}
      />
    </>
  )
}
