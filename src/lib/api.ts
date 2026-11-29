import type { Order, Shipment, NDRCase, ReturnCase, WalletLedgerEntry, Customer, Brand } from "@/types";
import { orders as seedOrders } from "@/data/orders";
import { shipments as seedShipments } from "@/data/shipments";
import { ndrCases as seedNdr } from "@/data/ndr";
import { returnCases as seedReturns } from "@/data/returns";
import { customers as seedCustomers } from "@/data/customers";
import { brand as seedBrand } from "@/data/brand";

// In-memory store (mutable)
let orders = [...seedOrders];
let shipments = [...seedShipments];
let ndrCases = [...seedNdr];
let returnCases = [...seedReturns];
let customers = [...seedCustomers];
let walletBalance = 18420.50;
let walletLedger: WalletLedgerEntry[] = [
  { id: "w-1", type: "credit", amount: 50000, description: "Initial wallet recharge", createdAt: "2026-10-01" },
  { id: "w-2", type: "debit", amount: 89, description: "Shipping: RATI-100234 (AWB 77146384475)", reference: "77146384475", createdAt: "2026-10-20" },
  { id: "w-3", type: "debit", amount: 142, description: "Shipping: RATI-100289 (AWB 77146384476)", reference: "77146384476", createdAt: "2026-10-18" },
  { id: "w-4", type: "debit", amount: 89, description: "Shipping: RATI-100312 (AWB 77146384477)", reference: "77146384477", createdAt: "2026-10-15" },
  { id: "w-5", type: "debit", amount: 142, description: "Shipping: RATI-100356 (AWB 77146384478)", reference: "77146384478", createdAt: "2026-10-12" },
  { id: "w-6", type: "debit", amount: 89, description: "Shipping: RATI-100378 (AWB 77146384479)", reference: "77146384479", createdAt: "2026-10-10" },
  { id: "w-7", type: "debit", amount: 142, description: "Shipping: RATI-100245 (AWB 77146384480)", reference: "77146384480", createdAt: "2026-10-19" },
  { id: "w-8", type: "debit", amount: 89, description: "Shipping: RATI-100367 (AWB 77146384481)", reference: "77146384481", createdAt: "2026-10-21" },
  { id: "w-9", type: "debit", amount: 89, description: "Shipping: RATI-100401 (AWB 77146384482)", reference: "77146384482", createdAt: "2026-10-22" },
  { id: "w-10", type: "debit", amount: 142, description: "Shipping: RATI-100432 (AWB 77146384483)", reference: "77146384483", createdAt: "2026-10-20" },
  { id: "w-11", type: "debit", amount: 89, description: "Shipping: RATI-100388 (AWB 77146384484)", reference: "77146384484", createdAt: "2026-10-05" },
];

let orderCounter = 100433;

