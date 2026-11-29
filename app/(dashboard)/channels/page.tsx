"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { StoreIcon, CheckIcon, PlusIcon, SparklesIcon, ExternalLinkIcon } from "lucide-react"
import { StatusBadge } from "@/components/ui/status-badge"
import { PageHeader } from "@/components/ui/page-header"

const channels = [
  { id: "shopify", name: "Shopify Store", description: "Direct 2-way sync for orders, products and tracking status." },
  { id: "custom", name: "Custom REST API", description: "Connect via webhook endpoints and live order push." },
]

export default function ChannelsPage() {
  const [channelStates, setChannelStates] = useState<Record<string, string>>({
    shopify: "connected",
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
      setStep((s) => s + 1)
    } else {
      setChannelStates((prev) => ({ ...prev, [selectedChannel!]: "connected" }))
      setConnectOpen(false)
      toast.success("Channel connected successfully")
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales Channels & Storefronts"
        description="Integrate e-commerce storefronts to automatically ingest orders and sync real-time courier tracking."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {channels.map((ch) => {
          const isConnected = channelStates[ch.id] === "connected"
          return (
            <Card
              key={ch.id}
              className="bg-white border-[#EAEFF5] rounded-2xl p-5 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.03)] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center font-bold text-sm">
                      {ch.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{ch.name}</h4>
                      <StatusBadge status={isConnected ? "connected" : "disconnected"} />
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-500 mt-3 leading-relaxed">
                  {ch.description}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100">
                {isConnected ? (
                  <div className="flex items-center justify-between text-xs text-emerald-700 font-semibold">
                    <span className="flex items-center gap-1.5">
                      <CheckIcon className="size-4" /> Live Sync Active
                    </span>
                    <Button size="sm" variant="ghost" className="h-7 text-xs text-slate-500">
                      Configure
                    </Button>
                  </div>
                ) : (
                  <Button
                    size="sm"
                    className="w-full h-8 rounded-xl bg-blue-900 hover:bg-blue-950 text-white text-xs font-semibold cursor-pointer"
                    onClick={() => openConnect(ch.id)}
                  >
                    <PlusIcon className="size-3.5" /> Connect Channel
                  </Button>
                )}
              </div>
            </Card>
          )
        })}
      </div>

      <Card className="bg-white border-[#EAEFF5] rounded-2xl p-6 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="size-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <SparklesIcon className="size-4" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-slate-900">Upcoming Channel Integrations</h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Amazon India, Flipkart Seller, Meesho, and Magento 2 connectors are currently in beta testing.
            </p>
          </div>
        </div>
      </Card>

      {/* Connection Modal Wizard */}
      <Dialog open={connectOpen} onOpenChange={setConnectOpen}>
        <DialogContent className="w-[95vw] sm:max-w-md max-h-[90vh] overflow-y-auto rounded-2xl p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-900">
              Connect {channels.find((c) => c.id === selectedChannel)?.name}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Step {step} of 3: Configure authentication and permissions
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            {step === 1 && (
              <div>
                <Label className="text-xs font-semibold text-slate-700">Storefront URL</Label>
                <Input
                  className="mt-1.5 h-10 rounded-xl text-xs"
                  placeholder="https://your-brand.myshopify.com"
                />
              </div>
            )}
            {step === 2 && (
              <div>
                <Label className="text-xs font-semibold text-slate-700">API Access Token / Key</Label>
                <Input
                  className="mt-1.5 h-10 rounded-xl text-xs font-mono"
                  placeholder="shpat_••••••••••••••••"
                />
              </div>
            )}
            {step === 3 && (
              <div className="text-center py-6 space-y-2">
                <div className="size-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckIcon className="size-6 stroke-[3]" />
                </div>
                <h4 className="font-bold text-slate-900 text-sm">Credentials Verified</h4>
                <p className="text-xs text-slate-500">
                  Ready to establish live order webhook connection.
                </p>
              </div>
            )}
          </div>

          <DialogFooter className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
            <Button
              variant="outline"
              className="rounded-xl text-xs font-semibold"
              onClick={() => setConnectOpen(false)}
            >
              Cancel
            </Button>
            <Button
              className="rounded-xl bg-blue-900 hover:bg-blue-950 text-white text-xs font-semibold cursor-pointer"
              onClick={handleConnect}
            >
              {step < 3 ? "Next Step" : "Complete & Activate"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
