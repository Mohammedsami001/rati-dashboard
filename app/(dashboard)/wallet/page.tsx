"use client"

import { useWallet } from "@/contexts/wallet-context"

import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import type { WalletLedgerEntry } from "@/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { WalletIcon, CreditCardIcon, SmartphoneIcon } from "lucide-react"

export default function WalletPage() {
  const { balance, setBalance, add } = useWallet()
  const [loading, setLoading] = useState(true)
  const [ledger, setLedger] = useState<WalletLedgerEntry[]>([])
  const [rechargeOpen, setRechargeOpen] = useState(false)
  const [amount, setAmount] = useState("")
  const [method, setMethod] = useState<"upi" | "card">("upi")
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    api.getWalletLedger().then(led => {
      setLedger(led)
      setLoading(false)
    })
  }, [])

  const handleRecharge = async () => {
    setProcessing(true)
    const amt = parseFloat(amount) || 0
    const result = await api.rechargeWallet(amt, method === "upi" ? "UPI" : "Card")
    add(amt)
    setLedger(prev => [result.entry, ...prev])
    setProcessing(false)
    setRechargeOpen(false)
    setAmount("")
  }

  const presets = [5000, 10000, 25000]

  if (loading) {
    return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-96" /></div>
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Wallet</h1>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-muted-foreground">Current Balance</div>
              <div className="text-3xl font-bold tabular-nums mt-1">₹{balance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</div>
            </div>
            <Button onClick={() => setRechargeOpen(true)}>
              <WalletIcon className="size-4" />
              Recharge
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="md:hidden space-y-3">
        {ledger.map(entry => (
          <Card key={entry.id} className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-medium text-sm">{entry.description}</div>
                <div className="text-xs text-muted-foreground">{entry.createdAt} · {entry.reference || "-"}</div>
              </div>
              <Badge variant="outline" className={`text-xs ${entry.type === "credit" ? "text-success border-success" : entry.type === "debit" ? "text-danger border-danger" : "text-info border-info"}`}>{entry.type}</Badge>
            </div>
            <div className={`mt-2 text-sm font-medium tabular-nums ${entry.type === "credit" ? "text-success" : "text-danger"}`}>{entry.type === "credit" ? "+" : "-"}₹{entry.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</div>
          </Card>
        ))}
      </div>
      <div className="hidden md:block">
      <Card>
        <CardHeader><CardTitle className="text-base">Ledger</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto"><Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Reference</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ledger.map(entry => (
                <TableRow key={entry.id}>
                  <TableCell>{entry.createdAt}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-xs ${entry.type === "credit" ? "text-success border-success" : entry.type === "debit" ? "text-danger border-danger" : "text-info border-info"}`}>
                      {entry.type}
                    </Badge>
                  </TableCell>
                  <TableCell>{entry.description}</TableCell>
                  <TableCell className="text-muted-foreground">{entry.reference || "-"}</TableCell>
                  <TableCell className={`text-right tabular-nums ${entry.type === "credit" ? "text-success" : "text-danger"}`}>
                    {entry.type === "credit" ? "+" : "-"}₹{entry.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table></div>
        </CardContent>
      </Card>
      </div>

      <Dialog open={rechargeOpen} onOpenChange={setRechargeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Recharge Wallet</DialogTitle>
            <DialogDescription>Add funds to your wallet</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-sm font-medium">Amount</Label>
              <div className="flex gap-2 mt-2">
                {presets.map(p => (
                  <Button key={p} variant={amount === String(p) ? "default" : "outline"} size="sm" onClick={() => setAmount(String(p))}>
                    ₹{p.toLocaleString("en-IN")}
                  </Button>
                ))}
              </div>
              <Input className="mt-2" placeholder="Custom amount" value={amount} onChange={e => setAmount(e.target.value)} />
            </div>
            <div>
              <Label className="text-sm font-medium">Payment Method</Label>
              <div className="flex gap-2 mt-2">
                <Button variant={method === "upi" ? "default" : "outline"} size="sm" onClick={() => setMethod("upi")}>
                  <SmartphoneIcon className="size-4" /> UPI
                </Button>
                <Button variant={method === "card" ? "default" : "outline"} size="sm" onClick={() => setMethod("card")}>
                  <CreditCardIcon className="size-4" /> Card
                </Button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRechargeOpen(false)}>Cancel</Button>
            <Button onClick={handleRecharge} disabled={processing || !amount}>
              {processing ? "Processing..." : "Recharge"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
