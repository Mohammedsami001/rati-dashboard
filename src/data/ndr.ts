import type { NDRCase } from "@/types";

export const ndrCases: NDRCase[] = [
  {
    id: "ndr-1",
    orderId: "RATI-100378",
    awb: "77146384479",
    reason: "Customer not available",
    attempts: 2,
    customerPhone: "+91 96500 67890",
    status: "pending",
    createdAt: "2026-10-10",
  },
  {
    id: "ndr-2",
    orderId: "RATI-100245",
    awb: "77146384480",
    reason: "Address incorrect",
    attempts: 1,
    customerPhone: "+91 95400 78901",
    status: "resolved",
    createdAt: "2026-10-18",
  },
  {
    id: "ndr-3",
    orderId: "RATI-100312",
    awb: "77146384477",
    reason: "Parcel damaged",
    attempts: 3,
    customerPhone: "+91 97600 45678",
    status: "pending",
    createdAt: "2026-10-15",
  },
  {
    id: "ndr-4",
    orderId: "RATI-100289",
    awb: "77146384476",
    reason: "Leakage detected",
    attempts: 2,
    customerPhone: "+91 98101 34567",
    status: "returned",
    createdAt: "2026-10-15",
  },
];
