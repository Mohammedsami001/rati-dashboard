"use client"

import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import type { Customer } from "@/types"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { SearchIcon } from "lucide-react"

export default function CustomersPage() {
  const [loading, setLoading] = useState(true)
  const [customers, setCustomers] = useState<Customer[]>([])
  const [search, setSearch] = useState("")

  useEffect(() => {
    api.getCustomers().then(data => {
      setCustomers(data)
      setLoading(false)
    })
  }, [])

  const filtered = customers.filter(c => {
    if (!search) return true
    const q = search.toLowerCase()
    return c.name.toLowerCase().includes(q) || c.phone.includes(q) || c.city.toLowerCase().includes(q)
  })

  if (loading) {
    return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-96" /></div>
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Customers</h1>
      <div className="relative">
        <SearchIcon className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search customers..." className="pl-8" value={search} onChange={e => setSearch(e.target.value)} />
      </div>
            <div className="md:hidden space-y-3">
        {filtered.map(c => (
          <Card key={c.id} className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <Link href={`/customers/${c.id}`} className="font-medium hover:underline">{c.name}</Link>
                <div className="text-xs text-muted-foreground">{c.phone}</div>
              </div>
              <Badge variant="outline" className={`text-xs ${c.tag === "Repeat" ? "text-primary border-primary" : "text-muted-foreground"}`}>{c.tag}</Badge>
            </div>
            <div className="mt-2 text-sm text-muted-foreground">{c.city}</div>
            <div className="mt-2 flex items-center justify-between text-sm">
              <span>{c.totalOrders} orders</span>
              <span className="tabular-nums font-medium">₹{c.totalSpent.toLocaleString("en-IN")}</span>
            </div>
            <div className="text-xs text-muted-foreground mt-1">Last order: {c.lastOrderDate}</div>
          </Card>
        ))}
        {filtered.length === 0 && <div className="text-center py-8 text-muted-foreground text-sm">No customers found</div>}
      </div>

      <div className="hidden md:block">
      <Card>
        <div className="overflow-x-auto"><Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>City</TableHead>
              <TableHead>Orders</TableHead>
              <TableHead>Total Spent</TableHead>
              <TableHead>Last Order</TableHead>
              <TableHead>Tag</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(c => (
              <TableRow key={c.id} className="cursor-pointer">
                <TableCell>
                  <Link href={`/customers/${c.id}`} className="font-medium hover:underline">{c.name}</Link>
                </TableCell>
                <TableCell>{c.phone}</TableCell>
                <TableCell>{c.city}</TableCell>
                <TableCell className="tabular-nums">{c.totalOrders}</TableCell>
                <TableCell className="tabular-nums">₹{c.totalSpent.toLocaleString("en-IN")}</TableCell>
                <TableCell>{c.lastOrderDate}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={`text-xs ${c.tag === "Repeat" ? "text-primary border-primary" : "text-muted-foreground"}`}>
                    {c.tag}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table></div>
      </Card>
      </div>
    </div>
  )
}
