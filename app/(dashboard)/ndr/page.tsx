"use client"

import { useWallet } from "@/contexts/wallet-context"

import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import type { NDRCase, ReturnCase } from "@/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { PhoneIcon, MapPinIcon, RotateCcwIcon } from "lucide-react"

export default function NdrPage() {
  const { deduct } = useWallet()
  const [loading, setLoading] = useState(true)
  const [ndrCases, setNdrCases] = useState<NDRCase[]>([])
  const [returnCases, setReturnCases] = useState<ReturnCase[]>([])
  const [returnCasesState, setReturnCasesState] = useState<ReturnCase[]>([])

  useEffect(() => {
    Promise.all([api.getNdrCases(), api.getReturnCases()]).then(([ndr, returns]) => {
      setNdrCases(ndr)
      setReturnCases(returns)
      setReturnCasesState(returns)
      setLoading(false)
    })
  }, [])

  const handleNdrAction = async (id: string, action: string) => {
    if (action === "rto") {
      await api.updateNdrCase(id, { status: "returned" })
      const rtoCase = returnCasesState.find(c => c.orderId === ndrCases.find(n => n.id === id)?.orderId)
      if (rtoCase) deduct(rtoCase.rtoCharge)
      setNdrCases(prev => prev.map(c => c.id === id ? { ...c, status: "returned" } : c))
    } else {
      await api.updateNdrCase(id, { status: "resolved" })
      setNdrCases(prev => prev.map(c => c.id === id ? { ...c, status: "resolved" } : c))
    }
  }

  if (loading) {
    return <div className="space-y-3"><Skeleton className="h-8 w-48" /><Skeleton className="h-96" /></div>
  }

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-semibold">NDR & Returns</h1>
      <Tabs defaultValue="ndr">
        <TabsList>
          <TabsTrigger value="ndr">NDR ({ndrCases.length})</TabsTrigger>
          <TabsTrigger value="returns">Returns / RTO ({returnCases.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="ndr">
          <div className="md:hidden space-y-3">
            {ndrCases.map(c => (
              <Card key={c.id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-medium text-sm">{c.orderId}</div>
                    <div className="text-xs text-muted-foreground">{c.awb}</div>
                  </div>
                  <Badge variant="outline" className={`text-xs ${c.status === "pending" ? "text-danger border-danger" : c.status === "resolved" ? "text-success border-success" : "text-muted-foreground"}`}>{c.status}</Badge>
                </div>
                <div className="mt-2 text-sm">{c.reason}</div>
                <div className="text-xs text-muted-foreground mt-1">Attempts: {c.attempts} · {c.customerPhone}</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => handleNdrAction(c.id, "reattempt")}>Re-attempt</Button>
                  <Button size="sm" variant="outline" onClick={() => handleNdrAction(c.id, "address")}>Update address</Button>
                  <Button size="sm" variant="outline" onClick={() => handleNdrAction(c.id, "call")}>Call customer</Button>
                  <Button size="sm" variant="destructive" onClick={() => handleNdrAction(c.id, "rto")}>Return to origin</Button>
                </div>
              </Card>
            ))}
          </div>
          <div className="hidden md:block">
          <Card>
            <div className="overflow-x-auto"><Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>AWB</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Attempts</TableHead>
                  <TableHead>Customer Phone</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ndrCases.map(c => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.orderId}</TableCell>
                    <TableCell>{c.awb}</TableCell>
                    <TableCell>{c.reason}</TableCell>
                    <TableCell>{c.attempts}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <PhoneIcon className="size-3" />
                        {c.customerPhone}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`text-xs ${c.status === "pending" ? "text-danger border-danger" : c.status === "resolved" ? "text-success border-success" : "text-muted-foreground"}`}>
                        {c.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => handleNdrAction(c.id, "reattempt")}>Re-attempt</Button>
                        <Button size="sm" variant="outline" onClick={() => handleNdrAction(c.id, "address")}>Update address</Button>
                        <Button size="sm" variant="outline" onClick={() => handleNdrAction(c.id, "call")}>Call customer</Button>
                        <Button size="sm" variant="destructive" onClick={() => handleNdrAction(c.id, "rto")}>Return to origin</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table></div>
          </Card>
          </div>
        </TabsContent>
        <TabsContent value="returns">
          <div className="md:hidden space-y-3">
            {returnCases.map(c => (
              <Card key={c.id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-medium text-sm">{c.orderId}</div>
                    <div className="text-xs text-muted-foreground">{c.awb}</div>
                  </div>
                  <Badge variant="outline" className="text-xs">{c.status}</Badge>
                </div>
                <div className="mt-2 text-sm text-muted-foreground">Expected return: {c.expectedReturnDate}</div>
                <div className="mt-1 font-medium tabular-nums">RTO Charge: ₹{c.rtoCharge}</div>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="outline">View shipment</Button>
                  <Button size="sm" variant="outline">Download details</Button>
                </div>
              </Card>
            ))}
          </div>
          <div className="hidden md:block">
          <Card>
            <div className="overflow-x-auto"><Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>AWB</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Expected Return</TableHead>
                  <TableHead>RTO Charge</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {returnCases.map(c => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.orderId}</TableCell>
                    <TableCell>{c.awb}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">{c.status}</Badge>
                    </TableCell>
                    <TableCell>{c.expectedReturnDate}</TableCell>
                    <TableCell className="tabular-nums">₹{c.rtoCharge}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">View shipment</Button>
                        <Button size="sm" variant="outline">Download details</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table></div>
          </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
