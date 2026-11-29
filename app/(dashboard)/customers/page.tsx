"use client"

import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import type { Customer } from "@/types"
import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { SearchIcon, UserIcon, PhoneIcon, MapPinIcon, ArrowRightIcon } from "lucide-react"
import { StatusBadge } from "@/components/ui/status-badge"
import { PageHeader } from "@/components/ui/page-header"

export default function CustomersPage() {
  const [loading, setLoading] = useState(true)
  const [customers, setCustomers] = useState<Customer[]>([])
  const [search, setSearch] = useState("")

  useEffect(() => {
    api.getCustomers().then((data) => {
      setCustomers(data)
      setLoading(false)
    })
  }, [])

  const filtered = customers.filter((c) => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      c.name.toLowerCase().includes(q) ||
      c.phone.includes(q) ||
      c.city.toLowerCase().includes(q)
    )
  })

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-9 w-48 rounded-xl" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Directory"
        description="View customer lifetime value, historical order frequency and delivery performance."
        badge={
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
            {filtered.length} customers
          </span>
        }
      />

      <Card className="bg-white border-[#EAEFF5] rounded-2xl shadow-[0_2px_12px_-4px_rgba(15,23,42,0.03)] overflow-hidden">
        {/* Search header */}
        <div className="p-4 sm:p-5 border-b border-[#EAEFF5] flex items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <SearchIcon className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search by customer name, phone or city..."
              className="pl-9 h-10 rounded-xl bg-slate-50/70 border-slate-200/80 text-xs focus:bg-white shadow-2xs w-full"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Mobile View */}
        <div className="md:hidden divide-y divide-[#EAEFF5]">
          {filtered.map((c) => (
            <Link
              key={c.id}
              href={`/customers/${c.id}`}
              className="block p-4 hover:bg-slate-50/70 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-bold text-sm text-slate-900">{c.name}</div>
                  <div className="text-xs text-slate-500">{c.phone} · {c.city}</div>
                </div>
                <StatusBadge status={c.tag} />
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl">
                <span>{c.totalOrders} total orders</span>
                <span className="font-bold text-slate-900 tabular-nums">
                  ₹{c.totalSpent.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="mt-2 text-[11px] text-slate-400">
                Last ordered on {c.lastOrderDate}
              </div>
            </Link>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-8 text-xs text-slate-400">No customers found</div>
          )}
        </div>

        {/* Desktop View */}
        <div className="hidden md:block overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/60 border-b border-[#EAEFF5] hover:bg-slate-50/60">
                <TableHead className="text-xs font-semibold text-slate-500 h-10 px-5">Customer Name</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500 h-10">Phone Number</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500 h-10">Location</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500 h-10 text-center">Total Orders</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500 h-10 text-right">Lifetime Spent</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500 h-10">Last Order Date</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500 h-10">Loyalty Tag</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500 h-10 text-right pr-5">View</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-[#EAEFF5]">
              {filtered.map((c) => (
                <TableRow key={c.id} className="hover:bg-slate-50/80 transition-colors group">
                  <TableCell className="font-semibold text-xs text-slate-900 px-5 py-3.5">
                    <Link href={`/customers/${c.id}`} className="hover:text-blue-900 transition-colors flex items-center gap-2">
                      <div className="size-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-[10px]">
                        {c.name.charAt(0)}
                      </div>
                      {c.name}
                    </Link>
                  </TableCell>
                  <TableCell className="text-xs text-slate-600 font-medium py-3.5">
                    {c.phone}
                  </TableCell>
                  <TableCell className="text-xs text-slate-600 font-medium py-3.5">
                    {c.city}
                  </TableCell>
                  <TableCell className="text-center py-3.5">
                    <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-slate-100 text-xs font-bold text-slate-700 tabular-nums">
                      {c.totalOrders}
                    </span>
                  </TableCell>
                  <TableCell className="text-right py-3.5 font-bold text-slate-900 tabular-nums text-xs">
                    ₹{c.totalSpent.toLocaleString("en-IN")}
                  </TableCell>
                  <TableCell className="text-xs text-slate-600 font-medium py-3.5">
                    {c.lastOrderDate}
                  </TableCell>
                  <TableCell className="py-3.5">
                    <StatusBadge status={c.tag} />
                  </TableCell>
                  <TableCell className="text-right py-3.5 pr-5">
                    <Link href={`/customers/${c.id}`}>
                      <Button size="sm" variant="ghost" className="h-7 text-xs text-slate-700 hover:text-blue-900 gap-1 cursor-pointer">
                        Profile <ArrowRightIcon className="size-3" />
                      </Button>
                    </Link>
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
