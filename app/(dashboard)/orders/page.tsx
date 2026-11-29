"use client"

import { useEffect, useState, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { api } from "@/lib/api"
import type { Order } from "@/types"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Skeleton } from "@/components/ui/skeleton"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import {
  SearchIcon,
  FilterIcon,
  DownloadIcon,
  PlusIcon,
  SlidersHorizontalIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  TruckIcon,
  PackageIcon,
  CalendarIcon,
  XIcon,
  UploadCloudIcon,
} from "lucide-react"
import { toast } from "sonner"
import { ShipNowDialog } from "@/components/ship-now-dialog"
import { ImportOrdersDialog } from "@/components/import-orders-dialog"
import { StatusBadge } from "@/components/ui/status-badge"
import { PageHeader } from "@/components/ui/page-header"

function formatCurrency(amount: number): string {
  return "₹" + amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const TABS = [
  "All",
  "New",
  "Ready to Ship",
  "Pickups & Manifest",
  "In Transit",
  "Delivered",
  "NDR",
  "RTO",
  "Cancelled",
]

function getTabStatuses(tab: string): string[] {
  switch (tab) {
    case "New": return ["New"]
    case "Ready to Ship": return ["Ready to Ship"]
    case "Pickups & Manifest": return ["Pickup Scheduled"]
    case "In Transit": return ["In Transit", "Out for Delivery"]
    case "Delivered": return ["Delivered"]
    case "NDR": return ["NDR"]
    case "RTO": return ["RTO"]
    case "Cancelled": return ["Cancelled"]
    default: return []
  }
}

function OrdersPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(true)
  const [orders, setOrders] = useState<Order[]>([])
  const [activeTab, setActiveTab] = useState("All")
  const [search, setSearch] = useState("")
  const [selectedRows, setSelectedRows] = useState<string[]>([])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [shipDialogOpen, setShipDialogOpen] = useState(false)
  const [importDialogOpen, setImportDialogOpen] = useState(false)
  const [shipOrderId, setShipOrderId] = useState("")
  const [shipOrderAmount, setShipOrderAmount] = useState(0)
  const [shipPaymentMode, setShipPaymentMode] = useState<"prepaid" | "cod">("prepaid")
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [page, setPage] = useState(1)
  const [sortBy, setSortBy] = useState("latest")
  const [paymentFilter, setPaymentFilter] = useState("all")
  const [sourceFilter, setSourceFilter] = useState("all")
  const [cityFilter, setCityFilter] = useState("")
  const [minAmount, setMinAmount] = useState("")
  const [maxAmount, setMaxAmount] = useState("")

  useEffect(() => {
    api.getOrders().then((data) => {
      setOrders(data)
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    const tab = searchParams.get("tab")
    const map: Record<string, string> = {
      new: "New",
      ready: "Ready to Ship",
      pickups: "Pickups & Manifest",
      transit: "In Transit",
      delivered: "Delivered",
      ndr: "NDR",
      rto: "RTO",
      cancelled: "Cancelled",
      all: "All",
    }
    if (tab && map[tab]) setActiveTab(map[tab])
  }, [searchParams])

  useEffect(() => {
    const q = searchParams.get("search")
    if (q) setSearch(q)
  }, [searchParams])

  useEffect(() => {
    setPage(1)
  }, [search, activeTab, paymentFilter, sourceFilter, cityFilter, minAmount, maxAmount, sortBy])

  const filteredOrders = orders
    .filter((o) => {
      const tabStatuses = getTabStatuses(activeTab)
      if (tabStatuses.length > 0 && !tabStatuses.includes(o.status)) return false
      if (search) {
        const q = search.toLowerCase()
        if (
          !o.id.toLowerCase().includes(q) &&
          !o.customer.name.toLowerCase().includes(q) &&
          !o.customer.phone.includes(q) &&
          !(o.awb || "").includes(q)
        )
          return false
      }
      if (paymentFilter !== "all" && o.paymentMode !== paymentFilter) return false
      if (sourceFilter !== "all" && o.source !== sourceFilter) return false
      if (cityFilter && !o.city.toLowerCase().includes(cityFilter.toLowerCase())) return false
      if (minAmount && o.amount < parseFloat(minAmount)) return false
      if (maxAmount && o.amount > parseFloat(maxAmount)) return false
      return true
    })
    .sort((a, b) => {
      if (sortBy === "amount-high") return b.amount - a.amount
      if (sortBy === "amount-low") return a.amount - b.amount
      return 0 // default order (latest)
    })

  const pageSize = 25
  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const pagedOrders = filteredOrders.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const openDrawer = (order: Order) => {
    setSelectedOrder(order)
    setDrawerOpen(true)
  }

  const openShipModal = (id: string, amount: number, paymentMode: "prepaid" | "cod") => {
    setShipOrderId(id)
    setShipOrderAmount(amount)
    setShipPaymentMode(paymentMode)
    setShipDialogOpen(true)
  }

  const clearAllFilters = () => {
    setPaymentFilter("all")
    setSourceFilter("all")
    setCityFilter("")
    setMinAmount("")
    setMaxAmount("")
    setSearch("")
    setActiveTab("All")
  }

  const hasActiveFilters =
    paymentFilter !== "all" ||
    sourceFilter !== "all" ||
    cityFilter !== "" ||
    minAmount !== "" ||
    maxAmount !== "" ||
    search !== ""

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-9 w-48 rounded-xl" />
        <Skeleton className="h-12 w-full rounded-2xl" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    )
  }

  return (
    <>
      <div className="space-y-6">
        {/* Page Header */}
        <PageHeader
          title="Orders"
          description="Manage, process and dispatch customer shipments across all channels."
          badge={
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
              {filteredOrders.length} orders
            </span>
          }
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-9 rounded-xl border-[#EAEFF5] bg-white text-slate-700 hover:bg-slate-50 text-xs font-medium shadow-2xs gap-1.5 cursor-pointer"
                onClick={() => {
                  const csv = pagedOrders.map(o => `${o.id},${o.customer.name},${o.amount},${o.status}`).join("\n")
                  const blob = new Blob([csv], { type: "text/csv" })
                  const url = URL.createObjectURL(blob)
                  const a = document.createElement("a")
                  a.href = url
                  a.download = `orders-export-${Date.now()}.csv`
                  a.click()
                }}
              >
                <DownloadIcon className="size-3.5" />
                Export List
              </Button>

              <Button
                variant="outline"
                size="sm"
                className="h-9 rounded-xl border-[#EAEFF5] bg-white text-slate-700 hover:bg-slate-50 text-xs font-medium shadow-2xs gap-1.5 cursor-pointer"
                onClick={() => setImportDialogOpen(true)}
              >
                <UploadCloudIcon className="size-3.5 text-blue-900" />
                Import Orders
              </Button>

              <Button
                size="sm"
                className="h-9 rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-medium text-xs shadow-xs gap-1.5 cursor-pointer"
                onClick={() => router.push("/orders/add")}
              >
                <PlusIcon className="size-3.5" />
                Add Order
              </Button>
            </div>
          }
        />

        {/* Master Card wrapping Tabs, Filter Bar and Table */}
        <Card className="bg-white border-[#EAEFF5] rounded-2xl shadow-[0_2px_12px_-4px_rgba(15,23,42,0.03)] overflow-hidden">
          {/* Segmented Status Tabs matching the reference design */}
          <div className="px-5 pt-4 border-b border-[#EAEFF5] overflow-x-auto">
            <div className="flex items-center gap-1 min-w-max pb-3">
              {TABS.map((tab) => {
                const count = orders.filter((o) => {
                  const statuses = getTabStatuses(tab)
                  return statuses.length === 0 || statuses.includes(o.status)
                }).length

                const isActive = activeTab === tab

                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? "bg-slate-100 text-blue-900 shadow-2xs"
                        : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                    }`}
                  >
                    <span>{tab}</span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                        isActive
                          ? "bg-blue-900 text-white"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Search, Sort and Filter Bar matching reference */}
          <div className="p-4 sm:p-5 border-b border-[#EAEFF5] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <SearchIcon className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search by ID, name, phone, AWB..."
                className="pl-9 h-10 rounded-xl bg-slate-50/70 border-slate-200/80 text-xs focus:bg-white focus:border-slate-400 shadow-2xs w-full"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <XIcon className="size-3.5" />
                </button>
              )}
            </div>

            {/* Sort & Filter controls */}
            <div className="flex items-center gap-2.5">
              {/* Sort By Dropdown */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-10 px-3.5 rounded-xl border border-slate-200/80 bg-white text-xs font-semibold text-slate-700 shadow-2xs outline-none hover:bg-slate-50 cursor-pointer"
              >
                <option value="latest">Sort By: Latest Orders</option>
                <option value="amount-high">Sort By: Highest Amount</option>
                <option value="amount-low">Sort By: Lowest Amount</option>
              </select>

              {/* Filter Popover */}
              <Popover open={filtersOpen} onOpenChange={setFiltersOpen}>
                <PopoverTrigger
                  render={
                    <Button
                      variant="outline"
                      className={`h-10 rounded-xl border-slate-200/80 text-xs font-semibold gap-2 shadow-2xs cursor-pointer ${
                        hasActiveFilters ? "bg-slate-100 border-slate-300 text-slate-900" : "bg-white text-slate-700"
                      }`}
                    >
                      <SlidersHorizontalIcon className="size-3.5" />
                      Filter
                      {hasActiveFilters && (
                        <span className="size-1.5 rounded-full bg-blue-900" />
                      )}
                    </Button>
                  }
                />
                <PopoverContent align="end" className="w-80 p-4 space-y-4 rounded-2xl shadow-xl border-[#EAEFF5]">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      Filters
                    </span>
                    <button
                      onClick={clearAllFilters}
                      className="text-xs text-slate-700 hover:text-blue-900 font-semibold hover:underline cursor-pointer"
                    >
                      Reset all
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Payment mode</Label>
                    <select
                      className="w-full border border-slate-200 rounded-xl h-9 px-3 text-xs bg-slate-50"
                      value={paymentFilter}
                      onChange={(e) => setPaymentFilter(e.target.value)}
                    >
                      <option value="all">All Modes</option>
                      <option value="prepaid">Prepaid</option>
                      <option value="cod">Cash on Delivery (COD)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Source channel</Label>
                    <select
                      className="w-full border border-slate-200 rounded-xl h-9 px-3 text-xs bg-slate-50"
                      value={sourceFilter}
                      onChange={(e) => setSourceFilter(e.target.value)}
                    >
                      <option value="all">All Channels</option>
                      <option value="Shopify">Shopify</option>
                      <option value="WooCommerce">WooCommerce</option>
                      <option value="Rati Checkout">Rati Checkout</option>
                      <option value="Manual">Manual Entry</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Destination City</Label>
                    <Input
                      value={cityFilter}
                      onChange={(e) => setCityFilter(e.target.value)}
                      placeholder="e.g. Pune, Mumbai, Delhi"
                      className="h-9 rounded-xl text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">Min amount</Label>
                      <Input
                        type="number"
                        placeholder="₹0"
                        value={minAmount}
                        onChange={(e) => setMinAmount(e.target.value)}
                        className="h-9 rounded-xl text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">Max amount</Label>
                      <Input
                        type="number"
                        placeholder="₹100,000"
                        value={maxAmount}
                        onChange={(e) => setMaxAmount(e.target.value)}
                        className="h-9 rounded-xl text-xs"
                      />
                    </div>
                  </div>

                  <Button
                    size="sm"
                    className="w-full h-9 rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-medium text-xs cursor-pointer"
                    onClick={() => setFiltersOpen(false)}
                  >
                    Apply Filters
                  </Button>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Bulk Action Strip when checkboxes are selected */}
          {selectedRows.length > 0 && (
            <div className="flex items-center justify-between gap-3 p-3.5 mx-5 my-3 rounded-xl border border-slate-300 bg-slate-100 text-xs animate-in fade-in">
              <span className="font-bold text-slate-900">
                {selectedRows.length} {selectedRows.length === 1 ? "order" : "orders"} selected
              </span>
              <div className="flex items-center gap-2">
                <Button size="sm" className="h-7 rounded-lg bg-blue-900 hover:bg-blue-950 text-white text-xs cursor-pointer">
                  Ship selected
                </Button>
                <Button size="sm" variant="outline" className="h-7 rounded-lg border-slate-300 bg-white text-xs text-slate-700 hover:bg-slate-50 cursor-pointer">
                  Download labels
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 rounded-lg text-slate-600 hover:text-slate-900 text-xs cursor-pointer"
                  onClick={() => setSelectedRows([])}
                >
                  Deselect all
                </Button>
              </div>
            </div>
          )}

          {/* Mobile Orders List */}
          <div className="sm:hidden divide-y divide-[#EAEFF5]">
            {pagedOrders.map((order) => (
              <div
                key={order.id}
                className="p-4 hover:bg-slate-50/80 transition-colors cursor-pointer group"
                onClick={() => openDrawer(order)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm text-slate-900 group-hover:text-blue-900 transition-colors">{order.id}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{order.createdAt}</div>
                  </div>
                  <StatusBadge status={order.status} />
                </div>
                <div className="mt-2 text-xs font-semibold text-slate-800">{order.customer.name}</div>
                <div className="text-xs text-slate-500">{order.customer.phone} · {order.city}</div>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900 tabular-nums">{formatCurrency(order.amount)}</span>
                  <span className="text-slate-500 font-medium">{order.weight} kg · {order.paymentMode.toUpperCase()}</span>
                </div>
                <div className="mt-3 flex gap-2" onClick={(e) => e.stopPropagation()}>
                  {(order.status === "New" || order.status === "Ready to Ship") && (
                    <Button
                      size="sm"
                      className="h-7 text-xs rounded-lg bg-blue-900 hover:bg-blue-950 text-white cursor-pointer"
                      onClick={() => openShipModal(order.id, order.amount, order.paymentMode)}
                    >
                      Ship Now
                    </Button>
                  )}
                  {(order.status === "Pickup Scheduled" || order.status === "In Transit" || order.status === "Out for Delivery") && (
                    <Button size="sm" variant="outline" className="h-7 text-xs rounded-lg" onClick={() => router.push("/shipments")}>
                      Track
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table View */}
          <div className="hidden sm:block overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/60 border-b border-[#EAEFF5] hover:bg-slate-50/60">
                  <TableHead className="w-12 px-5">
                    <Checkbox
                      checked={selectedRows.length === filteredOrders.length && filteredOrders.length > 0}
                      onCheckedChange={(checked) => {
                        if (checked) setSelectedRows(filteredOrders.map((o) => o.id))
                        else setSelectedRows([])
                      }}
                    />
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500 h-10">Order</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500 h-10">Customer</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500 h-10">Items</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500 h-10 text-right">Amount</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500 h-10 text-center">Weight</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500 h-10">Status</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500 h-10 text-right pr-5">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-[#EAEFF5]">
                {pagedOrders.map((order) => {
                  const isSelected = selectedRows.includes(order.id)
                  return (
                    <TableRow
                      key={order.id}
                      className={`hover:bg-slate-50/80 transition-colors cursor-pointer group ${
                        isSelected ? "bg-slate-100/70" : ""
                      }`}
                      onClick={() => openDrawer(order)}
                    >
                      <TableCell className="px-5 py-3.5" onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={(checked) => {
                            if (checked) setSelectedRows((prev) => [...prev, order.id])
                            else setSelectedRows((prev) => prev.filter((id) => id !== order.id))
                          }}
                        />
                      </TableCell>
                      <TableCell className="py-3.5">
                        <div className="font-bold text-xs text-slate-900 group-hover:text-blue-900 group-hover:underline transition-colors">
                          {order.id}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{order.createdAt}</div>
                      </TableCell>
                      <TableCell className="py-3.5">
                        <div className="text-xs font-semibold text-slate-900">{order.customer.name}</div>
                        <div className="text-[11px] text-slate-500">{order.customer.phone} · {order.city}</div>
                      </TableCell>
                      <TableCell className="py-3.5 max-w-[200px] truncate">
                        <div className="text-xs text-slate-800 truncate font-medium">
                          {order.items[0]?.name}
                        </div>
                        {order.items.length > 1 && (
                          <div className="text-[11px] text-slate-400">
                            +{order.items.length - 1} more items
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-right py-3.5">
                        <div className="text-xs font-bold text-slate-900 tabular-nums">
                          {formatCurrency(order.amount)}
                        </div>
                        <span className="text-[10px] uppercase font-semibold text-slate-500">
                          {order.paymentMode}
                        </span>
                      </TableCell>
                      <TableCell className="text-center py-3.5 text-xs text-slate-600 font-medium tabular-nums">
                        {order.weight} kg
                      </TableCell>
                      <TableCell className="py-3.5">
                        <StatusBadge status={order.status} />
                      </TableCell>
                      <TableCell className="text-right py-3.5 pr-5" onClick={(e) => e.stopPropagation()}>
                        {(order.status === "New" || order.status === "Ready to Ship") && (
                          <Button
                            size="sm"
                            className="h-7 text-xs rounded-lg bg-blue-900 hover:bg-blue-950 text-white font-medium shadow-2xs cursor-pointer"
                            onClick={() => openShipModal(order.id, order.amount, order.paymentMode)}
                          >
                            Ship Now
                          </Button>
                        )}
                        {(order.status === "Pickup Scheduled" ||
                          order.status === "In Transit" ||
                          order.status === "Out for Delivery") && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs rounded-lg border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                            onClick={() => router.push("/shipments")}
                          >
                            Track
                          </Button>
                        )}
                        {order.awb && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 text-xs text-slate-600 hover:text-blue-900 ml-1.5 cursor-pointer"
                            onClick={() => router.push("/shipments")}
                          >
                            AWB
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
                {pagedOrders.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-12 text-slate-400">
                      <p className="text-sm font-medium text-slate-600">No orders match these filters</p>
                      <p className="text-xs text-slate-400 mt-1">Try clearing your filters or changing search keywords.</p>
                      <Button
                        variant="link"
                        className="text-xs text-slate-700 hover:text-blue-900 mt-2 cursor-pointer"
                        onClick={clearAllFilters}
                      >
                        Reset all filters
                      </Button>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination Footer */}
          {filteredOrders.length > 0 && (
            <div className="p-4 border-t border-[#EAEFF5] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
              <div>
                Showing <span className="font-semibold text-slate-900">{(currentPage - 1) * pageSize + 1}</span> to{" "}
                <span className="font-semibold text-slate-900">
                  {Math.min(currentPage * pageSize, filteredOrders.length)}
                </span>{" "}
                of <span className="font-semibold text-slate-900">{filteredOrders.length}</span> orders
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-8 rounded-xl border-slate-200 text-xs font-semibold gap-1"
                >
                  <ChevronLeftIcon className="size-3.5" /> Previous
                </Button>
                <span className="px-2 text-xs font-medium">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="h-8 rounded-xl border-slate-200 text-xs font-semibold gap-1"
                >
                  Next <ChevronRightIcon className="size-3.5" />
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Slide-Over Order Detail Drawer */}
      <Dialog open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DialogContent className="w-[95vw] sm:max-w-lg rounded-2xl p-4 sm:p-6 max-h-[90vh] overflow-y-auto">
          <DialogHeader className="pb-3 border-b border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="text-lg font-bold text-slate-900">
                  {selectedOrder?.id}
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-500 mt-0.5">
                  Order Details · Booked via {selectedOrder?.source}
                </DialogDescription>
              </div>
              {selectedOrder && <StatusBadge status={selectedOrder.status} />}
            </div>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-4 pt-2 text-xs">
              {/* Customer */}
              <div>
                <span className="font-bold text-slate-900 uppercase text-[10px] tracking-wider block mb-1.5">
                  Customer
                </span>
                <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100 space-y-1">
                  <div className="font-semibold text-slate-900 text-sm">{selectedOrder.customer.name}</div>
                  <div className="text-slate-500">{selectedOrder.customer.phone}</div>
                  {selectedOrder.customer.email && (
                    <div className="text-slate-500">{selectedOrder.customer.email}</div>
                  )}
                </div>
              </div>

              {/* Delivery Address */}
              <div>
                <span className="font-bold text-slate-900 uppercase text-[10px] tracking-wider block mb-1.5">
                  Delivery Address
                </span>
                <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100 text-slate-700 leading-relaxed">
                  <div>{selectedOrder.address.house}</div>
                  {selectedOrder.address.landmark && (
                    <div className="text-slate-500">Landmark: {selectedOrder.address.landmark}</div>
                  )}
                  <div className="font-medium text-slate-900 mt-1">
                    {selectedOrder.city}, {selectedOrder.state} - {selectedOrder.pincode}
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div>
                <span className="font-bold text-slate-900 uppercase text-[10px] tracking-wider block mb-1.5">
                  Items ({selectedOrder.items.length})
                </span>
                <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100 divide-y divide-slate-100">
                  {selectedOrder.items.map((item, i) => (
                    <div key={i} className="flex justify-between items-center py-2 first:pt-0 last:pb-0">
                      <div>
                        <div className="font-semibold text-slate-900">{item.name}</div>
                        <div className="text-slate-400 text-[11px]">SKU: {item.sku} · Qty: {item.quantity}</div>
                      </div>
                      <div className="font-bold text-slate-900 tabular-nums">
                        {formatCurrency(item.price * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment & Amount */}
              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between">
                <div>
                  <span className="text-slate-500 text-[11px] block">Payment Summary</span>
                  <span className="font-bold text-slate-900 uppercase">{selectedOrder.paymentMode}</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-500 text-[11px] block">Total Amount</span>
                  <span className="text-base font-bold text-slate-900 tabular-nums">
                    {formatCurrency(selectedOrder.amount)}
                  </span>
                </div>
              </div>

              {/* Shipment Info if assigned */}
              {selectedOrder.awb && (
                <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-100 space-y-1 text-slate-700">
                  <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                    <TruckIcon className="size-3.5" /> Shipment Booked
                  </div>
                  <div>Courier: <span className="font-semibold">{selectedOrder.courier}</span></div>
                  <div>AWB: <span className="font-mono font-bold text-slate-900">{selectedOrder.awb}</span></div>
                  {selectedOrder.pickupDate && <div>Pickup: {selectedOrder.pickupDate}</div>}
                  {selectedOrder.expectedDelivery && <div>Expected Delivery: {selectedOrder.expectedDelivery}</div>}
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-end gap-2">
                {(selectedOrder.status === "New" || selectedOrder.status === "Ready to Ship") && (
                  <Button
                    size="sm"
                    className="rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-medium text-xs cursor-pointer"
                    onClick={() => {
                      setDrawerOpen(false)
                      openShipModal(selectedOrder.id, selectedOrder.amount, selectedOrder.paymentMode)
                    }}
                  >
                    Ship Order Now
                  </Button>
                )}
                {selectedOrder.awb && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-xl text-xs"
                    onClick={() => {
                      setDrawerOpen(false)
                      router.push("/shipments")
                    }}
                  >
                    View in Shipments
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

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

      {/* Bulk Excel Order Import Dialog */}
      <ImportOrdersDialog
        open={importDialogOpen}
        onOpenChange={setImportDialogOpen}
        existingOrders={orders}
        onSuccess={() => {
          api.getOrders().then(setOrders)
          toast.success("Orders imported successfully!")
        }}
      />
    </>
  )
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="space-y-4"><Skeleton className="h-9 w-48" /><Skeleton className="h-96" /></div>}>
      <OrdersPageContent />
    </Suspense>
  )
}
