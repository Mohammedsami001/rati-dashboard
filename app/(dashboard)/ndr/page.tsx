"use client"

import { useWallet } from "@/contexts/wallet-context"
import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import type { NDRCase, ReturnCase } from "@/types"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { PhoneIcon, RotateCcwIcon, CheckCircle2Icon, AlertCircleIcon, ShieldAlertIcon, MapPinIcon } from "lucide-react"
import { toast } from "sonner"
import { StatusBadge } from "@/components/ui/status-badge"
import { PageHeader } from "@/components/ui/page-header"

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
      const rtoCase = returnCasesState.find(
        (c) => c.orderId === ndrCases.find((n) => n.id === id)?.orderId
      )
      if (rtoCase) {
        deduct(rtoCase.rtoCharge)
        toast.error(`RTO initiated: ₹${rtoCase.rtoCharge} deducted from wallet`)
      }
      setNdrCases((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: "returned" } : c))
      )
    } else {
      await api.updateNdrCase(id, { status: "resolved" })
      toast.success(
        action === "reattempt"
          ? "Re-attempt requested with courier"
          : action === "address"
          ? "Customer address update submitted"
          : "Customer call scheduled"
      )
      setNdrCases((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: "resolved" } : c))
      )
    }
  }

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
        title="NDR & Returns Management"
        description="Prevent costly RTOs by re-attempting failed deliveries, updating buyer details, and managing reverse logistics."
        badge={
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-red-100 text-red-700">
            {ndrCases.filter((c) => c.status === "pending").length} Pending Actions
          </span>
        }
      />

      <Tabs defaultValue="ndr" className="space-y-4">
        {/* Modern Segmented Tab Bar */}
        <div className="flex items-center justify-between border-b border-[#EAEFF5] pb-3 overflow-x-auto">
          <TabsList className="bg-slate-100/80 p-1 rounded-xl h-10 min-w-max">
            <TabsTrigger
              value="ndr"
              className="rounded-lg text-xs font-semibold data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-2xs px-4"
            >
              Non-Delivery Reports ({ndrCases.length})
            </TabsTrigger>
            <TabsTrigger
              value="returns"
              className="rounded-lg text-xs font-semibold data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-2xs px-4"
            >
              Returns & RTO ({returnCases.length})
            </TabsTrigger>
          </TabsList>
        </div>

        {/* NDR Tab Content */}
        <TabsContent value="ndr">
          <Card className="bg-white border-[#EAEFF5] rounded-2xl shadow-[0_2px_12px_-4px_rgba(15,23,42,0.03)] overflow-hidden">
            {/* Mobile View */}
            <div className="md:hidden divide-y divide-[#EAEFF5]">
              {ndrCases.map((c) => (
                <div key={c.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-bold text-sm text-slate-900">{c.orderId}</div>
                      <div className="font-mono text-xs text-slate-400 mt-0.5">{c.awb}</div>
                    </div>
                    <StatusBadge status={c.status} />
                  </div>
                  <div className="text-xs font-semibold text-slate-800 bg-red-50/60 border border-red-100/70 p-2.5 rounded-xl">
                    Reason: {c.reason}
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Attempts: {c.attempts} / 3</span>
                    <span className="flex items-center gap-1 font-medium text-slate-700">
                      <PhoneIcon className="size-3" /> {c.customerPhone}
                    </span>
                  </div>
                  {c.status === "pending" && (
                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 text-xs rounded-xl"
                        onClick={() => handleNdrAction(c.id, "reattempt")}
                      >
                        Re-attempt
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 text-xs rounded-xl"
                        onClick={() => handleNdrAction(c.id, "address")}
                      >
                        Update address
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 text-xs rounded-xl"
                        onClick={() => handleNdrAction(c.id, "call")}
                      >
                        Call buyer
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        className="h-8 text-xs rounded-xl"
                        onClick={() => handleNdrAction(c.id, "rto")}
                      >
                        Initiate RTO
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Desktop View */}
            <div className="hidden md:block overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/60 border-b border-[#EAEFF5] hover:bg-slate-50/60">
                    <TableHead className="text-xs font-semibold text-slate-500 h-10 px-5">Order ID</TableHead>
                    <TableHead className="text-xs font-semibold text-slate-500 h-10">AWB</TableHead>
                    <TableHead className="text-xs font-semibold text-slate-500 h-10">Undelivered Reason</TableHead>
                    <TableHead className="text-xs font-semibold text-slate-500 h-10 text-center">Attempts</TableHead>
                    <TableHead className="text-xs font-semibold text-slate-500 h-10">Customer Phone</TableHead>
                    <TableHead className="text-xs font-semibold text-slate-500 h-10">Status</TableHead>
                    <TableHead className="text-xs font-semibold text-slate-500 h-10 text-right pr-5">Resolution Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-[#EAEFF5]">
                  {ndrCases.map((c) => (
                    <TableRow key={c.id} className="hover:bg-slate-50/80 transition-colors">
                      <TableCell className="font-bold text-xs text-slate-900 hover:text-blue-900 transition-colors px-5 py-3.5">
                        {c.orderId}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-slate-600 py-3.5">
                        {c.awb}
                      </TableCell>
                      <TableCell className="text-xs text-slate-800 font-medium py-3.5 max-w-[240px]">
                        <span className="inline-flex items-center gap-1.5 text-slate-900">
                          <AlertCircleIcon className="size-3.5 text-red-500 shrink-0" />
                          {c.reason}
                        </span>
                      </TableCell>
                      <TableCell className="text-center py-3.5">
                        <span className="inline-flex items-center justify-center size-6 rounded-full bg-slate-100 text-xs font-bold text-slate-700">
                          {c.attempts}
                        </span>
                      </TableCell>
                      <TableCell className="py-3.5">
                        <div className="flex items-center gap-1.5 text-xs text-slate-700 font-medium">
                          <PhoneIcon className="size-3 text-slate-400" />
                          {c.customerPhone}
                        </div>
                      </TableCell>
                      <TableCell className="py-3.5">
                        <StatusBadge status={c.status} />
                      </TableCell>
                      <TableCell className="text-right py-3.5 pr-5">
                        {c.status === "pending" ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs rounded-lg border-slate-200 text-slate-700 hover:bg-slate-50"
                              onClick={() => handleNdrAction(c.id, "reattempt")}
                            >
                              Re-attempt
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs rounded-lg border-slate-200 text-slate-700 hover:bg-slate-50"
                              onClick={() => handleNdrAction(c.id, "address")}
                            >
                              Address
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs rounded-lg border-slate-200 text-slate-700 hover:bg-slate-50"
                              onClick={() => handleNdrAction(c.id, "call")}
                            >
                              Call
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              className="h-7 text-xs rounded-lg bg-red-600 hover:bg-red-700 text-white"
                              onClick={() => handleNdrAction(c.id, "rto")}
                            >
                              RTO
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 italic">Action completed</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        {/* Returns / RTO Tab Content */}
        <TabsContent value="returns">
          <Card className="bg-white border-[#EAEFF5] rounded-2xl shadow-[0_2px_12px_-4px_rgba(15,23,42,0.03)] overflow-hidden">
            <div className="hidden md:block overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/60 border-b border-[#EAEFF5] hover:bg-slate-50/60">
                    <TableHead className="text-xs font-semibold text-slate-500 h-10 px-5">Order ID</TableHead>
                    <TableHead className="text-xs font-semibold text-slate-500 h-10">AWB</TableHead>
                    <TableHead className="text-xs font-semibold text-slate-500 h-10">Return Status</TableHead>
                    <TableHead className="text-xs font-semibold text-slate-500 h-10">Expected Delivery</TableHead>
                    <TableHead className="text-xs font-semibold text-slate-500 h-10 text-right">RTO Fee</TableHead>
                    <TableHead className="text-xs font-semibold text-slate-500 h-10 text-right pr-5">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-[#EAEFF5]">
                  {returnCases.map((c) => (
                    <TableRow key={c.id} className="hover:bg-slate-50/80 transition-colors">
                      <TableCell className="font-bold text-xs text-slate-900 hover:text-blue-900 transition-colors px-5 py-3.5">
                        {c.orderId}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-slate-600 py-3.5">
                        {c.awb}
                      </TableCell>
                      <TableCell className="py-3.5">
                        <StatusBadge status={c.status} />
                      </TableCell>
                      <TableCell className="text-xs text-slate-600 font-medium py-3.5">
                        {c.expectedReturnDate}
                      </TableCell>
                      <TableCell className="text-right py-3.5 font-bold text-red-600 tabular-nums text-xs">
                        ₹{c.rtoCharge.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right py-3.5 pr-5">
                        <Button size="sm" variant="outline" className="h-7 text-xs rounded-lg border-slate-200">
                          View details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
