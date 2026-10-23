"use client"

import { useWallet } from "@/contexts/wallet-context"

import * as React from "react"
import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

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
} from "@/components/ui/sidebar"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { ChevronRightIcon, WalletIcon, PackageIcon, TruckIcon, BarChart3Icon, UsersIcon, SettingsIcon, StoreIcon, HomeIcon, ClipboardListIcon, CalculatorIcon, CreditCardIcon, UserIcon, BellIcon, LogOutIcon, HelpCircleIcon, PlusIcon, SearchIcon } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useSidebar } from "@/components/ui/sidebar"

const navGroups = [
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
    label: "Customers and insights",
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
  const [search, setSearch] = useState("")
  React.useEffect(() => { setSearch(window.location.search) }, [pathname])
  const { balance } = useWallet()
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({})
  const { isMobile } = useSidebar()

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex items-center gap-2.5 px-2 py-2">
              <div className="flex aspect-square size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
                <span className="text-base font-bold">R</span>
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold text-foreground">Rati Logistics</span>
                <span className="truncate text-xs text-muted-foreground">Aarav Naturals</span>
              </div>
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {navGroups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarMenu>
              {group.items.map((item) => {
                const itemBase = item.url.split("?")[0]
                const groupActive = pathname === itemBase || (item.items && item.items.some(sub => pathname === sub.url.split("?")[0]))
                const isActive = groupActive
                return item.items ? (
                  <Collapsible key={item.title} open={openSections[item.title] ?? isActive} onOpenChange={(open) => setOpenSections(prev => ({ ...prev, [item.title]: open }))} className="group/collapsible" render={<SidebarMenuItem />}>
                    <CollapsibleTrigger render={<SidebarMenuButton tooltip={item.title} isActive={isActive} />}>
                      {item.icon && <item.icon />}
                      <span>{item.title}</span>
                      <ChevronRightIcon className="ml-auto transition-transform duration-200 group-data-open/collapsible:rotate-90" />
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {item.items.map((subItem) => (
                          <SidebarMenuSubItem key={subItem.title}>
                            <SidebarMenuSubButton render={<Link href={subItem.url} />} isActive={pathname.split("?")[0] === "/orders" ? ((new URLSearchParams(search).get("tab") || "all") === (subItem.url.includes("tab=") ? new URL(subItem.url, "http://x").searchParams.get("tab") : "all")) : pathname === subItem.url}>
                              <span>{subItem.title}</span>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </Collapsible>
                ) : (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton render={<Link href={item.url} />} tooltip={item.title} isActive={pathname === item.url}>
                      {item.icon && <item.icon />}
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex items-center gap-2.5 rounded-lg border border-border/60 bg-muted/30 px-3 py-2.5 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0 transition-colors hover:bg-muted/50">
              <div className="flex size-7 items-center justify-center rounded-md bg-primary/10">
                <WalletIcon className="size-3.5 text-primary" />
              </div>
              <div className="grid flex-1 text-left text-xs leading-tight group-data-[collapsible=icon]:hidden">
                <span className="font-medium text-foreground">Wallet</span>
                <span className="text-muted-foreground tabular-nums">₹{balance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger render={<SidebarMenuButton size="lg" className="aria-expanded:bg-muted" />}>
                <Avatar>
                  <AvatarImage src="" alt="Arjun Sharma" />
                  <AvatarFallback className="bg-primary text-primary-foreground">AS</AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">Arjun Sharma</span>
                  <span className="truncate text-xs text-muted-foreground">Owner</span>
                </div>
                <ChevronRightIcon className="ml-auto size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent side={isMobile ? "bottom" : "right"} align="end" sideOffset={4} className="w-56">
                <DropdownMenuLabel className="p-0 font-normal">
                  <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                    <Avatar>
                      <AvatarFallback className="bg-primary text-primary-foreground">AS</AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-medium">Arjun Sharma</span>
                      <span className="truncate text-xs text-muted-foreground">arjun@aaravnaturals.com</span>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem><UserIcon /> Profile</DropdownMenuItem>
                <DropdownMenuItem><BellIcon /> Notifications</DropdownMenuItem>
                <DropdownMenuItem><HelpCircleIcon /> Help and support</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem><LogOutIcon /> Sign out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
