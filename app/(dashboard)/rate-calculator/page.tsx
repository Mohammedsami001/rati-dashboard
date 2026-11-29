"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { CalculatorIcon, TruckIcon, PlaneIcon, CheckCircle2Icon, ShieldCheckIcon } from "lucide-react"
import { PageHeader } from "@/components/ui/page-header"

export default function RateCalculatorPage() {
  const [pickup, setPickup] = useState("411001")
  const [delivery, setDelivery] = useState("400001")
  const [weight, setWeight] = useState("0.5")
  const [length, setLength] = useState("10")
  const [breadth, setBreadth] = useState("10")
  const [height, setHeight] = useState("10")
  const [paymentMode, setPaymentMode] = useState<"prepaid" | "cod">("prepaid")
  const [orderValue, setOrderValue] = useState("1200")
  const [showResults, setShowResults] = useState(true)

  const weightNum = parseFloat(weight) || 0
  const lengthNum = parseInt(length) || 0
  const breadthNum = parseInt(breadth) || 0
  const heightNum = parseInt(height) || 0
  const volumetricWeight = (lengthNum * breadthNum * heightNum) / 5000
  const chargeableWeight = Math.max(weightNum, volumetricWeight)

  const handleCalculate = () => {
    setShowResults(true)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title="Shipping Rate Calculator"
        description="Estimate courier charges based on volumetric dimensions, dead weight and destination pincode."
      />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
        {/* Input Details */}
        <Card className="bg-white border-[#EAEFF5] rounded-2xl shadow-[0_2px_10px_-3px_rgba(15,23,42,0.03)] p-5 space-y-5">
          <CardHeader className="p-0 pb-4 border-b border-[#EAEFF5]">
            <CardTitle className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Parcel & Route Details
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-xs font-semibold text-slate-700">Origin / Pickup Pincode</Label>
                <Input
                  className="mt-1.5 h-10 rounded-xl text-xs font-mono"
                  value={pickup}
                  onChange={(e) => setPickup(e.target.value)}
                  maxLength={6}
                  placeholder="e.g. 411001"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold text-slate-700">Destination Pincode</Label>
                <Input
                  className="mt-1.5 h-10 rounded-xl text-xs font-mono"
                  value={delivery}
                  onChange={(e) => setDelivery(e.target.value)}
                  maxLength={6}
                  placeholder="e.g. 400001"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <Label className="text-xs font-semibold text-slate-700">Dead Wt (kg)</Label>
                <Input
                  type="number"
                  step="0.1"
                  className="mt-1.5 h-10 rounded-xl text-xs font-bold"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                />
              </div>
              <div>
                <Label className="text-xs font-semibold text-slate-700">Length (cm)</Label>
                <Input
                  type="number"
                  className="mt-1.5 h-10 rounded-xl text-xs"
                  value={length}
                  onChange={(e) => setLength(e.target.value)}
                />
              </div>
              <div>
                <Label className="text-xs font-semibold text-slate-700">Breadth (cm)</Label>
                <Input
                  type="number"
                  className="mt-1.5 h-10 rounded-xl text-xs"
                  value={breadth}
                  onChange={(e) => setBreadth(e.target.value)}
                />
              </div>
              <div>
                <Label className="text-xs font-semibold text-slate-700">Height (cm)</Label>
                <Input
                  type="number"
                  className="mt-1.5 h-10 rounded-xl text-xs"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500">
                Volumetric Weight: <strong className="text-slate-900">{volumetricWeight.toFixed(2)} kg</strong>
              </span>
              <span className="text-slate-500">
                Chargeable Weight: <strong className="text-blue-700">{chargeableWeight.toFixed(2)} kg</strong>
              </span>
            </div>

            <div>
              <Label className="text-xs font-semibold text-slate-700 block mb-2">Payment Type</Label>
              <RadioGroup
                value={paymentMode}
                onValueChange={(v) => setPaymentMode(v as any)}
                className="flex items-center gap-4"
              >
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="prepaid" id="calc-prepaid" />
                  <Label htmlFor="calc-prepaid" className="text-xs font-semibold text-slate-800 cursor-pointer">
                    Prepaid
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="cod" id="calc-cod" />
                  <Label htmlFor="calc-cod" className="text-xs font-semibold text-slate-800 cursor-pointer">
                    Cash on Delivery (COD)
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {paymentMode === "cod" && (
              <div>
                <Label className="text-xs font-semibold text-slate-700">Order Invoice Value (₹)</Label>
                <Input
                  type="number"
                  className="mt-1.5 h-10 rounded-xl text-xs font-bold tabular-nums"
                  value={orderValue}
                  onChange={(e) => setOrderValue(e.target.value)}
                />
              </div>
            )}

            <Button
              className="w-full h-10 rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-semibold text-xs shadow-xs gap-2 cursor-pointer"
              onClick={handleCalculate}
            >
              <CalculatorIcon className="size-4" />
              Recalculate Rates
            </Button>
          </CardContent>
        </Card>

        {/* Results Comparison Column */}
        {showResults && (
          <div className="space-y-4">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
              Available Courier Quotes
            </span>

            {/* Blue Dart Surface */}
            <Card className="bg-white border-2 border-slate-800 rounded-2xl p-5 shadow-sm space-y-3 relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-slate-900 text-white text-[10px] font-bold px-3 py-0.5 rounded-bl-xl tracking-tight">
                Recommended
              </div>
              <div className="flex items-center gap-2.5">
                <div className="size-8 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center font-bold">
                  <TruckIcon className="size-4" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900">Blue Dart Surface</h4>
                  <p className="text-[11px] text-slate-500">Economy standard ground delivery</p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-baseline justify-between">
                <div>
                  <span className="text-2xl font-bold text-slate-900 tabular-nums">₹89.00</span>
                  <span className="text-[11px] text-slate-400 block">+ 18% GST</span>
                </div>
                <div className="text-right text-xs">
                  <span className="text-emerald-700 font-semibold block">Delivery by 26 Oct</span>
                  <span className="text-slate-400 text-[10px]">RTO Fee: ₹89.00</span>
                </div>
              </div>
            </Card>

            {/* Blue Dart Air */}
            <Card className="bg-white border border-[#EAEFF5] hover:border-slate-300 rounded-2xl p-5 shadow-2xs space-y-3 transition-colors">
              <div className="flex items-center gap-2.5">
                <div className="size-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center font-bold">
                  <PlaneIcon className="size-4" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900">Blue Dart Air Express</h4>
                  <p className="text-[11px] text-slate-500">Next-flight priority courier</p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-baseline justify-between">
                <div>
                  <span className="text-2xl font-bold text-slate-900 tabular-nums">₹142.00</span>
                  <span className="text-[11px] text-slate-400 block">+ 18% GST</span>
                </div>
                <div className="text-right text-xs">
                  <span className="text-blue-700 font-semibold block">Delivery by 24 Oct</span>
                  <span className="text-slate-400 text-[10px]">RTO Fee: ₹142.00</span>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
