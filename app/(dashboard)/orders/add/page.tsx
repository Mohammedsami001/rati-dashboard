"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { api } from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { PlusIcon, TrashIcon, ArrowLeftIcon, CheckIcon } from "lucide-react"
import { PageHeader } from "@/components/ui/page-header"

const PINCODE_MAP: Record<string, { city: string; state: string }> = {
  "411001": { city: "Pune", state: "Maharashtra" },
  "400001": { city: "Mumbai", state: "Maharashtra" },
  "110001": { city: "Delhi", state: "Delhi" },
  "560001": { city: "Bangalore", state: "Karnataka" },
  "600001": { city: "Chennai", state: "Tamil Nadu" },
  "700001": { city: "Kolkata", state: "West Bengal" },
}

function formatCurrency(amount: number): string {
  return "₹" + amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function AddOrderPage() {
  const router = useRouter()
  const [buyer, setBuyer] = useState({ name: "", phone: "", email: "" })
  const [address, setAddress] = useState({
    house: "",
    landmark: "",
    pincode: "",
    city: "",
    state: "",
    type: "residential" as "residential" | "commercial",
  })
  const [items, setItems] = useState([{ name: "", sku: "", quantity: 1, price: 0 }])
  const [paymentMode, setPaymentMode] = useState<"prepaid" | "cod">("prepaid")
  const [codAmount, setCodAmount] = useState(0)
  const [pkg, setPkg] = useState({ weight: 0.5, length: 10, breadth: 10, height: 10 })
  const [pickupId, setPickupId] = useState("wh-1")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)

  const handlePincodeChange = (pincode: string) => {
    setAddress((prev) => ({ ...prev, pincode }))
    const info = PINCODE_MAP[pincode]
    if (info) {
      setAddress((prev) => ({ ...prev, city: info.city, state: info.state }))
    }
  }

  const addItem = () =>
    setItems((prev) => [...prev, { name: "", sku: "", quantity: 1, price: 0 }])
  const removeItem = (i: number) =>
    setItems((prev) => prev.filter((_, idx) => idx !== i))
  const updateItem = (i: number, field: string, value: any) => {
    setItems((prev) =>
      prev.map((item, idx) => (idx === i ? { ...item, [field]: value } : item))
    )
  }

  const handleSubmit = async () => {
    const newErrors: Record<string, string> = {}
    if (!buyer.name.trim()) newErrors.buyerName = "Name is required"
    if (!buyer.phone.trim()) newErrors.buyerPhone = "Phone is required"
    if (!address.house.trim()) newErrors.addressHouse = "House/street is required"
    if (!address.pincode.trim()) newErrors.addressPincode = "Pincode is required"
    if (items.some((i) => !i.name.trim())) newErrors.items = "All items need a title/name"

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setSubmitting(true)
    const amount = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
    await api.addOrder({
      customer: { name: buyer.name, phone: buyer.phone, email: buyer.email || undefined },
      city: address.city || "Pune",
      state: address.state || "Maharashtra",
      pincode: address.pincode,
      address: { house: address.house, landmark: address.landmark || undefined, type: address.type },
      items,
      amount,
      paymentMode,
      codAmount: paymentMode === "cod" ? codAmount : undefined,
      status: "New",
      courier: "Blue Dart",
      weight: pkg.weight,
      dimensions: { length: pkg.length, breadth: pkg.breadth, height: pkg.height },
      source: "Manual",
    })

    router.push("/orders")
  }

  const totalAmount = items.reduce((sum, i) => sum + (i.price || 0) * (i.quantity || 1), 0)

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header with back button */}
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          className="size-9 rounded-xl border-[#EAEFF5] bg-white text-slate-700 hover:bg-slate-50"
          onClick={() => router.push("/orders")}
        >
          <ArrowLeftIcon className="size-4" />
        </Button>
        <PageHeader
          title="Create New Order"
          description="Manually create and register an order for logistics fulfillment."
          className="pb-0"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
        {/* Left Form Column */}
        <div className="space-y-6">
          {/* Buyer Details */}
          <Card className="bg-white border-[#EAEFF5] rounded-2xl shadow-[0_2px_10px_-3px_rgba(15,23,42,0.03)] p-5">
            <CardHeader className="p-0 pb-4 border-b border-[#EAEFF5]">
              <CardTitle className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                1. Buyer Information
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 pt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-semibold text-slate-700">Full Name *</Label>
                  <Input
                    className="mt-1.5 h-10 rounded-xl text-xs"
                    placeholder="e.g. Priya Sharma"
                    value={buyer.name}
                    onChange={(e) => setBuyer((p) => ({ ...p, name: e.target.value }))}
                  />
                  {errors.buyerName && <p className="text-[11px] text-red-600 mt-1">{errors.buyerName}</p>}
                </div>
                <div>
                  <Label className="text-xs font-semibold text-slate-700">Phone Number *</Label>
                  <Input
                    className="mt-1.5 h-10 rounded-xl text-xs"
                    placeholder="e.g. 9876543210"
                    value={buyer.phone}
                    onChange={(e) => setBuyer((p) => ({ ...p, phone: e.target.value }))}
                  />
                  {errors.buyerPhone && <p className="text-[11px] text-red-600 mt-1">{errors.buyerPhone}</p>}
                </div>
              </div>
              <div>
                <Label className="text-xs font-semibold text-slate-700">Email Address (Optional)</Label>
                <Input
                  className="mt-1.5 h-10 rounded-xl text-xs"
                  placeholder="priya@example.com"
                  value={buyer.email}
                  onChange={(e) => setBuyer((p) => ({ ...p, email: e.target.value }))}
                />
              </div>
            </CardContent>
          </Card>

          {/* Delivery Address */}
          <Card className="bg-white border-[#EAEFF5] rounded-2xl shadow-[0_2px_10px_-3px_rgba(15,23,42,0.03)] p-5">
            <CardHeader className="p-0 pb-4 border-b border-[#EAEFF5]">
              <CardTitle className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                2. Delivery Address
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 pt-4 space-y-4">
              <div>
                <Label className="text-xs font-semibold text-slate-700">Flat / House No. & Street *</Label>
                <Input
                  className="mt-1.5 h-10 rounded-xl text-xs"
                  placeholder="e.g. Flat 402, Green Valley Apartments"
                  value={address.house}
                  onChange={(e) => setAddress((p) => ({ ...p, house: e.target.value }))}
                />
                {errors.addressHouse && <p className="text-[11px] text-red-600 mt-1">{errors.addressHouse}</p>}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <Label className="text-xs font-semibold text-slate-700">PIN Code *</Label>
                  <Input
                    className="mt-1.5 h-10 rounded-xl text-xs font-mono"
                    maxLength={6}
                    placeholder="411001"
                    value={address.pincode}
                    onChange={(e) => handlePincodeChange(e.target.value)}
                  />
                  {errors.addressPincode && <p className="text-[11px] text-red-600 mt-1">{errors.addressPincode}</p>}
                </div>
                <div>
                  <Label className="text-xs font-semibold text-slate-700">City</Label>
                  <Input
                    className="mt-1.5 h-10 rounded-xl text-xs bg-slate-50"
                    placeholder="Pune"
                    value={address.city}
                    onChange={(e) => setAddress((p) => ({ ...p, city: e.target.value }))}
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold text-slate-700">State</Label>
                  <Input
                    className="mt-1.5 h-10 rounded-xl text-xs bg-slate-50"
                    placeholder="Maharashtra"
                    value={address.state}
                    onChange={(e) => setAddress((p) => ({ ...p, state: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <Label className="text-xs font-semibold text-slate-700">Landmark (Optional)</Label>
                <Input
                  className="mt-1.5 h-10 rounded-xl text-xs"
                  placeholder="Near Phoenix Mall"
                  value={address.landmark}
                  onChange={(e) => setAddress((p) => ({ ...p, landmark: e.target.value }))}
                />
              </div>
              <div>
                <Label className="text-xs font-semibold text-slate-700 block mb-2">Address Type</Label>
                <RadioGroup
                  value={address.type}
                  onValueChange={(v) => setAddress((p) => ({ ...p, type: v as any }))}
                  className="flex items-center gap-4"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="residential" id="res" />
                    <Label htmlFor="res" className="text-xs text-slate-700 font-medium cursor-pointer">
                      Residential
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="commercial" id="com" />
                    <Label htmlFor="com" className="text-xs text-slate-700 font-medium cursor-pointer">
                      Commercial / Office
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            </CardContent>
          </Card>

          {/* Items */}
          <Card className="bg-white border-[#EAEFF5] rounded-2xl shadow-[0_2px_10px_-3px_rgba(15,23,42,0.03)] p-5">
            <CardHeader className="p-0 pb-4 border-b border-[#EAEFF5] flex items-center justify-between">
              <CardTitle className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                3. Order Items
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                className="h-8 rounded-xl border-slate-200 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 gap-1 cursor-pointer"
                onClick={addItem}
              >
                <PlusIcon className="size-3.5" /> Add Item
              </Button>
            </CardHeader>
            <CardContent className="p-0 pt-4 space-y-3">
              {items.map((item, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                >
                  <div className="sm:col-span-5">
                    <Label className="text-[11px] font-semibold text-slate-600">Product Name</Label>
                    <Input
                      className="mt-1 h-9 rounded-lg text-xs bg-white"
                      placeholder="e.g. Organic Aloe Vera Gel 200ml"
                      value={item.name}
                      onChange={(e) => updateItem(i, "name", e.target.value)}
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <Label className="text-[11px] font-semibold text-slate-600">SKU Code</Label>
                    <Input
                      className="mt-1 h-9 rounded-lg text-xs bg-white font-mono"
                      placeholder="AAR-GEL-200"
                      value={item.sku}
                      onChange={(e) => updateItem(i, "sku", e.target.value)}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="text-[11px] font-semibold text-slate-600">Qty</Label>
                    <Input
                      type="number"
                      className="mt-1 h-9 rounded-lg text-xs bg-white text-center"
                      value={item.quantity}
                      onChange={(e) => updateItem(i, "quantity", parseInt(e.target.value) || 1)}
                    />
                  </div>
                  <div className="sm:col-span-2 flex items-center gap-1.5">
                    <div className="flex-1">
                      <Label className="text-[11px] font-semibold text-slate-600">Price (₹)</Label>
                      <Input
                        type="number"
                        className="mt-1 h-9 rounded-lg text-xs bg-white text-right"
                        value={item.price}
                        onChange={(e) => updateItem(i, "price", parseFloat(e.target.value) || 0)}
                      />
                    </div>
                    {items.length > 1 && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-9 rounded-lg text-red-500 hover:bg-red-50 hover:text-red-600 shrink-0 mt-5"
                        onClick={() => removeItem(i)}
                      >
                        <TrashIcon className="size-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
              {errors.items && <p className="text-xs text-red-600">{errors.items}</p>}
            </CardContent>
          </Card>

          {/* Package Weight & Dimensions */}
          <Card className="bg-white border-[#EAEFF5] rounded-2xl shadow-[0_2px_10px_-3px_rgba(15,23,42,0.03)] p-5">
            <CardHeader className="p-0 pb-4 border-b border-[#EAEFF5]">
              <CardTitle className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                4. Package Specifications
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 pt-4 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <Label className="text-xs font-semibold text-slate-700">Dead Wt (kg)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    className="mt-1.5 h-10 rounded-xl text-xs font-medium"
                    value={pkg.weight}
                    onChange={(e) => setPkg((p) => ({ ...p, weight: parseFloat(e.target.value) || 0.5 }))}
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold text-slate-700">Length (cm)</Label>
                  <Input
                    type="number"
                    className="mt-1.5 h-10 rounded-xl text-xs"
                    value={pkg.length}
                    onChange={(e) => setPkg((p) => ({ ...p, length: parseInt(e.target.value) || 10 }))}
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold text-slate-700">Breadth (cm)</Label>
                  <Input
                    type="number"
                    className="mt-1.5 h-10 rounded-xl text-xs"
                    value={pkg.breadth}
                    onChange={(e) => setPkg((p) => ({ ...p, breadth: parseInt(e.target.value) || 10 }))}
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold text-slate-700">Height (cm)</Label>
                  <Input
                    type="number"
                    className="mt-1.5 h-10 rounded-xl text-xs"
                    value={pkg.height}
                    onChange={(e) => setPkg((p) => ({ ...p, height: parseInt(e.target.value) || 10 }))}
                  />
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-500">
                Volumetric Weight:{" "}
                <span className="font-bold text-slate-800">
                  {((pkg.length * pkg.breadth * pkg.height) / 5000).toFixed(2)} kg
                </span>{" "}
                · Chargeable Weight:{" "}
                <span className="font-bold text-blue-700">
                  {Math.max(pkg.weight, (pkg.length * pkg.breadth * pkg.height) / 5000).toFixed(2)} kg
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Summary Sticky Column */}
        <div className="space-y-6 sticky top-20">
          <Card className="bg-white border-[#EAEFF5] rounded-2xl shadow-[0_2px_10px_-3px_rgba(15,23,42,0.03)] p-5">
            <CardHeader className="p-0 pb-4 border-b border-[#EAEFF5]">
              <CardTitle className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Payment & Fulfillment
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 pt-4 space-y-4">
              <div>
                <Label className="text-xs font-semibold text-slate-700 block mb-2">Payment Method</Label>
                <RadioGroup
                  value={paymentMode}
                  onValueChange={(v) => setPaymentMode(v as any)}
                  className="space-y-2"
                >
                  <div
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                      paymentMode === "prepaid"
                        ? "border-slate-800 bg-slate-100/70"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                    onClick={() => setPaymentMode("prepaid")}
                  >
                    <div className="flex items-center gap-2">
                      <RadioGroupItem value="prepaid" id="pm-prepaid" />
                      <Label htmlFor="pm-prepaid" className="text-xs font-semibold text-slate-900 cursor-pointer">
                        Prepaid (Online)
                      </Label>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-full">
                      Zero COD Fee
                    </span>
                  </div>

                  <div
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                      paymentMode === "cod"
                        ? "border-slate-800 bg-slate-100/70"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                    onClick={() => setPaymentMode("cod")}
                  >
                    <div className="flex items-center gap-2">
                      <RadioGroupItem value="cod" id="pm-cod" />
                      <Label htmlFor="pm-cod" className="text-xs font-semibold text-slate-900 cursor-pointer">
                        Cash on Delivery (COD)
                      </Label>
                    </div>
                  </div>
                </RadioGroup>
              </div>

              {paymentMode === "cod" && (
                <div>
                  <Label className="text-xs font-semibold text-slate-700">COD Collection Amount (₹)</Label>
                  <Input
                    type="number"
                    className="mt-1 h-10 rounded-xl text-xs font-bold tabular-nums"
                    value={codAmount || totalAmount}
                    onChange={(e) => setCodAmount(parseFloat(e.target.value) || 0)}
                  />
                </div>
              )}

              <div>
                <Label className="text-xs font-semibold text-slate-700">Pickup Warehouse</Label>
                <Select value={pickupId} onValueChange={(v) => setPickupId(v ?? "wh-1")}>
                  <SelectTrigger className="mt-1.5 h-10 rounded-xl text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-[#EAEFF5]">
                    <SelectItem value="wh-1">Main Warehouse - Pune (410506)</SelectItem>
                    <SelectItem value="wh-2">City Store - Pune (411026)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="pt-3 border-t border-[#EAEFF5] space-y-2 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal items:</span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    {formatCurrency(totalAmount)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Estimated Shipping:</span>
                  <span className="font-medium text-slate-700">From ₹89.00</span>
                </div>
                <div className="flex justify-between text-slate-900 font-bold text-sm pt-2 border-t border-slate-100">
                  <span>Total Order Value:</span>
                  <span className="text-slate-900 tabular-nums">{formatCurrency(totalAmount)}</span>
                </div>
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <Button
                  className="w-full h-10 rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-semibold text-xs shadow-xs cursor-pointer"
                  onClick={handleSubmit}
                  disabled={submitting}
                >
                  {submitting ? "Creating..." : "Save & Create Order"}
                </Button>
                <Button
                  variant="outline"
                  className="w-full h-10 rounded-xl border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                  onClick={() => router.push("/orders")}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