// API functions
export const api = {
  // Orders
  getOrders: () => Promise.resolve([...orders]),
  getOrder: (id: string) => Promise.resolve(orders.find(o => o.id === id) || null),
  addOrder: (order: Omit<Order, "id" | "createdAt"> & { id?: string; createdAt?: string }) => {
    const newOrder: Order = {
      ...order,
      id: order.id || `RATI-${orderCounter++}`,
      createdAt: order.createdAt || "2026-10-22",
    };
    orders = [newOrder, ...orders];
    return Promise.resolve(newOrder);
  },
  bulkAddOrders: (newOrders: Array<Omit<Order, "id" | "createdAt"> & { id?: string; createdAt?: string }>) => {
    const created: Order[] = newOrders.map((o) => {
      const orderId = o.id || `RATI-${orderCounter++}`;
      return {
        ...o,
        id: orderId,
        createdAt: o.createdAt || "2026-10-22",
      };
    });
    orders = [...created, ...orders];
    return Promise.resolve(created);
  },
  updateOrder: (id: string, updates: Partial<Order>) => {
    const idx = orders.findIndex(o => o.id === id);
    if (idx >= 0) {
      orders[idx] = { ...orders[idx], ...updates };
    }
    return Promise.resolve(orders[idx]);
  },
  cancelOrder: (id: string) => {
    const idx = orders.findIndex(o => o.id === id);
    if (idx >= 0) {
      orders[idx].status = "Cancelled";
    }
    return Promise.resolve(orders[idx]);
  },

  // Shipments
  getShipments: () => Promise.resolve([...shipments]),
  getShipment: (id: string) => Promise.resolve(shipments.find(s => s.id === id) || null),
  getShipmentByOrderId: (orderId: string) => Promise.resolve(shipments.find(s => s.orderId === orderId) || null),

  // NDR
  getNdrCases: () => Promise.resolve([...ndrCases]),
  updateNdrCase: (id: string, updates: Partial<NDRCase>) => {
    const idx = ndrCases.findIndex(c => c.id === id);
    if (idx >= 0) {
      ndrCases[idx] = { ...ndrCases[idx], ...updates };
    }
    return Promise.resolve(ndrCases[idx]);
  },

  // Returns
  getReturnCases: () => Promise.resolve([...returnCases]),
  updateReturnCase: (id: string, updates: Partial<ReturnCase>) => {
    const idx = returnCases.findIndex(c => c.id === id);
    if (idx >= 0) {
      returnCases[idx] = { ...returnCases[idx], ...updates };
    }
    return Promise.resolve(returnCases[idx]);
  },

  // Wallet
  getWalletBalance: () => Promise.resolve(walletBalance),
  getWalletLedger: () => Promise.resolve([...walletLedger]),
  rechargeWallet: (amount: number, method: string) => {
    walletBalance += amount;
    const entry: WalletLedgerEntry = {
      id: `w-${walletLedger.length + 1}`,
      type: "credit",
      amount,
      description: `Recharge via ${method}`,
      createdAt: "2026-10-22",
    };
    walletLedger = [entry, ...walletLedger];
    return Promise.resolve({ balance: walletBalance, entry });
  },
  deductWallet: (amount: number, description: string, reference?: string) => {
    walletBalance -= amount;
    const entry: WalletLedgerEntry = {
      id: `w-${walletLedger.length + 1}`,
      type: "debit",
      amount,
      description,
      reference,
      createdAt: "2026-10-22",
    };
    walletLedger = [entry, ...walletLedger];
    return Promise.resolve({ balance: walletBalance, entry });
  },

  // Customers
  getCustomers: () => Promise.resolve([...customers]),
  getCustomer: (id: string) => Promise.resolve(customers.find(c => c.id === id) || null),

  // Brand
  getBrand: () => Promise.resolve({ ...seedBrand }),

  // Ship Now
  shipOrder: (orderId: string, service: "Surface" | "Air", cost: number, pickupDate: string) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return Promise.reject(new Error("Order not found"));

    const awb = `771${Math.floor(Math.random() * 10000000000)}`.slice(0, 11);
    const expectedDelivery = service === "Air" ? "24 Oct" : "26 Oct";

    order.status = "Pickup Scheduled";
    order.awb = awb;
    order.pickupDate = pickupDate;
    order.expectedDelivery = expectedDelivery;
    order.shippedAt = "2026-10-22";

    // Deduct from wallet
    const entry: WalletLedgerEntry = {
      id: `w-${walletLedger.length + 1}`,
      type: "debit",
      amount: cost,
      description: `Shipping: ${orderId} (AWB ${awb})`,
      reference: awb,
      createdAt: "2026-10-22",
    };
    walletBalance -= cost;
    walletLedger = [entry, ...walletLedger];

    // Create shipment
    const shipment: Shipment = {
      id: `s-${shipments.length + 1}`,
      awb,
      orderId,
      courier: "Blue Dart",
      service,
      pickupDate,
      expectedDelivery,
      status: "Pickup Scheduled",
      scans: [],
    };
    shipments = [shipment, ...shipments];

    return Promise.resolve({ order, awb, shipment });
  },
};

// Export for use in components
export default api;
