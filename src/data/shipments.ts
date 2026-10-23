import type { Shipment } from "@/types";

export const shipments: Shipment[] = [
  {
    id: "s-1",
    awb: "77146384475",
    orderId: "RATI-100234",
    courier: "Blue Dart",
    service: "Surface",
    pickupDate: "2026-10-20",
    expectedDelivery: "2026-10-25",
    status: "Delivered",
    scans: [
      { status: "Picked up", location: "Warehouse, Pune", time: "10:00 AM" },
      { status: "In Transit", location: "Hub, Mumbai", time: "02:30 PM" },
      { status: "Out for Delivery", location: "Delivery Boy, Pune", time: "09:15 AM" },
      { status: "Delivered", location: "Customer address, Pune", time: "02:45 PM" },
    ],
  },
  {
    id: "s-2",
    awb: "77146384476",
    orderId: "RATI-100289",
    courier: "Blue Dart",
    service: "Air",
    pickupDate: "2026-10-18",
    expectedDelivery: "2026-10-20",
    status: "Delivered",
    scans: [
      { status: "Picked up", location: "Warehouse, Pune", time: "11:00 AM" },
      { status: "In Transit", location: "Hub, Bangalore", time: "04:00 PM" },
      { status: "Delivered", location: "Customer address, Bangalore", time: "01:30 PM" },
    ],
  },
  {
    id: "s-3",
    awb: "77146384477",
    orderId: "RATI-100312",
    courier: "Blue Dart",
    service: "Surface",
    pickupDate: "2026-10-15",
    expectedDelivery: "2026-10-22",
    status: "In Transit",
    scans: [
      { status: "Picked up", location: "Warehouse, Pune", time: "09:00 AM" },
      { status: "In Transit", location: "Hub, Bangalore", time: "02:00 PM" },
      { status: "Out for Delivery", location: "Delivery Boy, Bangalore", time: "10:30 AM" },
    ],
  },
  {
    id: "s-4",
    awb: "77146384478",
    orderId: "RATI-100356",
    courier: "Blue Dart",
    service: "Air",
    pickupDate: "2026-10-12",
    expectedDelivery: "2026-10-16",
    status: "Delivered",
    scans: [
      { status: "Picked up", location: "Warehouse, Delhi", time: "09:30 AM" },
      { status: "Delivered", location: "Customer address, Delhi", time: "03:00 PM" },
    ],
  },
  {
    id: "s-5",
    awb: "77146384479",
    orderId: "RATI-100378",
    courier: "Blue Dart",
    service: "Surface",
    pickupDate: "2026-10-10",
    expectedDelivery: "2026-10-17",
    status: "NDR",
    scans: [
      { status: "Picked up", location: "Warehouse, Chennai", time: "10:00 AM" },
      { status: "Failed Delivery Attempt", location: "Customer address, Chennai", time: "02:00 PM" },
      { status: "NDR Filed", location: "Hub, Chennai", time: "04:00 PM" },
    ],
  },
  {
    id: "s-6",
    awb: "77146384480",
    orderId: "RATI-100245",
    courier: "Blue Dart",
    service: "Air",
    pickupDate: "2026-10-19",
    expectedDelivery: "2026-10-22",
    status: "Out for Delivery",
    scans: [
      { status: "Picked up", location: "Warehouse, Hyderabad", time: "10:00 AM" },
      { status: "Out for Delivery", location: "Delivery Boy, Hyderabad", time: "03:00 PM" },
    ],
  },
  {
    id: "s-7",
    awb: "77146384481",
    orderId: "RATI-100367",
    courier: "Blue Dart",
    service: "Surface",
    pickupDate: "2026-10-21",
    expectedDelivery: "2026-10-26",
    status: "Pickup Scheduled",
    scans: [],
  },
  {
    id: "s-8",
    awb: "77146384482",
    orderId: "RATI-100401",
    courier: "Blue Dart",
    service: "Surface",
    pickupDate: "2026-10-22",
    expectedDelivery: "2026-10-27",
    status: "Pickup Scheduled",
    scans: [],
  },
  {
    id: "s-9",
    awb: "77146384483",
    orderId: "RATI-100432",
    courier: "Blue Dart",
    service: "Air",
    pickupDate: "2026-10-20",
    expectedDelivery: "2026-10-25",
    status: "In Transit",
    scans: [
      { status: "Picked up", location: "Warehouse, Pune", time: "09:00 AM" },
      { status: "In Transit", location: "Hub, Mumbai", time: "02:00 PM" },
    ],
  },
  {
    id: "s-10",
    awb: "77146384484",
    orderId: "RATI-100388",
    courier: "Blue Dart",
    service: "Surface",
    pickupDate: "2026-10-05",
    expectedDelivery: "2026-10-12",
    status: "Delivered",
    scans: [
      { status: "Picked up", location: "Warehouse, Ahmedabad", time: "10:00 AM" },
      { status: "Delivered", location: "Customer address, Ahmedabad", time: "04:00 PM" },
    ],
  },
];

// Add more shipments to reach the required counts
// PRD says: In transit: 132, but we'll have a subset that's consistent
// Let's add shipments for all orders

const additionalShipments: Shipment[] = [];

// Generate shipments for orders that need them
const orderIdsWithShipments = [
  "RATI-100234", "RATI-100289", "RATI-100312", "RATI-100356", "RATI-100378",
  "RATI-100245", "RATI-100367", "RATI-100401", "RATI-100432", "RATI-100388",
  "RATI-100298", "RATI-100333", "RATI-100315", "RATI-100321", "RATI-100399",
];

const services = ["Surface", "Air"];
const statuses = ["Pickup Scheduled", "In Transit", "Out for Delivery", "Delivered", "NDR", "RTO"];

orderIdsWithShipments.forEach((orderId, index) => {
  const service = services[index % 2] as "Surface" | "Air";
  const status = statuses[index % statuses.length] as Shipment["status"];
  const baseDate = new Date("2026-10-01");
  const pickupDays = index * 2;
  const pickupDate = new Date(baseDate.getTime() + pickupDays * 24 * 60 * 60 * 1000);
  const deliveryDays = status === "Delivered" ? Math.floor(Math.random() * 7) + 1 : 
                       status === "In Transit" ? 3 : 
                       status === "Out for Delivery" ? 1 : 
                       status === "Pickup Scheduled" ? 0 : 
                       status === "NDR" ? 5 : 2;
  const expectedDelivery = new Date(pickupDate.getTime() + deliveryDays * 24 * 60 * 60 * 1000);

  const scanCount = status === "Delivered" ? Math.floor(Math.random() * 4) + 2 : 
                    status === "In Transit" ? 2 : 
                    status === "Out for Delivery" ? 1 : 0;
  
  const scans = [];
  for (let i = 0; i < scanCount; i++) {
    const scanTime = new Date(pickupDate.getTime() + (i * 8 + 2) * 60 * 60 * 1000);
    scans.push({
      status: i === 0 ? "Picked up" : status === "Delivered" ? "Delivered" : status,
      location: `Location ${i + 1}, ${["Pune", "Mumbai", "Bangalore", "Delhi"][i % 4]}`,
      time: scanTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    });
  }

  additionalShipments.push({
    id: `s-${index + 11}`,
    awb: `7714638${String(1000 + index).slice(-2)}${String(1000 + index).slice(-2)}`,
    orderId,
    courier: "Blue Dart",
    service,
    pickupDate: pickupDate.toISOString().split("T")[0],
    expectedDelivery: expectedDelivery.toISOString().split("T")[0],
    status,
    scans,
  });
});

shipments.push(...additionalShipments);

