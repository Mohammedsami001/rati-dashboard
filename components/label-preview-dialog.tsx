"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { PrinterIcon, DownloadIcon } from "lucide-react"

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
  open,
  onOpenChange,
  awb,
  orderId,
  customerName,
  address,
  city,
  state,
  pincode,
  paymentMode,
  codAmount,
  weight,
  dimensions,
  productName,
  invoiceValue,
}: LabelPreviewDialogProps) {
  const handlePrint = () => {
    window.print()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] sm:max-w-md max-h-[90vh] overflow-y-auto rounded-2xl p-4 sm:p-6">
        <DialogHeader className="pb-3 border-b border-slate-100">
          <DialogTitle className="text-lg font-bold text-slate-900">
            Standard Shipping Label (4x6)
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Official Blue Dart courier dispatch manifest label.
          </DialogDescription>
        </DialogHeader>

        {/* Realistic Thermal Label Card */}
        <div className="border-2 border-dashed border-slate-300 rounded-2xl p-4 bg-white text-black text-xs space-y-3 font-sans shadow-sm my-2">
          {/* Header */}
          <div className="grid grid-cols-2 gap-2 border-b-2 border-black pb-2">
            <div>
              <div className="font-black text-sm uppercase tracking-tight">Blue Dart Surface</div>
              <div className="text-[10px] text-slate-600">Merchant: Aarav Naturals</div>
            </div>
            <div className="text-right">
              <div className="font-mono text-base font-black">{awb}</div>
              <div className="text-[10px] font-bold">Cluster: MH-PUN-01</div>
            </div>
          </div>

          {/* Recipient */}
          <div className="border-b border-black pb-2">
            <span className="text-[10px] font-bold text-slate-500 uppercase block">Ship To:</span>
            <div className="font-bold text-sm text-black">{customerName}</div>
            <div className="text-xs leading-relaxed">{address}</div>
            <div className="font-bold text-xs">{city}, {state} - {pincode}</div>
          </div>

          {/* Payment & Routing */}
          <div className="grid grid-cols-2 gap-2 border-b border-black pb-2 text-[11px]">
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase block">Payment:</span>
              <div className="font-black text-sm">
                {paymentMode === "cod" ? `COD: ₹${codAmount || invoiceValue}` : "PREPAID"}
              </div>
            </div>
            <div className="text-right">
              <div>Order: <strong>{orderId}</strong></div>
              <div>Routing: <strong>PUN-MUM-01</strong></div>
            </div>
          </div>

          {/* Dims & Item */}
          <div className="grid grid-cols-2 gap-2 border-b border-black pb-2 text-[10px]">
            <div>
              <div>Dead Wt: <strong>{weight} kg</strong></div>
              <div>Dims: <strong>{dimensions.length}x{dimensions.breadth}x{dimensions.height} cm</strong></div>
            </div>
            <div className="text-right">
              <div>Item: <strong>{productName}</strong></div>
              <div>Value: <strong>₹{invoiceValue}</strong></div>
            </div>
          </div>

          {/* Barcode Graphic */}
          <div className="text-center pt-1">
            <div className="font-mono text-xs tracking-widest font-black select-none">
              ||| | ||||| || |||||| | |||| ||| |||| |
            </div>
            <div className="font-mono text-[11px] font-bold mt-0.5">{awb}</div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <Button
            variant="outline"
            className="h-9 rounded-xl text-xs font-semibold"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
          <Button
            className="h-9 rounded-xl bg-blue-900 hover:bg-blue-950 text-white text-xs font-semibold gap-1.5 shadow-xs cursor-pointer"
            onClick={handlePrint}
          >
            <PrinterIcon className="size-3.5" />
            Print Thermal Label
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
