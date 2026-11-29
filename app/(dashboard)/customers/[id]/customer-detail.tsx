"use client"

import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import type { Customer, Order } from "@/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowLeftIcon, PhoneIcon, MailIcon, MapPinIcon, ShoppingBagIcon } from "lucide-react"
import Link from "next/link"
import { StatusBadge } from "@/components/ui/status-badge"
import { PageHeader } from "@/components/ui/page-header"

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
        setOrders(allOrders.filter((o) => cust.orderIds.includes(o.id)))
      }
      setLoading(false)
    }
    load()
  }, [id])

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-9 w-48 rounded-xl" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    )
  }

  if (!customer) {
    return (
      <div className="text-center py-12 text-slate-500">
        Customer not found
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center gap-3">
        <Link href="/customers">
          <Button variant="outline" size="icon" className="size-9 rounded-xl border-[#EAEFF5] bg-white">
            <ArrowLeftIcon className="size-4" />
          </Button>
        </Link>
        <PageHeader
          title={customer.name}
          description={`Customer profile & order history · ID: ${customer.id}`}
          badge={<StatusBadge status={customer.tag} />}
          className="pb-0"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="bg-white border-[#EAEFF5] rounded-2xl p-5 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.03)] space-y-3">
          <CardHeader className="p-0 pb-3 border-b border-[#EAEFF5]">
            <CardTitle className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Contact & Location
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 pt-2 space-y-2.5 text-xs text-slate-700">
            <div className="flex items-center gap-2">
              <PhoneIcon className="size-3.5 text-slate-400" />
              <span>{customer.phone}</span>
            </div>
            {customer.email && (
              <div className="flex items-center gap-2">
                <MailIcon className="size-3.5 text-slate-400" />
                <span>{customer.email}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <MapPinIcon className="size-3.5 text-slate-400" />
              <span>{customer.city}, {customer.state}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-[#EAEFF5] rounded-2xl p-5 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.03)] space-y-3">
          <CardHeader className="p-0 pb-3 border-b border-[#EAEFF5]">
            <CardTitle className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Lifetime Value Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 pt-2 space-y-2.5 text-xs text-slate-700">
            <div className="flex justify-between">
              <span className="text-slate-500">Total Orders Placed:</span>
              <strong className="text-slate-900 font-bold">{customer.totalOrders}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Total Amount Spent:</span>
              <strong className="text-blue-700 font-bold">₹{customer.totalSpent.toLocaleString("en-IN")}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Most Recent Order:</span>
              <span className="text-slate-900 font-medium">{customer.lastOrderDate}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-white border-[#EAEFF5] rounded-2xl p-5 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.03)] space-y-4">
        <CardHeader className="p-0 pb-3 border-b border-[#EAEFF5]">
          <CardTitle className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Order History ({orders.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 space-y-2.5">
          {orders.map((o) => (
            <div
              key={o.id}
              className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-slate-50 transition-colors"
            >
              <div>
                <div className="font-bold text-xs text-slate-900">{o.id}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">{o.createdAt} · {o.paymentMode.toUpperCase()}</div>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={o.status} />
                <span className="font-bold text-slate-900 text-xs tabular-nums">
                  ₹{o.amount.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
