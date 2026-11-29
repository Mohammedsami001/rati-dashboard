"use client"

import { useWallet } from "@/contexts/wallet-context"
import { useState } from "react"
import { api } from "@/lib/api"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "sonner"
import { PackageIcon, TruckIcon, PlaneIcon, WalletIcon, CheckIcon, DownloadIcon, ArrowRightIcon } from "lucide-react"

interface ShipNowDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  orderId: string
  orderAmount: number
  paymentMode: "prepaid" | "cod"
  onSuccess?: () => void
}

const PICKUP_ADDRESSES = [
  { id: "wh-1", label: "Main Warehouse", pincode: "410506", state: "Maharashtra" },
  { id: "wh-2", label: "City Store", pincode: "411026", state: "Maharashtra" },
]

export function ShipNowDialog({
  open,
  onOpenChange,
  orderId,
  orderAmount,
  paymentMode,
  onSuccess,
}: ShipNowDialogProps) {
  const { balance: walletBalance, deduct } = useWallet()
  const [step, setStep] = useState(1)
  const [pickupId, setPickupId] = useState("wh-1")
  const [weight, setWeight] = useState(0.5)
  const [length, setLength] = useState(10)
  const [breadth, setBreadth] = useState(10)
  const [height, setHeight] = useState(10)
  const [tab, setTab] = useState("all")
  const [selectedService, setSelectedService] = useState<"Surface" | "Air">("Surface")
  const [pickupSchedule, setPickupSchedule] = useState<"today" | "tomorrow" | "dayafter">("today")
  const [awb, setAwb] = useState("")
  const [processing, setProcessing] = useState(false)

  const volumetricWeight = (length * breadth * height) / 5000
  const chargeableWeight = Math.max(weight, volumetricWeight)

  const surfacePrice = 89
  const airPrice = 142
  const selectedPrice = selectedService === "Surface" ? surfacePrice : airPrice

  const handleShip = async () => {
    if (walletBalance < selectedPrice) {
      toast.error("Insufficient wallet balance. Please recharge your wallet first.")
      return
    }
    setProcessing(true)
    try {
      const pickupDate =
        pickupSchedule === "today"
          ? "2026-10-22"
          : pickupSchedule === "tomorrow"
          ? "2026-10-23"
          : "2026-10-24"
      const result = await api.shipOrder(orderId, selectedService, selectedPrice, pickupDate)
      deduct(selectedPrice)
      setAwb(result.awb)
      setStep(4)
      toast.success(`AWB ${result.awb} generated successfully!`)
      onSuccess?.()
    } catch (e) {
      toast.error("Booking failed. Please try again.")
    } finally {
      setProcessing(false)
    }
  }

  const reset = () => {
    setStep(1)
    setAwb("")
    setSelectedService("Surface")
  }

  const handleClose = (openState: boolean) => {
    if (!openState) reset()
    onOpenChange(openState)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="w-[95vw] sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl p-4 sm:p-6">
        <DialogHeader className="pb-3 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-bold text-slate-900">
              Ship Order — {orderId}
            </DialogTitle>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
              Step {step} of 5
            </span>
          </div>
          <DialogDescription className="text-xs text-slate-500">
            Book Blue Dart courier dispatch and generate an automated AWB.
          </DialogDescription>
        </DialogHeader>

        {/* Step 1: Pickup Location */}
        {step === 1 && (
          <div className="space-y-4 pt-2">
            <div>
              <Label className="text-xs font-semibold text-slate-700">Select Dispatch Warehouse</Label>
              <Select value={pickupId} onValueChange={(v) => setPickupId(v ?? "wh-1")}>
                <SelectTrigger className="mt-1.5 h-10 rounded-xl text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-[#EAEFF5]">
                  {PICKUP_ADDRESSES.map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.label} ({a.pincode}, {a.state})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-500">
              Blue Dart courier will arrive at this warehouse to manifest and scan items.
            </div>
            <div className="flex justify-end pt-2">
              <Button
                className="h-9 rounded-xl bg-blue-900 hover:bg-blue-950 text-white text-xs font-semibold gap-1.5 cursor-pointer"
                onClick={() => setStep(2)}
              >
                Continue to Package <ArrowRightIcon className="size-3.5" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Weight & Dims */}
        {step === 2 && (
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <Label className="text-xs font-semibold text-slate-700">Dead Weight (kg)</Label>
                <Input
                  type="number"
                  step="0.1"
                  className="mt-1 h-10 rounded-xl text-xs"
                  value={weight}
                  onChange={(e) => setWeight(parseFloat(e.target.value) || 0.5)}
                />
              </div>
              <div>
                <Label className="text-xs font-semibold text-slate-700">Length (cm)</Label>
                <Input
                  type="number"
                  className="mt-1 h-10 rounded-xl text-xs"
                  value={length}
                  onChange={(e) => setLength(parseInt(e.target.value) || 10)}
                />
              </div>
              <div>
                <Label className="text-xs font-semibold text-slate-700">Breadth (cm)</Label>
                <Input
                  type="number"
                  className="mt-1 h-10 rounded-xl text-xs"
                  value={breadth}
                  onChange={(e) => setBreadth(parseInt(e.target.value) || 10)}
                />
              </div>
              <div>
                <Label className="text-xs font-semibold text-slate-700">Height (cm)</Label>
                <Input
                  type="number"
                  className="mt-1 h-10 rounded-xl text-xs"
                  value={height}
                  onChange={(e) => setHeight(parseInt(e.target.value) || 10)}
                />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs flex justify-between">
              <span className="text-slate-700">
                Volumetric Weight: <strong className="text-slate-900">{volumetricWeight.toFixed(2)} kg</strong>
              </span>
              <span className="text-slate-900 font-bold">
                Chargeable Weight: {chargeableWeight.toFixed(2)} kg
              </span>
            </div>

            <div className="flex justify-between pt-2">
              <Button variant="outline" className="h-9 rounded-xl text-xs cursor-pointer" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button
                className="h-9 rounded-xl bg-blue-900 hover:bg-blue-950 text-white text-xs font-semibold gap-1.5 cursor-pointer"
                onClick={() => setStep(3)}
              >
                View Courier Rates <ArrowRightIcon className="size-3.5" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Courier Selection */}
        {step === 3 && (
          <div className="space-y-4 pt-2">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div><span className="text-slate-400 block text-[10px]">Route</span> Pune → Delivery</div>
              <div><span className="text-slate-400 block text-[10px]">Weight</span> {chargeableWeight.toFixed(2)} kg</div>
              <div><span className="text-slate-400 block text-[10px]">Order Value</span> ₹{orderAmount}</div>
              <div><span className="text-slate-400 block text-[10px]">Mode</span> {paymentMode.toUpperCase()}</div>
            </div>

            <div className="space-y-3">
              {/* Surface */}
              <div
                className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                  selectedService === "Surface"
                    ? "border-slate-800 bg-slate-50/60 shadow-xs"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
                onClick={() => setSelectedService("Surface")}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="size-9 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center">
                      <TruckIcon className="size-4" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                        Blue Dart Surface
                        <span className="text-[10px] font-bold text-slate-800 bg-slate-200 px-2 py-0.5 rounded-full">
                          Best Value
                        </span>
                      </div>
                      <div className="text-xs text-slate-500">Delivery by 26 Oct · RTO: ₹89.00</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-lg text-slate-900 tabular-nums">₹89.00</div>
                    <div className="text-[10px] text-slate-400">+ GST</div>
                  </div>
                </div>
              </div>

              {/* Air */}
              <div
                className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                  selectedService === "Air"
                    ? "border-slate-800 bg-slate-50/60 shadow-xs"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
                onClick={() => setSelectedService("Air")}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="size-9 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center">
                      <PlaneIcon className="size-4" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-slate-900">Blue Dart Air Priority</div>
                      <div className="text-xs text-slate-500">Delivery by 24 Oct · RTO: ₹142.00</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-lg text-slate-900 tabular-nums">₹142.00</div>
                    <div className="text-[10px] text-slate-400">+ GST</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
              <div>
                <span className="text-slate-500">Wallet balance: </span>
                <strong className="text-slate-900 font-bold">₹{walletBalance.toFixed(2)}</strong>
                <span className="text-slate-400 block text-[11px]">
                  Balance after deduction: ₹{(walletBalance - selectedPrice).toFixed(2)}
                </span>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="h-9 rounded-xl text-xs" onClick={() => setStep(2)}>
                  Back
                </Button>
                <Button
                  className="h-9 rounded-xl bg-blue-900 hover:bg-blue-950 text-white text-xs font-semibold shadow-xs cursor-pointer"
                  onClick={handleShip}
                  disabled={processing || walletBalance < selectedPrice}
                >
                  {processing ? "Assigning AWB..." : `Confirm & Ship (₹${selectedPrice})`}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Schedule Pickup */}
        {step === 4 && (
          <div className="space-y-4 pt-2">
            <div className="text-center py-3">
              <div className="size-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-2">
                <CheckIcon className="size-6 stroke-[3]" />
              </div>
              <h4 className="font-bold text-base text-slate-900">AWB Assigned Successfully!</h4>
              <p className="text-xs text-slate-500 font-mono mt-1 font-bold">AWB: {awb}</p>
            </div>

            <div>
              <Label className="text-xs font-semibold text-slate-700 block mb-2">Schedule Courier Pickup</Label>
              <RadioGroup
                value={pickupSchedule}
                onValueChange={(v) => setPickupSchedule(v as any)}
                className="grid grid-cols-3 gap-2"
              >
                {[
                  { id: "today", label: "Today (22 Oct)" },
                  { id: "tomorrow", label: "Tomorrow (23 Oct)" },
                  { id: "dayafter", label: "Day After (24 Oct)" },
                ].map((s) => (
                  <div
                    key={s.id}
                    className={`p-3 rounded-xl border text-center cursor-pointer transition-all ${
                      pickupSchedule === s.id ? "border-slate-800 bg-slate-100/70" : "border-slate-200"
                    }`}
                    onClick={() => setPickupSchedule(s.id as any)}
                  >
                    <RadioGroupItem value={s.id} id={s.id} className="sr-only" />
                    <Label htmlFor={s.id} className="text-xs font-semibold text-slate-800 cursor-pointer block">
                      {s.label}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <div className="flex justify-between pt-2">
              <Button variant="outline" className="h-9 rounded-xl text-xs cursor-pointer" onClick={() => setStep(5)}>
                I'll schedule later
              </Button>
              <Button
                className="h-9 rounded-xl bg-blue-900 hover:bg-blue-950 text-white text-xs font-semibold cursor-pointer"
                onClick={() => setStep(5)}
              >
                Confirm Pickup Slot
              </Button>
            </div>
          </div>
        )}

        {/* Step 5: Finished */}
        {step === 5 && (
          <div className="space-y-4 pt-2 text-center">
            <div className="size-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckIcon className="size-6 stroke-[3]" />
            </div>
            <h4 className="font-bold text-base text-slate-900">Shipment Ready for Dispatch</h4>
            <p className="text-xs text-slate-500">
              Blue Dart courier will arrive on{" "}
              {pickupSchedule === "today" ? "22 Oct 2026" : pickupSchedule === "tomorrow" ? "23 Oct 2026" : "24 Oct 2026"}.
              Please print and paste the shipping label onto your package.
            </p>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs font-mono font-bold text-slate-800">
              AWB: {awb}
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <Button
                variant="outline"
                className="h-9 rounded-xl text-xs font-semibold cursor-pointer"
                onClick={() => {
                  reset()
                  onOpenChange(false)
                }}
              >
                Close Window
              </Button>
              <Button
                className="h-9 rounded-xl bg-blue-900 hover:bg-blue-950 text-white text-xs font-semibold gap-1.5 cursor-pointer"
                onClick={() => {
                  reset()
                  onOpenChange(false)
                }}
              >
                <DownloadIcon className="size-3.5" /> Download Label (PDF)
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
