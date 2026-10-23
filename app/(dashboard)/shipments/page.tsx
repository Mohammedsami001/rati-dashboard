"use client"

import * as React from "react"

import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import type { Shipment } from "@/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { ChevronDownIcon, ChevronRightIcon, DownloadIcon } from "lucide-react"
import { LabelPreviewDialog } from "@/components/label-preview-dialog"

const STATUS_COLORS: Record<string, string> = {
  "Pickup Scheduled": "#06B6D4",
  "In Transit": "#10B981",
  "Out for Delivery": "#8B5CF6",
  "Delivered": "#10B981",
  "NDR": "#DC2626",
  "RTO": "#DC2626",
}

function StatusChip({ status }: { status: string }) {
  const color = STATUS_COLORS[status] || "#64748B"
  return (
    <Badge variant="outline" style={{ borderColor: color, color: color, backgroundColor: color + "10" }} className="text-xs font-medium">
      {status}
    </Badge>
  )
}

export default function ShipmentsPage() {
  const [loading, setLoading] = useState(true)
  const [shipments, setShipments] = useState<Shipment[]>([])
  const [expanded, setExpanded] = useState<string | null>(null)
  const [labelOpen, setLabelOpen] = useState(false)
  const [labelData, setLabelData] = useState<Shipment | null>(null)

  useEffect(() => {
    api.getShipments().then(data => {
      setShipments(data)
      setLoading(false)
    })
  }, [])

  if (loading) {
    return <div className="space-y-3"><Skeleton className="h-8 w-48" /><Skeleton className="h-96" /></div>
  }

  return (
    <>
    <div className="space-y-3">
      <h1 className="text-2xl font-semibold">Shipments</h1>
            <div className="md:hidden space-y-3">
        {shipments.map(s => (
          <Card key={s.id} className="p-4">
            <div className="flex items-start justify-between gap-2 cursor-pointer" onClick={() => setExpanded(expanded === s.id ? null : s.id)}>
              <div>
                <div className="font-medium text-sm">{s.awb}</div>
                <div className="text-xs text-muted-foreground">Order {s.orderId}</div>
              </div>
              <StatusChip status={s.status} />
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
              <div>Courier: {s.courier}</div>
              <div>Service: {s.service}</div>
              <div>Pickup: {s.pickupDate}</div>
              <div>Expected: {s.expectedDelivery}</div>
            </div>
            <div className="mt-3 flex justify-end">
              <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); setLabelData(s); setLabelOpen(true) }}>
                <DownloadIcon className="size-4" /> Label
              </Button>
            </div>
            {expanded === s.id && s.scans.length > 0 && (
              <div className="mt-3 border-t pt-3 space-y-2">
                <h4 className="font-medium text-sm">Tracking Timeline</h4>
                {s.scans.map((scan, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm">
                    <div className="size-2 rounded-full bg-primary" />
                    <span className="font-medium">{scan.status}</span>
                    <span className="text-muted-foreground">{scan.location}</span>
                    <span className="ml-auto text-xs text-muted-foreground">{scan.time}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        ))}
      </div>

      <div className="hidden md:block">
      <Card>
        <div className="overflow-x-auto"><Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-8"></TableHead>
              <TableHead>AWB</TableHead>
              <TableHead>Order</TableHead>
              <TableHead>Courier</TableHead>
              <TableHead>Service</TableHead>
              <TableHead>Pickup Date</TableHead>
              <TableHead>Expected Delivery</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Label</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shipments.map(s => (
              <React.Fragment key={s.id}>
                <TableRow className="cursor-pointer" onClick={() => setExpanded(expanded === s.id ? null : s.id)}>
                  <TableCell>
                    {expanded === s.id ? <ChevronDownIcon className="size-4" /> : <ChevronRightIcon className="size-4" />}
                  </TableCell>
                  <TableCell className="font-medium">{s.awb}</TableCell>
                  <TableCell>{s.orderId}</TableCell>
                  <TableCell>{s.courier}</TableCell>
                  <TableCell>{s.service}</TableCell>
                  <TableCell>{s.pickupDate}</TableCell>
                  <TableCell>{s.expectedDelivery}</TableCell>
                  <TableCell><StatusChip status={s.status} /></TableCell>
                  <TableCell>
                    <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); setLabelData(s); setLabelOpen(true) }}>
                      <DownloadIcon className="size-4" />
                    </Button>
                  </TableCell>
                </TableRow>
                {expanded === s.id && s.scans.length > 0 && (
                  <TableRow key={`${s.id}-scans`}>
                    <TableCell colSpan={8} className="bg-muted/30">
                      <div className="py-2 px-4 space-y-2">
                        <h4 className="font-medium text-sm">Tracking Timeline</h4>
                        {s.scans.map((scan, i) => (
                          <div key={i} className="flex items-center gap-3 text-sm">
                            <div className="size-2 rounded-full bg-primary" />
                            <span className="font-medium">{scan.status}</span>
                            <span className="text-muted-foreground">{scan.location}</span>
                            <span className="ml-auto text-xs text-muted-foreground">{scan.time}</span>
                          </div>
                        ))}
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </React.Fragment>
            ))}
          </TableBody>
        </Table></div>
      </Card>
      </div>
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
