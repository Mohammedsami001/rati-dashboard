export interface OrderItem {
  name: string;
  sku: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  createdAt: string;
  customer: { name: string; phone: string; email?: string };
  city: string;
  state: string;
  pincode: string;
  address: { house: string; landmark?: string; type: "residential" | "commercial" };
  items: OrderItem[];
  amount: number;
  paymentMode: "prepaid" | "cod";
  codAmount?: number;
  status: "New" | "Ready to Ship" | "Pickup Scheduled" | "In Transit" | "Out for Delivery" | "Delivered" | "NDR" | "RTO" | "Cancelled";
  courier: "Blue Dart";
  awb?: string;
  pickupDate?: string;
  expectedDelivery?: string;
  weight: number;
  dimensions: { length: number; breadth: number; height: number };
  shippedAt?: string;
  deliveredAt?: string;
  ndrReason?: string;
  ndrAttempts?: number;
  isDuplicate?: boolean;
  isOnHold?: boolean;
  incompleteAddress?: boolean;
  source: "Shopify" | "WooCommerce" | "Rati Checkout" | "Manual";
}

export interface Shipment {
  id: string;
  awb: string;
  orderId: string;
  courier: "Blue Dart";
  service: "Surface" | "Air";
  pickupDate: string;
  expectedDelivery: string;
  status: "Pickup Scheduled" | "In Transit" | "Out for Delivery" | "Delivered" | "NDR" | "RTO";
  scans: { status: string; location: string; time: string }[];
}

export interface NDRCase {
  id: string;
  orderId: string;
  awb: string;
  reason: string;
  attempts: number;
  customerPhone: string;
  status: "pending" | "resolved" | "returned";
  createdAt: string;
}

export interface ReturnCase {
  id: string;
  orderId: string;
  awb: string;
  status: "pending" | "in_transit" | "returned";
  expectedReturnDate: string;
  rtoCharge: number;
}

export interface WalletLedgerEntry {
  id: string;
  type: "credit" | "debit" | "refund";
  amount: number;
  description: string;
  reference?: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  city: string;
  state: string;
  orderIds: string[];
  totalOrders: number;
  totalSpent: number;
  lastOrderDate: string;
  tag: "New" | "Repeat";
}

export interface Brand {
  id: string;
  name: string;
  tagline: string;
  city: string;
  state: string;
  pincode: string;
  pickupAddresses: {
    id: string;
    label: string;
    house: string;
    landmark?: string;
    city: string;
    state: string;
    pincode: string;
    isDefault: boolean;
  }[];
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Operations" | "Finance";
}
