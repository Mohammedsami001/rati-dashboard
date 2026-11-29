"use client"

import * as React from "react"
import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import type { Shipment } from "@/types"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
  ChevronDownIcon,
  ChevronRightIcon,
  DownloadIcon,
  SearchIcon,
  TruckIcon,
  PlaneIcon,
  MapPinIcon,
  CalendarIcon,
  ClockIcon,
} from "lucide-react"
import { LabelPreviewDialog } from "@/components/label-preview-dialog"
import { StatusBadge } from "@/components/ui/status-badge"
import { PageHeader } from "@/components/ui/page-header"

export default function ShipmentsPage() {
  const [loading, setLoading] = useState(true)
  const [shipments, setShipments] = useState<Shipment[]>([])
  const [search, setSearch] = useState("")
  const [expanded, setExpanded] = useState<string | null>(null)
  const [labelOpen, setLabelOpen] = useState(false)
  const [labelData, setLabelData] = useState<Shipment | null>(null)

  useEffect(() => {
    api.getShipments().then((data) => {
      setShipments(data)
      setLoading(false)
    })
  }, [])

  const filtered = shipments.filter((s) => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      s.awb.toLowerCase().includes(q) ||
      s.orderId.toLowerCase().includes(q) ||
      s.courier.toLowerCase().includes(q) ||
      s.status.toLowerCase().includes(q)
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
    <>
      <div className="space-y-6">
        <PageHeader
          title="Shipments & Tracking"
          description="Track packages across couriers, review live transit scans, and download shipping labels."
          badge={
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
              {filtered.length} active shipments
            </span>
          }
          actions={
            <Button
              variant="outline"
              size="sm"
              className="h-9 rounded-xl border-[#EAEFF5] bg-white text-slate-700 hover:bg-slate-50 text-xs font-medium shadow-2xs gap-1.5"
              onClick={() => {
                const csv = shipments.map((s) => `${s.awb},${s.orderId},${s.courier},${s.service},${s.status}`).join("\n")
                const blob = new Blob([csv], { type: "text/csv" })
                const url = URL.createObjectURL(blob)
                const a = document.createElement("a")
                a.href = url
                a.download = `shipments-manifest-${Date.now()}.csv`
                a.click()
              }}
            >
              <DownloadIcon className="size-3.5" />
              Export Manifest
            </Button>
          }
        />

        {/* Master Card with Search and Table */}
        <Card className="bg-white border-[#EAEFF5] rounded-2xl shadow-[0_2px_12px_-4px_rgba(15,23,42,0.03)] overflow-hidden">
          {/* Search Header */}
          <div className="p-4 sm:p-5 border-b border-[#EAEFF5] flex items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <SearchIcon className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search by AWB, order ID, courier or status..."
                className="pl-9 h-10 rounded-xl bg-slate-50/70 border-slate-200/80 text-xs focus:bg-white shadow-2xs w-full"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="text-xs text-slate-500 font-medium">
              Click any shipment row to view tracking timeline.
            </div>
          </div>

          {/* Mobile Shipments List */}
          <div className="md:hidden divide-y divide-[#EAEFF5]">
            {filtered.map((s) => (
              <div key={s.id} className="p-4 hover:bg-slate-50/70 transition-colors">
                <div
                  className="flex items-start justify-between gap-2 cursor-pointer"
                  onClick={() => setExpanded(expanded === s.id ? null : s.id)}
                >
                  <div>
                    <div className="font-bold text-sm text-slate-900 font-mono flex items-center gap-1.5">
                      {s.service === "Air" ? (
                        <PlaneIcon className="size-3.5 text-slate-600" />
                      ) : (
                        <TruckIcon className="size-3.5 text-slate-500" />
                      )}
                      {s.awb}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">Order {s.orderId} · {s.courier} ({s.service})</div>
                  </div>
                  <StatusBadge status={s.status} />
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Pickup Date</span>
                    <span className="font-semibold text-slate-800">{s.pickupDate}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Expected Delivery</span>
                    <span className="font-semibold text-slate-800">{s.expectedDelivery}</span>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-8 text-xs text-slate-700 hover:text-blue-900 gap-1 cursor-pointer"
                    onClick={() => setExpanded(expanded === s.id ? null : s.id)}
                  >
                    {expanded === s.id ? "Hide Timeline" : "View Timeline"}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 text-xs rounded-lg gap-1 border-slate-200 cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation()
                      setLabelData(s)
                      setLabelOpen(true)
                    }}
                  >
                    <DownloadIcon className="size-3.5" /> Label
                  </Button>
                </div>

                {/* Tracking Timeline Accordion */}
                {expanded === s.id && s.scans.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-200/80 space-y-3">
                    <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
                      Tracking Timeline
                    </span>
                    <div className="relative pl-4 space-y-3 before:absolute before:left-1.5 before:top-1.5 before:bottom-1.5 before:w-0.5 before:bg-slate-200">
                      {s.scans.map((scan, i) => (
                        <div key={i} className="relative text-xs">
                          <div className="absolute -left-4 top-1 size-2.5 rounded-full bg-slate-700 ring-4 ring-white" />
                          <div className="font-semibold text-slate-900">{scan.status}</div>
                          <div className="text-slate-500 text-[11px] flex items-center justify-between mt-0.5">
                            <span>{scan.location}</span>
                            <span>{scan.time}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/60 border-b border-[#EAEFF5] hover:bg-slate-50/60">
                  <TableHead className="w-10 px-4"></TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500 h-10">AWB Tracking #</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500 h-10">Order ID</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500 h-10">Courier</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500 h-10">Mode</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500 h-10">Pickup Date</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500 h-10">Expected Delivery</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500 h-10">Status</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500 h-10 text-right pr-5">Label</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-[#EAEFF5]">
                {filtered.map((s) => {
                  const isExpanded = expanded === s.id
                  return (
                    <React.Fragment key={s.id}>
                      <TableRow
                        className={`hover:bg-slate-50/80 transition-colors cursor-pointer ${
                          isExpanded ? "bg-slate-50/50" : ""
                        }`}
                        onClick={() => setExpanded(isExpanded ? null : s.id)}
                      >
                        <TableCell className="px-4 py-3.5 text-slate-400">
                          {isExpanded ? (
                            <ChevronDownIcon className="size-4 text-slate-600" />
                          ) : (
                            <ChevronRightIcon className="size-4" />
                          )}
                        </TableCell>
                        <TableCell className="py-3.5">
                          <span className="font-mono font-bold text-xs text-slate-900 flex items-center gap-1.5">
                            {s.service === "Air" ? (
                              <PlaneIcon className="size-3.5 text-slate-600" />
                            ) : (
                              <TruckIcon className="size-3.5 text-slate-400" />
                            )}
                            {s.awb}
                          </span>
                        </TableCell>
                        <TableCell className="py-3.5 text-xs font-semibold text-slate-900 group-hover:text-blue-900 transition-colors">
                          {s.orderId}
                        </TableCell>
                        <TableCell className="py-3.5 text-xs font-medium text-slate-800">
                          {s.courier}
                        </TableCell>
                        <TableCell className="py-3.5">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold ${
                              s.service === "Air"
                                ? "bg-slate-100 text-slate-800"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {s.service}
                          </span>
                        </TableCell>
                        <TableCell className="py-3.5 text-xs text-slate-600 font-medium">
                          {s.pickupDate}
                        </TableCell>
                        <TableCell className="py-3.5 text-xs text-slate-600 font-medium">
                          {s.expectedDelivery}
                        </TableCell>
                        <TableCell className="py-3.5">
                          <StatusBadge status={s.status} />
                        </TableCell>
                        <TableCell className="text-right py-3.5 pr-5" onClick={(e) => e.stopPropagation()}>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 rounded-xl border-slate-200 text-xs font-semibold gap-1 hover:bg-slate-50 shadow-2xs cursor-pointer"
                            onClick={() => {
                              setLabelData(s)
                              setLabelOpen(true)
                            }}
                          >
                            <DownloadIcon className="size-3.5" /> Label
                          </Button>
                        </TableCell>
                      </TableRow>

                      {/* Expandable Scans Stepper */}
                      {isExpanded && s.scans.length > 0 && (
                        <TableRow className="bg-slate-50/80">
                          <TableCell colSpan={9} className="p-5">
                            <div className="max-w-3xl rounded-xl bg-white border border-[#EAEFF5] p-4 shadow-2xs space-y-3">
                              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                                  <ClockIcon className="size-3.5 text-slate-600" />
                                  Live Transit History ({s.awb})
                                </span>
                                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                                  In Blue Dart Network
                                </span>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                                {s.scans.map((scan, i) => (
                                  <div
                                    key={i}
                                    className="p-3 rounded-lg border border-slate-100 bg-slate-50/60 text-xs relative"
                                  >
                                    <div className="flex items-center gap-1.5 font-bold text-slate-900">
                                      <span className="size-2 rounded-full bg-slate-700" />
                                      {scan.status}
                                    </div>
                                    <div className="text-slate-500 text-[11px] mt-1 flex items-center gap-1">
                                      <MapPinIcon className="size-3 text-slate-400" />
                                      {scan.location}
                                    </div>
                                    <div className="text-slate-400 text-[10px] mt-1">
                                      {scan.time}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </React.Fragment>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>

      {labelData && (
        <LabelPreviewDialog
          open={labelOpen}
          onOpenChange={setLabelOpen}
          awb={labelData.awb}
          orderId={labelData.orderId}
          customerName="Customer"
          address="Delivery address"
          city="Pune"
          state="Maharashtra"
          pincode="411001"
          paymentMode="prepaid"
          weight={0.5}
          dimensions={{ length: 10, breadth: 10, height: 10 }}
          productName="Aloe Vera Gel"
          invoiceValue={1200}
        />
      )}
    </>
  )
}
