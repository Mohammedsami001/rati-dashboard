import type { ReturnCase } from "@/types";

export const returnCases: ReturnCase[] = [
  {
    id: "rto-1",
    orderId: "RATI-100378",
    awb: "77146384479",
    status: "in_transit",
    expectedReturnDate: "2026-10-28",
    rtoCharge: 89,
  },
  {
    id: "rto-2",
    orderId: "RATI-100289",
    awb: "77146384476",
    status: "returned",
    expectedReturnDate: "2026-10-20",
    rtoCharge: 142,
  },
  {
    id: "rto-3",
    orderId: "RATI-100315",
    awb: "77146384485",
    status: "pending",
    expectedReturnDate: "2026-10-30",
    rtoCharge: 89,
  },
];
