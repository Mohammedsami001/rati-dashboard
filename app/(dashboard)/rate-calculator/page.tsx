"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { CalculatorIcon } from "lucide-react"

export default function RateCalculatorPage() {
  const [pickup, setPickup] = useState("")
  const [delivery, setDelivery] = useState("")
  const [weight, setWeight] = useState("0.5")
  const [length, setLength] = useState("10")
  const [breadth, setBreadth] = useState("10")
  const [height, setHeight] = useState("10")
  const [paymentMode, setPaymentMode] = useState<"prepaid" | "cod">("prepaid")
  const [orderValue, setOrderValue] = useState("")
  const [showResults, setShowResults] = useState(false)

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
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-semibold">Rate Calculator</h1>

      <Card>
        <CardHeader><CardTitle className="text-base">Parcel Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>Pickup Pincode</Label>
              <Input value={pickup} onChange={e => setPickup(e.target.value)} maxLength={6} placeholder="e.g. 411001" />
            </div>
            <div>
              <Label>Delivery Pincode</Label>
              <Input value={delivery} onChange={e => setDelivery(e.target.value)} maxLength={6} placeholder="e.g. 400001" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <Label>Weight (kg)</Label>
              <Input type="number" step="0.1" value={weight} onChange={e => setWeight(e.target.value)} />
            </div>
            <div>
              <Label>Length (cm)</Label>
              <Input type="number" value={length} onChange={e => setLength(e.target.value)} />
            </div>
            <div>
              <Label>Breadth (cm)</Label>
              <Input type="number" value={breadth} onChange={e => setBreadth(e.target.value)} />
            </div>
            <div>
              <Label>Height (cm)</Label>
              <Input type="number" value={height} onChange={e => setHeight(e.target.value)} />
            </div>
          </div>
          <div className="text-sm text-muted-foreground">
            Volumetric weight: {volumetricWeight.toFixed(2)} kg | Chargeable weight: {chargeableWeight.toFixed(2)} kg
          </div>
          <div>
            <Label>Payment Mode</Label>
            <RadioGroup value={paymentMode} onValueChange={v => setPaymentMode(v as "prepaid" | "cod")}>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="prepaid" id="prepaid" />
                <Label htmlFor="prepaid">Prepaid</Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="cod" id="cod" />
                <Label htmlFor="cod">COD</Label>
              </div>
            </RadioGroup>
          </div>
          {paymentMode === "cod" && (
            <div>
              <Label>Order Value (₹)</Label>
              <Input type="number" value={orderValue} onChange={e => setOrderValue(e.target.value)} />
            </div>
          )}
          <Button onClick={handleCalculate}>
            <CalculatorIcon className="size-4" />
            Calculate
          </Button>
        </CardContent>
      </Card>

      {showResults && (
        <Card>
          <CardHeader><CardTitle className="text-base">Results</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-lg border border-border p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">Blue Dart Surface</span>
                  <Badge variant="outline" className="text-xs">Recommended</Badge>
                </div>
                <div className="text-2xl font-bold tabular-nums">₹89.00</div>
                <div className="text-sm text-muted-foreground mt-2">
                  <div>Chargeable weight: {chargeableWeight.toFixed(2)} kg</div>
                  <div>Delivery by: 26 Oct</div>
                  <div>RTO charge: ₹89.00</div>
                </div>
              </div>
              <div className="rounded-lg border border-border p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">Blue Dart Air</span>
                </div>
                <div className="text-2xl font-bold tabular-nums">₹142.00</div>
                <div className="text-sm text-muted-foreground mt-2">
                  <div>Chargeable weight: {chargeableWeight.toFixed(2)} kg</div>
                  <div>Delivery by: 24 Oct</div>
                  <div>RTO charge: ₹142.00</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
