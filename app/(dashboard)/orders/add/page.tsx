"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { api } from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { PlusIcon, TrashIcon } from "lucide-react"

const PINCODE_MAP: Record<string, { city: string; state: string }> = {
  "411001": { city: "Pune", state: "Maharashtra" },
  "400001": { city: "Mumbai", state: "Maharashtra" },
  "110001": { city: "Delhi", state: "Delhi" },
  "560001": { city: "Bangalore", state: "Karnataka" },
  "600001": { city: "Chennai", state: "Tamil Nadu" },
  "700001": { city: "Kolkata", state: "West Bengal" },
}

export default function AddOrderPage() {
  const router = useRouter()
  const [buyer, setBuyer] = useState({ name: "", phone: "", email: "" })
  const [address, setAddress] = useState({ house: "", landmark: "", pincode: "", city: "", state: "", type: "residential" as "residential" | "commercial" })
  const [items, setItems] = useState([{ name: "", sku: "", quantity: 1, price: 0 }])
  const [paymentMode, setPaymentMode] = useState<"prepaid" | "cod">("prepaid")
  const [codAmount, setCodAmount] = useState(0)
  const [pkg, setPkg] = useState({ weight: 0.5, length: 10, breadth: 10, height: 10 })
  const [pickupId, setPickupId] = useState("wh-1")
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handlePincodeChange = (pincode: string) => {
    setAddress(prev => ({ ...prev, pincode }))
    const info = PINCODE_MAP[pincode]
    if (info) {
      setAddress(prev => ({ ...prev, city: info.city, state: info.state }))
    }
  }

  const addItem = () => setItems(prev => [...prev, { name: "", sku: "", quantity: 1, price: 0 }])
  const removeItem = (i: number) => setItems(prev => prev.filter((_, idx) => idx !== i))
  const updateItem = (i: number, field: string, value: any) => {
    setItems(prev => prev.map((item, idx) => idx === i ? { ...item, [field]: value } : item))
  }

  const handleSubmit = async () => {
    const newErrors: Record<string, string> = {}
    if (!buyer.name) newErrors.buyerName = "Name is required"
    if (!buyer.phone) newErrors.buyerPhone = "Phone is required"
    if (!address.house) newErrors.addressHouse = "Address is required"
    if (!address.pincode) newErrors.addressPincode = "Pincode is required"
    if (items.some(i => !i.name)) newErrors.items = "All items need a name"

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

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

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-semibold">Add Order</h1>

      <Card>
        <CardHeader><CardTitle className="text-base">Buyer</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Name</Label>
            <Input value={buyer.name} onChange={e => setBuyer(p => ({ ...p, name: e.target.value }))} />
            {errors.buyerName && <p className="text-xs text-danger mt-1">{errors.buyerName}</p>}
          </div>
          <div>
            <Label>Phone</Label>
            <Input value={buyer.phone} onChange={e => setBuyer(p => ({ ...p, phone: e.target.value }))} />
            {errors.buyerPhone && <p className="text-xs text-danger mt-1">{errors.buyerPhone}</p>}
          </div>
          <div>
            <Label>Email (optional)</Label>
            <Input value={buyer.email} onChange={e => setBuyer(p => ({ ...p, email: e.target.value }))} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Delivery Address</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>House and street</Label>
            <Input value={address.house} onChange={e => setAddress(p => ({ ...p, house: e.target.value }))} />
            {errors.addressHouse && <p className="text-xs text-danger mt-1">{errors.addressHouse}</p>}
          </div>
          <div>
            <Label>Landmark</Label>
            <Input value={address.landmark} onChange={e => setAddress(p => ({ ...p, landmark: e.target.value }))} />
          </div>
          <div>
            <Label>Pincode</Label>
            <Input value={address.pincode} onChange={e => handlePincodeChange(e.target.value)} maxLength={6} />
            {errors.addressPincode && <p className="text-xs text-danger mt-1">{errors.addressPincode}</p>}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>City</Label>
              <Input value={address.city} readOnly />
            </div>
            <div>
              <Label>State</Label>
              <Input value={address.state} readOnly />
            </div>
          </div>
          <div>
            <Label>Address type</Label>
            <RadioGroup value={address.type} onValueChange={v => setAddress(p => ({ ...p, type: v as "residential" | "commercial" }))}>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="residential" id="res" />
                <Label htmlFor="res">Residential</Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="commercial" id="com" />
                <Label htmlFor="com">Commercial</Label>
              </div>
            </RadioGroup>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Items</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {items.map((item, i) => (
            <div key={i} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
              <div>
                <Label>Name</Label>
                <Input value={item.name} onChange={e => updateItem(i, "name", e.target.value)} />
              </div>
              <div>
                <Label>SKU</Label>
                <Input value={item.sku} onChange={e => updateItem(i, "sku", e.target.value)} />
              </div>
              <div>
                <Label>Qty</Label>
                <Input type="number" value={item.quantity} onChange={e => updateItem(i, "quantity", parseInt(e.target.value) || 1)} />
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <Label>Price</Label>
                  <Input type="number" value={item.price} onChange={e => updateItem(i, "price", parseFloat(e.target.value) || 0)} />
                </div>
                {items.length > 1 && (
                  <Button variant="ghost" size="icon" onClick={() => removeItem(i)}>
                    <TrashIcon className="size-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}
          {errors.items && <p className="text-xs text-danger">{errors.items}</p>}
          <Button variant="outline" size="sm" onClick={addItem}>
            <PlusIcon className="size-4" />
            Add item
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Payment</CardTitle></CardHeader>
        <CardContent className="space-y-4">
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
          {paymentMode === "cod" && (
            <div>
              <Label>COD Amount</Label>
              <Input type="number" value={codAmount} onChange={e => setCodAmount(parseFloat(e.target.value) || 0)} />
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Package</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <Label>Weight (kg)</Label>
              <Input type="number" step="0.1" value={pkg.weight} onChange={e => setPkg(p => ({ ...p, weight: parseFloat(e.target.value) || 0.5 }))} />
            </div>
            <div>
              <Label>Length (cm)</Label>
              <Input type="number" value={pkg.length} onChange={e => setPkg(p => ({ ...p, length: parseInt(e.target.value) || 10 }))} />
            </div>
            <div>
              <Label>Breadth (cm)</Label>
              <Input type="number" value={pkg.breadth} onChange={e => setPkg(p => ({ ...p, breadth: parseInt(e.target.value) || 10 }))} />
            </div>
            <div>
              <Label>Height (cm)</Label>
              <Input type="number" value={pkg.height} onChange={e => setPkg(p => ({ ...p, height: parseInt(e.target.value) || 10 }))} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Pickup Address</CardTitle></CardHeader>
        <CardContent>
          <Select value={pickupId} onValueChange={v => setPickupId(v ?? "wh-1")}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="wh-1">Main Warehouse - Pune</SelectItem>
              <SelectItem value="wh-2">City Store - Pune</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={() => router.push("/orders")}>Cancel</Button>
        <Button onClick={handleSubmit}>Create Order</Button>
      </div>
    </div>
  )
}
