"use client"

import { useEffect, useState, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { api } from "@/lib/api"
import type { Order } from "@/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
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
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { SearchIcon, FilterIcon, DownloadIcon } from "lucide-react"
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
    <Badge variant="outline" style={{ borderColor: color, color: color, backgroundColor: color + "10" }} className="text-xs font-medium">
      {status}
    </Badge>
  )
}

const TABS = ["New", "Ready to Ship", "Pickups & Manifest", "In Transit", "Delivered", "NDR", "RTO", "Cancelled", "All"]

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
  const [loading, setLoading] = useState(true)
  const [orders, setOrders] = useState<Order[]>([])
  const [activeTab, setActiveTab] = useState("All")
  const [search, setSearch] = useState("")
  const [selectedRows, setSelectedRows] = useState<string[]>([])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [shipDialogOpen, setShipDialogOpen] = useState(false)
  const [shipOrderId, setShipOrderId] = useState("")
  const [shipOrderAmount, setShipOrderAmount] = useState(0)
  const [shipPaymentMode, setShipPaymentMode] = useState<"prepaid" | "cod">("prepaid")
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const searchParams = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [page, setPage] = useState(1)
  const [paymentFilter, setPaymentFilter] = useState("all")
  const [sourceFilter, setSourceFilter] = useState("all")
  const [cityFilter, setCityFilter] = useState("")
  const [minAmount, setMinAmount] = useState("")
  const [maxAmount, setMaxAmount] = useState("")

  useEffect(() => {
    api.getOrders().then(data => {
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

  useEffect(() => { setPage(1) }, [search, activeTab, paymentFilter, sourceFilter, cityFilter, minAmount, maxAmount])

  const filteredOrders = orders.filter(o => {
    const tabStatuses = getTabStatuses(activeTab)
    if (tabStatuses.length > 0 && !tabStatuses.includes(o.status)) return false
    if (search) {
      const q = search.toLowerCase()
      if (!o.id.toLowerCase().includes(q) && !o.customer.name.toLowerCase().includes(q) && !o.customer.phone.includes(q) && !(o.awb || "").includes(q)) return false
    }
    if (paymentFilter !== "all" && o.paymentMode !== paymentFilter) return false
    if (sourceFilter !== "all" && o.source !== sourceFilter) return false
    if (cityFilter && !o.city.toLowerCase().includes(cityFilter.toLowerCase())) return false
    if (minAmount && o.amount < parseFloat(minAmount)) return false
    if (maxAmount && o.amount > parseFloat(maxAmount)) return false
    return true
  })

  const pageSize = 25
  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const pagedOrders = filteredOrders.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const openDrawer = (order: Order) => {
    setSelectedOrder(order)
    setDrawerOpen(true)
  }

  if (loading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96" />
      </div>
    )
  }

  return (
    <>
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Orders</h1>
        <span className="text-sm text-muted-foreground">{filteredOrders.length} orders in 30 days</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map(tab => (
          <Button
            key={tab}
            size="sm"
            variant={activeTab === tab ? "default" : "outline"}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </Button>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search order ID, AWB, customer name or phone" className="pl-8" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Popover open={filtersOpen} onOpenChange={setFiltersOpen}>
          <PopoverTrigger render={<Button variant="outline" size="sm" />}>
            <FilterIcon className="size-4" />
            All Filters
          </PopoverTrigger>
          <PopoverContent className="w-80 space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">Payment mode</Label>
              <select className="w-full border rounded-md h-9 px-2 text-sm" value={paymentFilter} onChange={e => setPaymentFilter(e.target.value)}>
                <option value="all">All</option>
                <option value="prepaid">Prepaid</option>
                <option value="cod">COD</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Source</Label>
              <select className="w-full border rounded-md h-9 px-2 text-sm" value={sourceFilter} onChange={e => setSourceFilter(e.target.value)}>
                <option value="all">All</option>
                <option value="Shopify">Shopify</option>
                <option value="WooCommerce">WooCommerce</option>
                <option value="Rati Checkout">Rati Checkout</option>
                <option value="Manual">Manual</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">City</Label>
              <Input value={cityFilter} onChange={e => setCityFilter(e.target.value)} placeholder="City" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label className="text-xs">Min amount</Label>
                <Input type="number" value={minAmount} onChange={e => setMinAmount(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Max amount</Label>
                <Input type="number" value={maxAmount} onChange={e => setMaxAmount(e.target.value)} />
              </div>
            </div>
            <Button size="sm" variant="outline" className="w-full" onClick={() => { setPaymentFilter("all"); setSourceFilter("all"); setCityFilter(""); setMinAmount(""); setMaxAmount("") }}>Clear filters</Button>
          </PopoverContent>
        </Popover>
        <Button variant="outline" size="sm">
          <DownloadIcon className="size-4" />
          Export
        </Button>
      </div>

      {selectedRows.length > 0 && (
        <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/50 p-3">
          <span className="text-sm font-medium">{selectedRows.length} selected</span>
          <Button size="sm">Ship selected</Button>
          <Button size="sm" variant="outline">Download labels</Button>
          <Button size="sm" variant="outline">Cancel</Button>
          <Button size="sm" variant="outline">Export</Button>
        </div>
      )}

      <div className="sm:hidden space-y-3">
        {pagedOrders.map(order => (
          <Card key={order.id} className="p-4 cursor-pointer" onClick={() => openDrawer(order)}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-medium text-sm">{order.id}</div>
                <div className="text-xs text-muted-foreground">{order.createdAt}</div>
              </div>
              <StatusChip status={order.status} />
            </div>
            <div className="mt-2 text-sm">{order.customer.name}</div>
            <div className="text-xs text-muted-foreground">{order.customer.phone} · {order.city}</div>
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="tabular-nums font-medium">{formatCurrency(order.amount)}</span>
              <span className="text-xs text-muted-foreground">{order.weight} kg · {order.paymentMode === "cod" ? "COD" : "Prepaid"}</span>
            </div>
            <div className="mt-3 flex gap-2" onClick={e => e.stopPropagation()}>
              {(order.status === "New" || order.status === "Ready to Ship") && (
                <Button size="sm" onClick={(e) => { e.stopPropagation(); setShipOrderId(order.id); setShipOrderAmount(order.amount); setShipPaymentMode(order.paymentMode); setShipDialogOpen(true) }}>Ship Now</Button>
              )}
              {(order.status === "Pickup Scheduled" || order.status === "In Transit" || order.status === "Out for Delivery") && (
                <Button size="sm" variant="outline">Track</Button>
              )}
            </div>
          </Card>
        ))}
        {pagedOrders.length === 0 && (
          <div className="text-center py-8 text-muted-foreground text-sm">No orders match these filters</div>
        )}
      </div>

      <div className="hidden sm:block">
      <Card>
        <div className="overflow-x-auto"><Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <Checkbox
                  checked={selectedRows.length === filteredOrders.length && filteredOrders.length > 0}
                  onCheckedChange={(checked) => {
                    if (checked) setSelectedRows(filteredOrders.map(o => o.id))
                    else setSelectedRows([])
                  }}
                />
              </TableHead>
              <TableHead>Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Weight</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagedOrders.map(order => (
              <TableRow key={order.id} className="cursor-pointer hover:bg-muted/30 transition-colors border-b border-border/40" onClick={() => openDrawer(order)}>
                <TableCell onClick={e => e.stopPropagation()}>
                  <Checkbox
                    checked={selectedRows.includes(order.id)}
                    onCheckedChange={(checked) => {
                      if (checked) setSelectedRows(prev => [...prev, order.id])
                      else setSelectedRows(prev => prev.filter(id => id !== order.id))
                    }}
                  />
                </TableCell>
                <TableCell>
                  <div className="font-medium">{order.id}</div>
                  <div className="text-xs text-muted-foreground">{order.createdAt}</div>
                </TableCell>
                <TableCell>
                  <div>{order.customer.name}</div>
                  <div className="text-xs text-muted-foreground">{order.customer.phone}</div>
                </TableCell>
                <TableCell>
                  <div className="text-sm">{order.items[0]?.name}</div>
                  {order.items.length > 1 && (
                    <div className="text-xs text-muted-foreground">+{order.items.length - 1} more</div>
                  )}
                </TableCell>
                <TableCell className="tabular-nums">{formatCurrency(order.amount)}</TableCell>
                <TableCell className="tabular-nums">{order.weight} kg</TableCell>
                <TableCell><StatusChip status={order.status} /></TableCell>
                <TableCell onClick={e => e.stopPropagation()}>
                  {(order.status === "New" || order.status === "Ready to Ship") && (
                    <Button size="sm" onClick={(e) => { e.stopPropagation(); setShipOrderId(order.id); setShipOrderAmount(order.amount); setShipPaymentMode(order.paymentMode); setShipDialogOpen(true) }}>Ship Now</Button>
                  )}
                  {(order.status === "Pickup Scheduled" || order.status === "In Transit" || order.status === "Out for Delivery") && (
                    <Button size="sm" variant="outline">Track</Button>
                  )}
                  {order.awb && (
                    <Button size="sm" variant="outline">Download label</Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table></div>
      </Card>
      </div>
      {filteredOrders.length > pageSize && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Page {currentPage} of {totalPages}</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={currentPage <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>Previous</Button>
            <Button variant="outline" size="sm" disabled={currentPage >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))}>Next</Button>
          </div>
        </div>
      )}
      {filteredOrders.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <p>No orders match these filters</p>
          <Button variant="link" onClick={() => { setSearch(""); setActiveTab("All"); setPaymentFilter("all"); setSourceFilter("all"); setCityFilter(""); setMinAmount(""); setMaxAmount("") }}>Clear filters</Button>
        </div>
      )}

      <Dialog open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedOrder?.id}</DialogTitle>
            <DialogDescription>Order details</DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4 mt-4">
              <div>
                <h3 className="font-medium mb-2">Customer</h3>
                <p className="text-sm">{selectedOrder.customer.name}</p>
                <p className="text-sm text-muted-foreground">{selectedOrder.customer.phone}</p>
                <p className="text-sm text-muted-foreground">{selectedOrder.customer.email}</p>
              </div>
              <Separator />
              <div>
                <h3 className="font-medium mb-2">Delivery Address</h3>
                <p className="text-sm">{selectedOrder.address.house}</p>
                {selectedOrder.address.landmark && <p className="text-sm text-muted-foreground">{selectedOrder.address.landmark}</p>}
                <p className="text-sm text-muted-foreground">{selectedOrder.city}, {selectedOrder.state} - {selectedOrder.pincode}</p>
              </div>
              <Separator />
              <div>
                <h3 className="font-medium mb-2">Items</h3>
                {selectedOrder.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span>{item.name} x{item.quantity}</span>
                    <span className="tabular-nums">{formatCurrency(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
              <Separator />
              <div>
                <h3 className="font-medium mb-2">Payment</h3>
                <p className="text-sm">{selectedOrder.paymentMode === "cod" ? "COD" : "Prepaid"} - {formatCurrency(selectedOrder.amount)}</p>
              </div>
              <Separator />
              <div>
                <h3 className="font-medium mb-2">Status</h3>
                <StatusChip status={selectedOrder.status} />
              </div>
              {selectedOrder.awb && (
                <>
                  <Separator />
                  <div>
                    <h3 className="font-medium mb-2">Shipment</h3>
                    <p className="text-sm">AWB: {selectedOrder.awb}</p>
                    <p className="text-sm text-muted-foreground">Courier: {selectedOrder.courier}</p>
                    {selectedOrder.pickupDate && <p className="text-sm text-muted-foreground">Pickup: {selectedOrder.pickupDate}</p>}
                    {selectedOrder.expectedDelivery && <p className="text-sm text-muted-foreground">Expected: {selectedOrder.expectedDelivery}</p>}
                  </div>
                </>
              )}
              <Separator />
              <div className="flex gap-2">
                {(selectedOrder.status === "New" || selectedOrder.status === "Ready to Ship") && (
                  <Button size="sm">Ship Now</Button>
                )}
                {selectedOrder.awb && (
                  <Button size="sm" variant="outline">Download label</Button>
                )}
                {selectedOrder.status !== "Cancelled" && selectedOrder.status !== "Delivered" && (
                  <Button size="sm" variant="destructive">Cancel</Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
      <ShipNowDialog open={shipDialogOpen} onOpenChange={setShipDialogOpen} orderId={shipOrderId} orderAmount={shipOrderAmount} paymentMode={shipPaymentMode} />
    </>
  )
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="space-y-3"><div className="h-8 w-48" /></div>}>
      <OrdersPageContent />
    </Suspense>
  )
}
