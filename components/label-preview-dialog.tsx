"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { PackageIcon } from "lucide-react"

interface LabelPreviewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  awb: string
  orderId: string
  customerName: string
  address: string
  city: string
  state: string
  pincode: string
  paymentMode: string
  codAmount?: number
  weight: number
  dimensions: { length: number; breadth: number; height: number }
  productName: string
  invoiceValue: number
}

export function LabelPreviewDialog({
  open, onOpenChange, awb, orderId, customerName, address, city, state, pincode,
  paymentMode, codAmount, weight, dimensions, productName, invoiceValue
}: LabelPreviewDialogProps) {
  const handlePrint = () => {
    window.print()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Shipping Label</DialogTitle>
        </DialogHeader>
        <div className="border border-border rounded-lg p-4 bg-white text-black text-xs" style={{ width: "4in", minHeight: "6in" }}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
            <div className="border border-black p-2">
              <div className="font-bold">Blue Dart Surface</div>
              <div className="text-[10px]">Aarav Naturals</div>
            </div>
            <div className="border border-black p-2 text-center">
              <div className="font-mono text-lg font-bold">{awb}</div>
              <div className="text-[10px]">Cluster: MH-PUN-01</div>
            </div>
          </div>

          <div className="border border-black p-2 mb-3">
            <div className="font-bold text-sm">{customerName}</div>
            <div>{address}</div>
            <div>{city}, {state} - {pincode}</div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
            <div className="border border-black p-2">
              <div className="font-bold">{paymentMode === "cod" ? `COD: ₹${codAmount}` : "Prepaid"}</div>
            </div>
            <div className="border border-black p-2">
              <div className="text-[10px]">Order: {orderId}</div>
              <div className="text-[10px]">Track: {awb}</div>
              <div className="text-[10px]">Routing: PUN-MUM-01</div>
              <div className="text-[10px]">Date: 22 Oct 2026</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
            <div className="border border-black p-2">
              <div className="text-[10px]">Dead weight: {weight} kg</div>
              <div className="text-[10px]">Dims: {dimensions.length}x{dimensions.breadth}x{dimensions.height} cm</div>
              <div className="text-[10px]">Pieces: 1</div>
            </div>
            <div className="border border-black p-2">
              <div className="text-[10px]">Product: {productName}</div>
              <div className="text-[10px]">Invoice value: ₹{invoiceValue}</div>
              <div className="text-[10px]">Sold by: Aarav Naturals</div>
            </div>
          </div>

          {/* Barcode placeholder */}
          <div className="border border-black p-2 text-center">
            <div className="font-mono text-xs tracking-widest">||||||||||||||||||||||||</div>
            <div className="text-[10px] mt-1">{awb}</div>
          </div>
        </div>
        <div className="flex justify-end mt-4">
          <Button onClick={handlePrint}>
            <PackageIcon className="size-4" />
            Print
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
