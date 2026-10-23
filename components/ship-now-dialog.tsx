"use client"

import { useWallet } from "@/contexts/wallet-context"

import { useState } from "react"
import { api } from "@/lib/api"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "sonner"
import { PackageIcon, TruckIcon, WalletIcon, CheckIcon, DownloadIcon } from "lucide-react"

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

export function ShipNowDialog({ open, onOpenChange, orderId, orderAmount, paymentMode, onSuccess }: ShipNowDialogProps) {
  const { balance: walletBalance, deduct } = useWallet()
  const [step, setStep] = useState(1)
  const [pickupId, setPickupId] = useState("wh-1")
  const [weight, setWeight] = useState(0.5)
  const [length, setLength] = useState(10)
  const [breadth, setBreadth] = useState(10)
  const [height, setHeight] = useState(10)
  const [tab, setTab] = useState("all")
  const [sort, setSort] = useState("recommended")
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
      toast.error("Insufficient wallet balance. Please recharge.")
      return
    }
    setProcessing(true)
    try {
      const pickupDate = pickupSchedule === "today" ? "2026-10-22" :
                        pickupSchedule === "tomorrow" ? "2026-10-23" : "2026-10-24"
      const result = await api.shipOrder(orderId, selectedService, selectedPrice, pickupDate)
      deduct(selectedPrice)
      setAwb(result.awb)
      setStep(4)
      toast.success("AWB generated successfully")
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

  const handleClose = (open: boolean) => {
    if (!open) reset()
    onOpenChange(open)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Ship Now - {orderId}</DialogTitle>
          <DialogDescription>
            Step {step} of 5
          </DialogDescription>
        </DialogHeader>

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <Label>Pickup Address</Label>
              <Select value={pickupId} onValueChange={v => setPickupId(v ?? "wh-1")}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PICKUP_ADDRESSES.map(a => (
                    <SelectItem key={a.id} value={a.id}>{a.label} ({a.pincode})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end">
              <Button onClick={() => setStep(2)}>Next</Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <Label>Weight (kg)</Label>
                <Input type="number" step="0.1" value={weight} onChange={e => setWeight(parseFloat(e.target.value) || 0.5)} />
              </div>
              <div>
                <Label>Length (cm)</Label>
                <Input type="number" value={length} onChange={e => setLength(parseInt(e.target.value) || 10)} />
              </div>
              <div>
                <Label>Breadth (cm)</Label>
                <Input type="number" value={breadth} onChange={e => setBreadth(parseInt(e.target.value) || 10)} />
              </div>
              <div>
                <Label>Height (cm)</Label>
                <Input type="number" value={height} onChange={e => setHeight(parseInt(e.target.value) || 10)} />
              </div>
            </div>
            <div className="text-sm text-muted-foreground">
              Volumetric weight: {volumetricWeight.toFixed(2)} kg (used for pricing)
            </div>
            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
              <Button onClick={() => setStep(3)}>Next</Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            {/* Summary strip */}
            <div className="rounded-lg bg-muted/50 p-3 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                <div><span className="text-muted-foreground">Route:</span> {PICKUP_ADDRESSES.find(a => a.id === pickupId)?.pincode} ({PICKUP_ADDRESSES.find(a => a.id === pickupId)?.state}) → Delivery</div>
                <div><span className="text-muted-foreground">Weight:</span> {chargeableWeight.toFixed(2)} kg</div>
                <div><span className="text-muted-foreground">Value:</span> ₹{orderAmount.toLocaleString("en-IN")}</div>
                <div><span className="text-muted-foreground">Payment:</span> {paymentMode === "cod" ? "COD" : "Prepaid"}</div>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-accent/50 p-2 text-sm text-accent-foreground">
              Pickup by Blue Dart from the warehouse
            </div>

            <Tabs value={tab} onValueChange={setTab}>
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="air">Air</TabsTrigger>
                <TabsTrigger value="surface">Surface</TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">Sort:</span>
              <Button size="sm" variant={sort === "recommended" ? "default" : "outline"} onClick={() => setSort("recommended")}>Recommended</Button>
              <Button size="sm" variant={sort === "cheapest" ? "default" : "outline"} onClick={() => setSort("cheapest")}>Cheapest</Button>
            </div>

            <div className="space-y-3">
              {/* Surface option */}
              {(tab === "all" || tab === "surface") && (
                <div
                  className={`rounded-lg border p-4 cursor-pointer ${selectedService === "Surface" ? "border-primary bg-primary/5" : "border-border"}`}
                  onClick={() => setSelectedService("Surface")}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <input type="radio" checked={selectedService === "Surface"} onChange={() => setSelectedService("Surface")} />
                      <div>
                        <div className="font-medium">Blue Dart Surface</div>
                        <div className="text-sm text-muted-foreground">Recommended · 0.5 kg · Delivery by 26 Oct</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold tabular-nums">₹89.00</div>
                      <div className="text-xs text-muted-foreground">RTO: ₹89.00</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Air option */}
              {(tab === "all" || tab === "air") && (
                <div
                  className={`rounded-lg border p-4 cursor-pointer ${selectedService === "Air" ? "border-primary bg-primary/5" : "border-border"}`}
                  onClick={() => setSelectedService("Air")}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <input type="radio" checked={selectedService === "Air"} onChange={() => setSelectedService("Air")} />
                      <div>
                        <div className="font-medium">Blue Dart Air</div>
                        <div className="text-sm text-muted-foreground">0.5 kg · Delivery by 24 Oct</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold tabular-nums">₹142.00</div>
                      <div className="text-xs text-muted-foreground">RTO: ₹142.00</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Sticky footer */}
            <div className="sticky bottom-0 bg-background border-t border-border pt-3 flex items-center justify-between">
              <div className="text-sm">
                <span className="font-medium">{selectedService === "Surface" ? "Blue Dart Surface" : "Blue Dart Air"}</span>
                <span className="ml-2 tabular-nums">₹{selectedPrice.toFixed(2)}</span>
                <span className="ml-2 text-muted-foreground">Balance after: ₹{(walletBalance - selectedPrice).toFixed(2)}</span>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep(2)}>Back</Button>
                <Button onClick={handleShip} disabled={processing || walletBalance < selectedPrice}>
                  {processing ? "Processing..." : "Ship Now"}
                </Button>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div className="text-center py-4">
              <CheckIcon className="size-12 text-success mx-auto mb-2" />
              <h3 className="font-semibold text-lg">AWB Assigned</h3>
            </div>
            <div className="rounded-lg border border-border p-4 space-y-2 text-sm">
              <div><span className="text-muted-foreground">Courier:</span> Blue Dart {selectedService}</div>
              <div><span className="text-muted-foreground">AWB:</span> <span className="font-mono font-medium">{awb}</span></div>
              <div><span className="text-muted-foreground">Pickup Address:</span> {PICKUP_ADDRESSES.find(a => a.id === pickupId)?.label}</div>
            </div>
            <div>
              <Label>Schedule Pickup</Label>
              <RadioGroup value={pickupSchedule} onValueChange={v => setPickupSchedule(v as any)} className="mt-2">
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="today" id="today" />
                  <Label htmlFor="today">Today</Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="tomorrow" id="tomorrow" />
                  <Label htmlFor="tomorrow">Tomorrow</Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="dayafter" id="dayafter" />
                  <Label htmlFor="dayafter">Day after</Label>
                </div>
              </RadioGroup>
            </div>
            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep(5)}>I'll do it later</Button>
              <Button onClick={() => setStep(5)}>Schedule pickup</Button>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <div className="text-center py-4">
              <CheckIcon className="size-12 text-success mx-auto mb-2" />
              <h3 className="font-semibold text-lg">Shipment Confirmed</h3>
            </div>
            <div className="rounded-lg border border-border p-4 space-y-2 text-sm">
              <div><span className="text-muted-foreground">Courier:</span> Blue Dart {selectedService}</div>
              <div><span className="text-muted-foreground">Pickup Date:</span> {pickupSchedule === "today" ? "22 Oct 2026" : pickupSchedule === "tomorrow" ? "23 Oct 2026" : "24 Oct 2026"}</div>
              <div><span className="text-muted-foreground">AWB:</span> <span className="font-mono font-medium">{awb}</span></div>
            </div>
            <p className="text-sm text-muted-foreground">Print the label and attach it before pickup.</p>
            <div className="flex justify-between">
              <Button variant="outline" onClick={() => { reset(); onOpenChange(false) }}>
                <DownloadIcon className="size-4" /> Download label
              </Button>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => { reset(); onOpenChange(false) }}>View orders</Button>
                <Button onClick={() => { reset(); setStep(1) }}>Ship another order</Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
