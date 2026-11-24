"use client"

import { AppSidebar } from "@/components/app-sidebar"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Toaster } from "@/components/ui/sonner"
import { WalletProvider } from "@/contexts/wallet-context"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  SearchIcon,
  BellIcon,
  CalendarIcon,
  MessageSquareIcon,
  UserIcon,
  HelpCircleIcon,
  LogOutIcon,
  SparklesIcon,
} from "lucide-react"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [search, setSearch] = useState("")

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && search.trim()) {
      router.push(`/orders?search=${encodeURIComponent(search.trim())}`)
    }
  }

  return (
    <WalletProvider>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset className="bg-[#F4F6F9] min-h-screen flex flex-col min-w-0 overflow-x-hidden">
          {/* Minimal, modern top navigation matching reference */}
          <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[#EAEFF5] bg-white/90 px-4 sm:px-6 backdrop-blur-md">
            {/* Left section: Sidebar trigger & modern pill search */}
            <div className="flex items-center gap-3 flex-1 max-w-xl">
              <SidebarTrigger className="-ml-1 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg" />
              <div className="relative w-full max-w-md hidden sm:block">
                <SearchIcon className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <Input
                  placeholder="Search data, orders, AWB, customers..."
                  className="w-full pl-9 pr-4 h-10 rounded-xl bg-slate-50/80 border-slate-200/80 focus:bg-white focus:border-blue-500 text-sm transition-all shadow-2xs"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={handleSearchKeyDown}
                />
              </div>
            </div>

            {/* Right section: Date pill chip, notification bell, user pill */}
            <div className="flex items-center gap-2.5 sm:gap-3.5">
              {/* Date chip */}
              <div className="hidden lg:flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-slate-200/80 bg-slate-50/60 text-xs font-medium text-slate-600 shadow-2xs">
                <CalendarIcon className="size-3.5 text-slate-500" />
                <span>22 Oct, 2026</span>
              </div>

              {/* Message / Support button */}
              <Button
                variant="ghost"
                size="icon"
                className="size-9 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                onClick={() => router.push("/settings")}
              >
                <MessageSquareIcon className="size-4" />
              </Button>

              {/* Notifications */}
              <Button
                variant="ghost"
                size="icon"
                className="relative size-9 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                onClick={() => router.push("/ndr")}
              >
                <BellIcon className="size-4" />
                <span className="absolute top-1.5 right-1.5 flex size-2 rounded-full bg-red-500 ring-2 ring-white animate-pulse" />
              </Button>

              {/* Vertical divider */}
              <div className="h-6 w-px bg-slate-200 hidden sm:block" />

              {/* User profile pill */}
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-2.5 p-1 sm:px-2.5 sm:py-1 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer outline-none">
                  <Avatar className="size-8 rounded-full border border-slate-200">
                    <AvatarImage src="" alt="Arjun Sharma" />
                    <AvatarFallback className="bg-gradient-to-tr from-blue-600 to-indigo-600 text-white text-xs font-semibold">
                      AS
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden sm:grid text-left leading-tight">
                    <span className="text-xs font-semibold text-slate-900">Arjun Sharma</span>
                    <span className="text-[11px] text-slate-500">Owner</span>
                  </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 p-1 rounded-xl shadow-lg border-slate-200">
                  <DropdownMenuLabel className="p-2">
                    <div className="grid text-left leading-tight">
                      <span className="font-semibold text-xs text-slate-900">Arjun Sharma</span>
                      <span className="text-[11px] text-slate-500">arjun@aaravnaturals.com</span>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-slate-100" />
                  <DropdownMenuItem className="text-xs gap-2 py-2 cursor-pointer" onClick={() => router.push("/settings")}>
                    <UserIcon className="size-3.5 text-slate-500" /> Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-xs gap-2 py-2 cursor-pointer" onClick={() => router.push("/channels")}>
                    <SparklesIcon className="size-3.5 text-slate-500" /> Integrations
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-xs gap-2 py-2 cursor-pointer" onClick={() => router.push("/settings")}>
                    <HelpCircleIcon className="size-3.5 text-slate-500" /> Help & Support
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-slate-100" />
                  <DropdownMenuItem className="text-xs gap-2 py-2 text-red-600 cursor-pointer">
                    <LogOutIcon className="size-3.5" /> Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          {/* Main content body */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-[1536px]">
              {children}
            </div>
          </main>
        </SidebarInset>
        <Toaster position="top-right" richColors />
      </SidebarProvider>
    </WalletProvider>
  )
}
