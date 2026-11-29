"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { CopyIcon, CheckIcon, PlusIcon, WarehouseIcon, UsersIcon, KeyIcon, CodeIcon } from "lucide-react"
import { toast } from "sonner"
import { PageHeader } from "@/components/ui/page-header"

export default function SettingsPage() {
  const [copied, setCopied] = useState(false)
  const apiKey = "rati_live_sk_••••••••••••••••abcd1234"
  const webhookUrl = "https://api.rati.in/webhooks/aarav-naturals"
  const embedSnippet = `<script src="https://checkout.rati.in/widget.js" data-brand="aarav-naturals"></script>`

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    toast.success("Copied to clipboard")
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHeader
        title="Account & Logistics Settings"
        description="Configure fulfillment pickup locations, team access roles, developer webhooks and customer checkout embed."
      />

      <Tabs defaultValue="pickup" className="space-y-4">
        {/* Segmented settings tab bar */}
        <div className="border-b border-[#EAEFF5] pb-3 overflow-x-auto">
          <TabsList className="bg-slate-100/80 p-1 rounded-xl h-10 min-w-max">
            <TabsTrigger
              value="pickup"
              className="rounded-lg text-xs font-semibold data-[state=active]:bg-white data-[state=active]:text-slate-900 px-4"
            >
              Pickup Warehouses
            </TabsTrigger>
            <TabsTrigger
              value="team"
              className="rounded-lg text-xs font-semibold data-[state=active]:bg-white data-[state=active]:text-slate-900 px-4"
            >
              Team & Permissions
            </TabsTrigger>
            <TabsTrigger
              value="api"
              className="rounded-lg text-xs font-semibold data-[state=active]:bg-white data-[state=active]:text-slate-900 px-4"
            >
              API & Webhooks
            </TabsTrigger>
            <TabsTrigger
              value="checkout"
              className="rounded-lg text-xs font-semibold data-[state=active]:bg-white data-[state=active]:text-slate-900 px-4"
            >
              Checkout Widget
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Pickup Warehouses */}
        <TabsContent value="pickup" className="space-y-4">
          <Card className="bg-white border-[#EAEFF5] rounded-2xl p-5 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.03)] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#EAEFF5]">
              <CardTitle className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Saved Warehouse Locations
              </CardTitle>
              <Button size="sm" className="h-8 rounded-xl bg-blue-900 hover:bg-blue-950 text-white text-xs gap-1 cursor-pointer">
                <PlusIcon className="size-3.5" /> Add Warehouse
              </Button>
            </div>
            <div className="space-y-3">
              {[
                { id: "wh-1", label: "Main Warehouse", house: "S.No. 14, MIDC, Chakan", city: "Pune", state: "Maharashtra", pincode: "410506", isDefault: true },
                { id: "wh-2", label: "City Store", house: "Shop 12, Phoenix Marketcity", city: "Pune", state: "Maharashtra", pincode: "411026", isDefault: false },
              ].map((wh) => (
                <div key={wh.id} className="flex items-center justify-between p-4 rounded-xl border border-slate-200/80 bg-slate-50/50">
                  <div>
                    <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      {wh.label}
                      {wh.isDefault && (
                        <span className="text-[10px] font-bold text-slate-800 bg-slate-200 px-2 py-0.5 rounded-full">
                          Default Pickup
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      {wh.house}, {wh.city}, {wh.state} - {wh.pincode}
                    </div>
                  </div>
                  <Button size="sm" variant="outline" className="h-8 rounded-xl text-xs border-slate-200">
                    Edit
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        {/* Team Members */}
        <TabsContent value="team" className="space-y-4">
          <Card className="bg-white border-[#EAEFF5] rounded-2xl p-5 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.03)] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#EAEFF5]">
              <CardTitle className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Active Organization Members
              </CardTitle>
              <Button size="sm" className="h-8 rounded-xl bg-blue-900 hover:bg-blue-950 text-white text-xs gap-1 cursor-pointer">
                <PlusIcon className="size-3.5" /> Invite Member
              </Button>
            </div>
            <div className="space-y-3">
              {[
                { name: "Arjun Sharma", email: "arjun@aaravnaturals.com", role: "Owner" },
                { name: "Rahul Deshmukh", email: "rahul@aaravnaturals.com", role: "Operations" },
                { name: "Sneha Patil", email: "sneha@aaravnaturals.com", role: "Finance" },
              ].map((m, i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-xl border border-slate-200/80 bg-slate-50/50">
                  <div>
                    <div className="font-bold text-sm text-slate-900">{m.name}</div>
                    <div className="text-xs text-slate-500">{m.email}</div>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700">
                    {m.role}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        {/* API & Webhooks */}
        <TabsContent value="api" className="space-y-4">
          <Card className="bg-white border-[#EAEFF5] rounded-2xl p-5 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.03)] space-y-4">
            <CardHeader className="p-0 pb-3 border-b border-[#EAEFF5]">
              <CardTitle className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Production API Key
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-2">
              <div className="flex items-center gap-2">
                <Input value={apiKey} readOnly className="h-10 rounded-xl font-mono text-xs bg-slate-50" />
                <Button size="icon" variant="outline" className="size-10 rounded-xl border-slate-200" onClick={() => copyToClipboard(apiKey)}>
                  {copied ? <CheckIcon className="size-4 text-emerald-600" /> : <CopyIcon className="size-4" />}
                </Button>
              </div>
              <p className="text-[11px] text-slate-400">Keep your secret live API key private. Do not commit it to client code repositories.</p>
            </CardContent>
          </Card>

          <Card className="bg-white border-[#EAEFF5] rounded-2xl p-5 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.03)] space-y-4">
            <CardHeader className="p-0 pb-3 border-b border-[#EAEFF5]">
              <CardTitle className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Webhook Event Subscriptions
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-4">
              <div>
                <Label className="text-xs font-semibold text-slate-700">Webhook Receiver URL</Label>
                <Input value={webhookUrl} readOnly className="mt-1 h-10 rounded-xl text-xs bg-slate-50" />
              </div>
              <div className="space-y-3 pt-2">
                {["Order created", "Shipped & In Transit", "Delivered to buyer", "NDR Flagged", "RTO Returned"].map((event) => (
                  <div key={event} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50/50">
                    <Label className="text-xs font-semibold text-slate-800">{event}</Label>
                    <Switch defaultChecked />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Checkout Widget */}
        <TabsContent value="checkout" className="space-y-4">
          <Card className="bg-white border-[#EAEFF5] rounded-2xl p-5 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.03)] space-y-4">
            <CardHeader className="p-0 pb-3 border-b border-[#EAEFF5]">
              <CardTitle className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Storefront Embed Snippet
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-3">
              <Textarea value={embedSnippet} readOnly className="font-mono text-xs rounded-xl bg-slate-50" rows={3} />
              <Button size="sm" variant="outline" className="h-8 rounded-xl text-xs gap-1 border-slate-200" onClick={() => copyToClipboard(embedSnippet)}>
                <CopyIcon className="size-3.5" /> Copy Snippet
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-white border-[#EAEFF5] rounded-2xl p-5 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.03)] space-y-4">
            <CardHeader className="p-0 pb-3 border-b border-[#EAEFF5]">
              <CardTitle className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Appearance Customization
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-semibold text-slate-700">Brand Display Name</Label>
                  <Input defaultValue="Aarav Naturals" className="mt-1 h-10 rounded-xl text-xs" />
                </div>
                <div>
                  <Label className="text-xs font-semibold text-slate-700">Primary Accent Colour</Label>
                  <Input defaultValue="#1E40AF" className="mt-1 h-10 rounded-xl text-xs font-mono" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
