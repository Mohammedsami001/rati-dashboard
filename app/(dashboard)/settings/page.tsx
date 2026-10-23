"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { CopyIcon, CheckIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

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
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <Tabs defaultValue="pickup">
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="pickup">Pickup addresses</TabsTrigger>
          <TabsTrigger value="team">Team and roles</TabsTrigger>
          <TabsTrigger value="api">API and webhooks</TabsTrigger>
          <TabsTrigger value="checkout">Checkout widget</TabsTrigger>
        </TabsList>

        <TabsContent value="pickup" className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Saved Warehouses</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {[
                { id: "wh-1", label: "Main Warehouse", house: "S.No. 14, MIDC, Chakan", city: "Pune", state: "Maharashtra", pincode: "410506", isDefault: true },
                { id: "wh-2", label: "City Store", house: "Shop 12, Phoenix Marketcity", city: "Pune", state: "Maharashtra", pincode: "411026", isDefault: false },
              ].map(wh => (
                <div key={wh.id} className="flex items-center justify-between rounded-lg border border-border p-4">
                  <div>
                    <div className="font-medium">{wh.label} {wh.isDefault && <Badge variant="outline" className="text-xs ml-2">Default</Badge>}</div>
                    <div className="text-sm text-muted-foreground">{wh.house}, {wh.city}, {wh.state} - {wh.pincode}</div>
                  </div>
                  <Button size="sm" variant="outline">Edit</Button>
                </div>
              ))}
              <Button variant="outline" size="sm">
                <PlusIcon className="size-4" /> Add address
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="team" className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Team Members</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {[
                { name: "Arjun Sharma", email: "arjun@aaravnaturals.com", role: "Owner" },
                { name: "Rahul Deshmukh", email: "rahul@aaravnaturals.com", role: "Operations" },
                { name: "Sneha Patil", email: "sneha@aaravnaturals.com", role: "Finance" },
              ].map((m, i) => (
                <div key={i} className="flex items-center justify-between rounded-lg border border-border p-4">
                  <div>
                    <div className="font-medium">{m.name}</div>
                    <div className="text-sm text-muted-foreground">{m.email}</div>
                  </div>
                  <Badge variant="outline" className="text-xs">{m.role}</Badge>
                </div>
              ))}
              <Button variant="outline" size="sm">
                <PlusIcon className="size-4" /> Invite member
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="api" className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">API Key</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <Input value={apiKey} readOnly className="font-mono text-sm" />
                <Button size="icon" variant="outline" onClick={() => copyToClipboard(apiKey)}>
                  {copied ? <CheckIcon className="size-4" /> : <CopyIcon className="size-4" />}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">Shown once. Keep it secure.</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Webhooks</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Webhook URL</Label>
                <Input value={webhookUrl} readOnly />
              </div>
              <div className="space-y-2">
                {["Order created", "Shipped", "Delivered", "NDR", "RTO"].map(event => (
                  <div key={event} className="flex items-center justify-between">
                    <Label>{event}</Label>
                    <Switch defaultChecked />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="checkout" className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Embed Snippet</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Textarea value={embedSnippet} readOnly className="font-mono text-sm" rows={3} />
              <Button size="sm" variant="outline" onClick={() => copyToClipboard(embedSnippet)}>
                <CopyIcon className="size-4" /> Copy snippet
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Appearance</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Brand name</Label>
                <Input defaultValue="Aarav Naturals" />
              </div>
              <div>
                <Label>Accent colour</Label>
                <Input defaultValue="#2563EB" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
