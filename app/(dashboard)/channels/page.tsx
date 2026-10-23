"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { StoreIcon, CheckIcon, PlusIcon } from "lucide-react"

const channels = [
  { id: "shopify", name: "Shopify", state: "connected" as const },
  { id: "manual", name: "Manual", state: "connected" as const },
  { id: "woocommerce", name: "WooCommerce", state: "disconnected" as const },
  { id: "magento", name: "Magento", state: "disconnected" as const },
  { id: "custom", name: "Custom API", state: "disconnected" as const },
]

export default function ChannelsPage() {
  const [channelStates, setChannelStates] = useState<Record<string, string>>({
    shopify: "connected",
    manual: "connected",
    woocommerce: "disconnected",
    magento: "disconnected",
    custom: "disconnected",
  })
  const [connectOpen, setConnectOpen] = useState(false)
  const [selectedChannel, setSelectedChannel] = useState<string | null>(null)
  const [step, setStep] = useState(1)

  const openConnect = (channelId: string) => {
    setSelectedChannel(channelId)
    setStep(1)
    setConnectOpen(true)
  }

  const handleConnect = async () => {
    if (step < 3) {
      setStep(s => s + 1)
    } else {
      setChannelStates(prev => ({ ...prev, [selectedChannel!]: "connected" }))
      setConnectOpen(false)
      toast.success("Channel connected successfully")
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Channels</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {channels.map(ch => (
          <Card
            key={ch.id}
            className={`p-6 ${channelStates[ch.id] === "connected" ? "flex justify-center" : ""}`}
            style={{ padding: "1.5rem" }}
          >
            <CardContent className="p-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-muted font-bold text-sm">
                    {ch.name.charAt(0)}
                  </div>
                  <span className="font-medium">{ch.name}</span>
                </div>
                <Badge variant="outline" className={`text-xs ${channelStates[ch.id] === "connected" ? "text-success border-success" : "text-muted-foreground"}`}>
                  {channelStates[ch.id] === "connected" ? "Connected" : "Not connected"}
                </Badge>
              </div>
              {channelStates[ch.id] !== "connected" && (
                <Button size="sm" variant="outline" className="w-full mt-4" onClick={() => openConnect(ch.id)}>
                  <PlusIcon className="size-4" />
                  Connect
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="p-6" style={{ padding: "1.5rem" }}>
        <CardContent className="p-0">
          <p className="text-sm text-muted-foreground">
            More platforms coming soon: Amazon, Flipkart, Meesho, and additional marketplaces.
          </p>
        </CardContent>
      </Card>

      <Dialog open={connectOpen} onOpenChange={setConnectOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Connect {channels.find(c => c.id === selectedChannel)?.name}</DialogTitle>
            <DialogDescription>Step {step} of 3</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {step === 1 && (
              <div>
                <Label>Store URL</Label>
                <Input placeholder="https://your-store.myshopify.com" />
              </div>
            )}
            {step === 2 && (
              <div>
                <Label>API Key</Label>
                <Input placeholder="Enter your API key" />
              </div>
            )}
            {step === 3 && (
              <div className="text-center py-4">
                <CheckIcon className="size-12 text-success mx-auto mb-2" />
                <p className="text-sm">Ready to connect!</p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConnectOpen(false)}>Cancel</Button>
            <Button onClick={handleConnect}>
              {step < 3 ? "Next" : "Connect"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
