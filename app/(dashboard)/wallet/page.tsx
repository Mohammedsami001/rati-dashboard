"use client"

import { useWallet } from "@/contexts/wallet-context"
import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import type { WalletLedgerEntry } from "@/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { WalletIcon, CreditCardIcon, SmartphoneIcon, PlusIcon, ArrowUpRightIcon, ArrowDownLeftIcon } from "lucide-react"
import { toast } from "sonner"
import { StatusBadge } from "@/components/ui/status-badge"
import { PageHeader } from "@/components/ui/page-header"

export default function WalletPage() {
  const { balance, add } = useWallet()
  const [loading, setLoading] = useState(true)
  const [ledger, setLedger] = useState<WalletLedgerEntry[]>([])
  const [rechargeOpen, setRechargeOpen] = useState(false)
  const [amount, setAmount] = useState("")
  const [method, setMethod] = useState<"upi" | "card">("upi")
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    api.getWalletLedger().then((led) => {
      setLedger(led)
      setLoading(false)
    })
  }, [])

  const handleRecharge = async () => {
    const amt = parseFloat(amount) || 0
    if (amt <= 0) {
      toast.error("Please enter a valid amount")
      return
    }
    setProcessing(true)
    const result = await api.rechargeWallet(amt, method === "upi" ? "UPI" : "Card")
    add(amt)
    setLedger((prev) => [result.entry, ...prev])
    setProcessing(false)
    setRechargeOpen(false)
    setAmount("")
    toast.success(`Successfully recharged ₹${amt.toLocaleString("en-IN")}`)
  }

  const presets = [5000, 10000, 25000]

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-9 w-48 rounded-xl" />
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Merchant Wallet & Billing"
        description="Maintain shipping credits, configure auto-deductions and audit real-time transaction history."
        actions={
          <Button
            size="sm"
            className="h-9 rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-semibold text-xs shadow-xs gap-1.5 cursor-pointer"
            onClick={() => setRechargeOpen(true)}
          >
            <PlusIcon className="size-3.5" />
            Recharge Wallet
          </Button>
        }
      />

      {/* Hero Balance Card */}
      <Card className="bg-gradient-to-tr from-slate-950 via-slate-900 to-slate-800 text-white border-none rounded-3xl p-6 sm:p-8 shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 size-64 rounded-full bg-slate-700/20 blur-3xl pointer-events-none" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
              Available Shipping Credit Balance
            </span>
            <div className="text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums">
              ₹{balance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-slate-400">
              Covers approximately ~180 standard Surface shipments. Automatic deductions occur when AWBs are generated.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              className="h-10 px-5 rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-semibold text-xs shadow-xs gap-2 cursor-pointer"
              onClick={() => setRechargeOpen(true)}
            >
              <WalletIcon className="size-4" />
              Recharge Now
            </Button>
          </div>
        </div>
      </Card>

      {/* Ledger Table */}
      <Card className="bg-white border-[#EAEFF5] rounded-2xl shadow-[0_2px_12px_-4px_rgba(15,23,42,0.03)] overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#EAEFF5] flex items-center justify-between">
          <CardTitle className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Transaction Ledger ({ledger.length})
          </CardTitle>
          <span className="text-xs text-slate-500">Auto-updated in real-time</span>
        </div>

        {/* Mobile View */}
        <div className="md:hidden divide-y divide-[#EAEFF5]">
          {ledger.map((entry) => (
            <div key={entry.id} className="p-4 space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-semibold text-xs text-slate-900">{entry.description}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{entry.createdAt} · Ref: {entry.reference || "-"}</div>
                </div>
                <StatusBadge status={entry.type} />
              </div>
              <div className="text-right">
                <span
                  className={`text-sm font-bold tabular-nums ${
                    entry.type === "credit" ? "text-emerald-600" : "text-rose-600"
                  }`}
                >
                  {entry.type === "credit" ? "+" : "-"}₹{entry.amount.toFixed(2)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop View */}
        <div className="hidden md:block overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/60 border-b border-[#EAEFF5] hover:bg-slate-50/60">
                <TableHead className="text-xs font-semibold text-slate-500 h-10 px-5">Date</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500 h-10">Type</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500 h-10">Description</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500 h-10">Reference AWB</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500 h-10 text-right pr-5">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-[#EAEFF5]">
              {ledger.map((entry) => (
                <TableRow key={entry.id} className="hover:bg-slate-50/80 transition-colors">
                  <TableCell className="text-xs text-slate-600 font-medium px-5 py-3.5">
                    {entry.createdAt}
                  </TableCell>
                  <TableCell className="py-3.5">
                    <StatusBadge status={entry.type} />
                  </TableCell>
                  <TableCell className="text-xs text-slate-800 font-medium py-3.5">
                    {entry.description}
                  </TableCell>
                  <TableCell className="text-xs text-slate-500 font-mono py-3.5">
                    {entry.reference || "—"}
                  </TableCell>
                  <TableCell
                    className={`text-right py-3.5 pr-5 font-bold tabular-nums text-xs ${
                      entry.type === "credit" ? "text-emerald-600" : "text-rose-600"
                    }`}
                  >
                    {entry.type === "credit" ? "+" : "-"}₹{entry.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Recharge Modal Dialog */}
      <Dialog open={rechargeOpen} onOpenChange={setRechargeOpen}>
        <DialogContent className="w-[95vw] sm:max-w-md max-h-[90vh] overflow-y-auto rounded-2xl p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-900">Recharge Wallet</DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Add prepaid credit to dispatch shipments without interruption.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            <div>
              <Label className="text-xs font-semibold text-slate-700">Quick Recharge Presets</Label>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {presets.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setAmount(String(p))}
                    className={`h-9 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                      amount === String(p)
                        ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                        : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
                    }`}
                  >
                    ₹{p.toLocaleString("en-IN")}
                  </button>
                ))}
              </div>
              <Input
                className="mt-2.5 h-10 rounded-xl text-xs font-bold tabular-nums"
                placeholder="Or enter custom amount (e.g. 15000)"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>

            <div>
              <Label className="text-xs font-semibold text-slate-700">Payment Gateway</Label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setMethod("upi")}
                  className={`flex items-center justify-center gap-2 h-10 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    method === "upi"
                      ? "bg-slate-100 text-slate-900 border-slate-800"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <SmartphoneIcon className="size-4" /> UPI / QR
                </button>
                <button
                  type="button"
                  onClick={() => setMethod("card")}
                  className={`flex items-center justify-center gap-2 h-10 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    method === "card"
                      ? "bg-slate-100 text-slate-900 border-slate-800"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <CreditCardIcon className="size-4" /> Debit / Card
                </button>
              </div>
            </div>
          </div>

          <DialogFooter className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
            <Button
              variant="outline"
              className="rounded-xl text-xs font-semibold cursor-pointer"
              onClick={() => setRechargeOpen(false)}
            >
              Cancel
            </Button>
            <Button
              className="rounded-xl bg-blue-900 hover:bg-blue-950 text-white text-xs font-semibold cursor-pointer"
              onClick={handleRecharge}
              disabled={processing || !amount}
            >
              {processing ? "Processing Recharge..." : `Add ₹${amount || "0"} to Wallet`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
