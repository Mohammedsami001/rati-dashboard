"use client"

import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import type { Customer, Order } from "@/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowLeftIcon } from "lucide-react"
import Link from "next/link"

export default function CustomerDetailClient({ id }: { id: string }) {
  const [loading, setLoading] = useState(true)
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [orders, setOrders] = useState<Order[]>([])

  useEffect(() => {
    async function load() {
      const [cust, allOrders] = await Promise.all([
        api.getCustomer(id),
        api.getOrders(),
      ])
      setCustomer(cust)
      if (cust) {
        setOrders(allOrders.filter(o => cust.orderIds.includes(o.id)))
      }
      setLoading(false)
    }
    load()
  }, [id])

  if (loading) {
    return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-96" /></div>
  }

  if (!customer) {
    return <div className="text-center py-12 text-muted-foreground">Customer not found</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/customers">
          <Button variant="ghost" size="icon"><ArrowLeftIcon className="size-4" /></Button>
        </Link>
        <h1 className="text-2xl font-semibold">{customer.name}</h1>
        <Badge variant="outline" className={`text-xs ${customer.tag === "Repeat" ? "text-primary border-primary" : "text-muted-foreground"}`}>
          {customer.tag}
        </Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="text-base">Contact Details</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <div><span className="text-sm text-muted-foreground">Phone:</span> <span className="text-sm">{customer.phone}</span></div>
            {customer.email && <div><span className="text-sm text-muted-foreground">Email:</span> <span className="text-sm">{customer.email}</span></div>}
            <div><span className="text-sm text-muted-foreground">City:</span> <span className="text-sm">{customer.city}, {customer.state}</span></div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Lifetime Value</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <div><span className="text-sm text-muted-foreground">Total Orders:</span> <span className="text-sm font-medium">{customer.totalOrders}</span></div>
            <div><span className="text-sm text-muted-foreground">Total Spent:</span> <span className="text-sm font-medium">₹{customer.totalSpent.toLocaleString("en-IN")}</span></div>
            <div><span className="text-sm text-muted-foreground">Last Order:</span> <span className="text-sm">{customer.lastOrderDate}</span></div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Order History</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {orders.map(o => (
              <div key={o.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                <div>
                  <div className="font-medium text-sm">{o.id}</div>
                  <div className="text-xs text-muted-foreground">{o.createdAt} · {o.status}</div>
                </div>
                <div className="text-sm tabular-nums">₹{o.amount.toLocaleString("en-IN")}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
