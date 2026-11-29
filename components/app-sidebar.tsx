"use client"

import * as React from "react"
import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useWallet } from "@/contexts/wallet-context"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  ChevronRightIcon,
  ChevronDownIcon,
  WalletIcon,
  PackageIcon,
  TruckIcon,
  BarChart3Icon,
  UsersIcon,
  SettingsIcon,
  StoreIcon,
  HomeIcon,
  ClipboardListIcon,
  CalculatorIcon,
  UserIcon,
  BellIcon,
  LogOutIcon,
  HelpCircleIcon,
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

interface NavItem {
  title: string
  url: string
  icon: any
  items?: { title: string; url: string }[]
}

interface NavGroup {
  label: string
  items: NavItem[]
}

const navGroups: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { title: "Home", url: "/home", icon: HomeIcon },
      {
        title: "Orders",
        url: "/orders",
        icon: ClipboardListIcon,
        items: [
          { title: "All Orders", url: "/orders" },
          { title: "New", url: "/orders?tab=new" },
          { title: "Ready to Ship", url: "/orders?tab=ready" },
          { title: "Pickups & Manifest", url: "/orders?tab=pickups" },
          { title: "In Transit", url: "/orders?tab=transit" },
          { title: "Delivered", url: "/orders?tab=delivered" },
        ],
      },
    ],
  },
  {
    label: "Shipping",
    items: [
      { title: "Shipments", url: "/shipments", icon: TruckIcon },
      { title: "NDR & Returns", url: "/ndr", icon: PackageIcon },
      { title: "Rate Calculator", url: "/rate-calculator", icon: CalculatorIcon },
    ],
  },
  {
    label: "Customers & Insights",
    items: [
      { title: "Customers", url: "/customers", icon: UsersIcon },
      { title: "Analytics", url: "/analytics", icon: BarChart3Icon },
    ],
  },
  {
    label: "Finance",
    items: [
      { title: "Wallet", url: "/wallet", icon: WalletIcon },
    ],
  },
  {
    label: "Setup",
    items: [
      { title: "Channels", url: "/channels", icon: StoreIcon },
      { title: "Settings", url: "/settings", icon: SettingsIcon },
    ],
  },
]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()
  const router = useRouter()
  const [search, setSearch] = useState("")
  React.useEffect(() => {
    setSearch(window.location.search)
  }, [pathname])

  const { balance } = useWallet()
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({})
  const { isMobile, state, setOpenMobile } = useSidebar()

  const handleNavClick = () => {
    if (isMobile) setOpenMobile(false)
  }

  return (
    <Sidebar collapsible="icon" className="border-r border-[#EAEFF5] bg-white" {...props}>
      {/* Brand Header */}
      <SidebarHeader className="h-16 border-b border-[#EAEFF5] px-3.5 flex flex-col justify-center items-start group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:items-center">
        <Link
          href="/home"
          onClick={handleNavClick}
          className="flex items-center gap-3 group w-full group-data-[collapsible=icon]:justify-center"
          title="Rati Logistics"
        >
          {/* Vibrant refined dark navy squircle mark */}
          <div className="flex aspect-square size-9 group-data-[collapsible=icon]:size-8.5 items-center justify-center rounded-xl bg-gradient-to-tr from-slate-950 via-blue-950 to-blue-900 text-white shadow-xs shrink-0">
            <span className="text-base font-black tracking-tight">R</span>
          </div>
          <div className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
            <span className="truncate font-bold text-slate-900 text-[15px] tracking-tight">
              Rati Logistics
            </span>
            <span className="truncate text-[11px] text-slate-400 font-medium">
              Aarav Naturals
            </span>
          </div>
        </Link>
      </SidebarHeader>

      {/* Navigation Content */}
      <SidebarContent className="px-3 py-4 space-y-6 group-data-[collapsible=icon]:px-1 group-data-[collapsible=icon]:py-3 group-data-[collapsible=icon]:space-y-3">
        {navGroups.map((group) => (
          <SidebarGroup key={group.label} className="p-0 group-data-[collapsible=icon]:p-0">
            <SidebarGroupLabel className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-3 mb-1.5 group-data-[collapsible=icon]:hidden">
              {group.label}
            </SidebarGroupLabel>
            <SidebarMenu className="gap-1 group-data-[collapsible=icon]:items-center">
              {group.items.map((item) => {
                const itemBase = item.url.split("?")[0]
                const isItemActive =
                  pathname === itemBase ||
                  (item.items && item.items.some((sub) => pathname === sub.url.split("?")[0]))

                if (item.items) {
                  const isOpen = openSections[item.title] ?? isItemActive
                  return (
                    <SidebarMenuItem
                      key={item.title}
                      className="w-full flex flex-col group-data-[collapsible=icon]:items-center"
                    >
                      <Tooltip>
                        <TooltipTrigger
                          render={
                            <div
                              className={cn(
                                "flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-all group-data-[collapsible=icon]:size-9 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:justify-center",
                                isItemActive
                                  ? "bg-slate-100 text-blue-900 font-semibold"
                                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                              )}
                            />
                          }
                        >
                          {/* Left: Link with Icon & Label - navigates directly to Orders page */}
                          <Link
                            href={item.url}
                            onClick={handleNavClick}
                            className="flex items-center gap-3 flex-1 min-w-0 py-0.5 group-data-[collapsible=icon]:size-9 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0"
                            title={item.title}
                          >
                            <item.icon
                              className={cn(
                                "size-4 shrink-0 transition-colors",
                                isItemActive ? "text-blue-900" : "text-slate-400 group-hover:text-slate-700"
                              )}
                            />
                            <span className="truncate group-data-[collapsible=icon]:hidden">
                              {item.title}
                            </span>
                          </Link>

                          {/* Right: Expand/Collapse Arrow Button - ONLY expands/collapses submenu */}
                          <button
                            type="button"
                            aria-label={isOpen ? "Collapse orders menu" : "Expand orders menu"}
                            onClick={(e) => {
                              e.preventDefault()
                              e.stopPropagation()
                              setOpenSections((prev) => ({ ...prev, [item.title]: !isOpen }))
                            }}
                            className="p-1 -mr-1 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-200/50 transition-colors cursor-pointer group-data-[collapsible=icon]:hidden"
                          >
                            <ChevronDownIcon
                              className={cn(
                                "size-4 transition-transform duration-200 ease-in-out stroke-[2]",
                                isOpen ? "rotate-180 text-slate-800" : "rotate-0 text-slate-500"
                              )}
                            />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="right" align="center" hidden={state !== "collapsed" || isMobile}>
                          {item.title}
                        </TooltipContent>
                      </Tooltip>

                      {/* Submenu with subtle vertical border line and smooth lightweight animation */}
                      <div
                        className={cn(
                          "grid transition-[grid-template-rows,opacity] duration-200 ease-in-out w-full group-data-[collapsible=icon]:hidden",
                          isOpen && state !== "collapsed"
                            ? "grid-rows-[1fr] opacity-100"
                            : "grid-rows-[0fr] opacity-0 pointer-events-none"
                        )}
                      >
                        <div className="overflow-hidden">
                          <div className="ml-5 pl-4 my-1 border-l border-slate-200/90 flex flex-col gap-0.5">
                            {item.items.map((subItem) => {
                              const currentTab = new URLSearchParams(search).get("tab") || "all"
                              const isSubActive =
                                pathname.split("?")[0] === "/orders"
                                  ? currentTab ===
                                    (subItem.url.includes("tab=")
                                      ? new URL(subItem.url, "http://x").searchParams.get("tab")
                                      : "all")
                                  : pathname === subItem.url

                              return (
                                <Link
                                  key={subItem.title}
                                  href={subItem.url}
                                  onClick={handleNavClick}
                                  className={cn(
                                    "rounded-md px-2 py-1.5 text-[13px] font-medium transition-colors block text-left",
                                    isSubActive
                                      ? "text-blue-900 font-semibold bg-slate-100/80"
                                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50/80"
                                  )}
                                >
                                  <span>{subItem.title}</span>
                                </Link>
                              )
                            })}
                          </div>
                        </div>
                      </div>
                    </SidebarMenuItem>
                  )
                }

                return (
                  <SidebarMenuItem key={item.title} className="w-full flex justify-center">
                    <SidebarMenuButton
                      render={<Link href={item.url} onClick={handleNavClick} />}
                      tooltip={item.title}
                      isActive={pathname === item.url}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all group-data-[collapsible=icon]:size-9 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:justify-center",
                        pathname === item.url
                          ? "bg-slate-100 text-blue-900 font-semibold"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      )}
                    >
                      <item.icon
                        className={cn(
                          "size-4 shrink-0 transition-colors",
                          pathname === item.url
                            ? "text-blue-900"
                            : "text-slate-400 group-hover:text-slate-700"
                        )}
                      />
                      <span className="flex-1 truncate group-data-[collapsible=icon]:hidden">
                        {item.title}
                      </span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      {/* Sidebar Footer with Wallet preview card & User Profile */}
      <SidebarFooter className="border-t border-[#EAEFF5] p-3 space-y-2 group-data-[collapsible=icon]:p-1.5 group-data-[collapsible=icon]:space-y-2">
        {/* Quick Wallet Card */}
        <SidebarMenu className="group-data-[collapsible=icon]:items-center">
          <SidebarMenuItem className="flex justify-center">
            <SidebarMenuButton
              render={<Link href="/wallet" onClick={handleNavClick} />}
              tooltip={`Wallet: ₹${balance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`}
              className="flex w-full items-center gap-3 rounded-xl border border-slate-200/70 bg-gradient-to-b from-slate-50 to-slate-100/60 p-2.5 transition-all hover:border-slate-300 hover:shadow-xs group-data-[collapsible=icon]:size-9 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:justify-center"
            >
              <div className="flex size-7 items-center justify-center rounded-lg bg-slate-800 text-white shadow-xs shrink-0 group-data-[collapsible=icon]:size-8">
                <WalletIcon className="size-3.5 group-data-[collapsible=icon]:size-4" />
              </div>
              <div className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                <span className="text-[11px] font-medium text-slate-500">Wallet Balance</span>
                <span className="text-xs font-bold text-slate-900 tabular-nums">
                  ₹{balance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        {/* User Pill Menu */}
        <SidebarMenu className="group-data-[collapsible=icon]:items-center">
          <SidebarMenuItem className="flex justify-center">
            <DropdownMenu>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <DropdownMenuTrigger className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-slate-50 transition-colors cursor-pointer outline-none group-data-[collapsible=icon]:size-9 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:justify-center">
                      <Avatar className="size-8 rounded-full border border-slate-200 shrink-0">
                        <AvatarImage src="" alt="Arjun Sharma" />
                        <AvatarFallback className="bg-slate-800 text-white text-xs font-bold">
                          AS
                        </AvatarFallback>
                      </Avatar>
                      <div className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                        <span className="truncate text-xs font-semibold text-slate-900">Arjun Sharma</span>
                        <span className="truncate text-[11px] text-slate-400">Owner</span>
                      </div>
                      <ChevronRightIcon className="size-4 text-slate-400 ml-auto group-data-[collapsible=icon]:hidden" />
                    </DropdownMenuTrigger>
                  }
                />
                <TooltipContent side="right" align="center" hidden={state !== "collapsed" || isMobile}>
                  Arjun Sharma (Owner)
                </TooltipContent>
              </Tooltip>
              <DropdownMenuContent
                side={isMobile ? "bottom" : "right"}
                align="end"
                sideOffset={8}
                className="w-56 p-1.5 rounded-xl border-slate-200 shadow-xl"
              >
                <DropdownMenuLabel className="p-2">
                  <div className="grid leading-tight">
                    <span className="font-semibold text-xs text-slate-900">Arjun Sharma</span>
                    <span className="text-[11px] text-slate-400">arjun@aaravnaturals.com</span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-slate-100" />
                <DropdownMenuItem className="text-xs gap-2 py-2 cursor-pointer" onClick={() => router.push("/settings")}>
                  <UserIcon className="size-3.5 text-slate-500" /> Profile & Account
                </DropdownMenuItem>
                <DropdownMenuItem className="text-xs gap-2 py-2 cursor-pointer" onClick={() => router.push("/ndr")}>
                  <BellIcon className="size-3.5 text-slate-500" /> Notifications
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
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
