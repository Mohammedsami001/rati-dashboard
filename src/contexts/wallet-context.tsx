"use client"

import { createContext, useContext, useState, ReactNode } from "react"

interface WalletContextType {
  balance: number
  setBalance: (b: number) => void
  deduct: (amount: number) => void
  add: (amount: number) => void
}

const WalletContext = createContext<WalletContextType | null>(null)

export function WalletProvider({ children }: { children: ReactNode }) {
  const [balance, setBalance] = useState(18420.50)

  const deduct = (amount: number) => setBalance(prev => prev - amount)
  const add = (amount: number) => setBalance(prev => prev + amount)

  return (
    <WalletContext.Provider value={{ balance, setBalance, deduct, add }}>
      {children}
    </WalletContext.Provider>
  )
}

export function useWallet() {
  const ctx = useContext(WalletContext)
  if (!ctx) throw new Error("useWallet must be used within WalletProvider")
  return ctx
}
