import type { Order, OrderItem } from "@/types";

// Helper to generate Indian cities
const indianCities = [
  "Mumbai", "Delhi", "Bangalore", "Chennai", "Kolkata", "Hyderabad",
  "Pune", "Ahmedabad", "Jaipur", "Lucknow", "Kanpur", "Nagpur",
  "Indore", "Bhopal", "Visakhapatnam", "Patna", "Vijayawada",
  "Coimbatore", "Madurai", "Trichy", "Salem", "Vellore"
];

// Helper to generate Indian pincodes (matching cities)
const cityPincodes: Record<string, string[]> = {
  "Mumbai": ["400001", "400002", "400003", "400004", "400005", "400053", "400057", "400077", "400080", "400081"],
  "Delhi": ["110001", "110002", "110003", "110004", "110005", "110006", "110007", "110008", "110009", "110010"],
  "Bangalore": ["560001", "560002", "560003", "560004", "560005", "560006", "560007", "560008", "560009", "560010"],
  "Chennai": ["600001", "600002", "600003", "600004", "600005", "600006", "600007", "600008", "600009", "600010"],
  "Kolkata": ["700001", "700002", "700003", "700004", "700005", "700006", "700007", "700008", "700009", "700010"],
  "Hyderabad": ["500001", "500002", "500003", "500004", "500005", "500006", "500007", "500008", "500009", "500010"],
  "Pune": ["411001", "411002", "411003", "411004", "411005", "411006", "411007", "411008", "411009", "411010"],
  "Ahmedabad": ["380001"],
  "Jaipur": ["302001"],
  "Lucknow": ["226001"],
  "Kanpur": ["208001"],
  "Nagpur": ["440001"],
  "Indore": ["452001"],
  "Bhopal": ["462001"],
  "Visakhapatnam": ["530001"],
  "Patna": ["800001"],
  "Vijayawada": ["520001"],
  "Coimbatore": ["641001"],
  "Madurai": ["625001"],
  "Trichy": ["620001"],
  "Salem": ["636001"],
  "Vellore": ["632001"],
};

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomElement<T>(arr: T[]): T | undefined {
  if (arr.length === 0) return undefined;
  return arr[Math.floor(Math.random() * arr.length)];
}

// Generate random date between Oct 1, 2026 and Oct 22, 2026
function randomDate(): string {
  const start = new Date("2026-10-01");
  const end = new Date("2026-10-22");
  const diff = end.getTime() - start.getTime();
  const randomDays = Math.floor(Math.random() * (diff / (1000 * 60 * 60 * 24)));
  const date = new Date(start.getTime() + randomDays * 24 * 60 * 60 * 1000);
  return date.toISOString().split("T")[0];
}

// Generate a random order ID in format RATI-100234
function generateOrderId(start: number): string {
  return `RATI-${String(start).padStart(6, "0")}`;
}

// Generate random weight
function randomWeight(): number {
  const weights = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3];
  return randomChoice(weights);
}

// Generate random dimensions
function randomDimensions(): { length: number; breadth: number; height: number } {
  return {
    length: randomInt(10, 50),
    breadth: randomInt(5, 30),
    height: randomInt(5, 25),
  };
}

// Generate random items
function randomItems(): OrderItem[] {
  const itemNames = [
    "Aloe Vera Gel", "Neem Face Wash", "Rose Water Toner", "Coconut Oil", "Argan Oil",
    "Hair Serum", "Vitamin C Serum", "Face Cream", "Body Lotion", "Sunscreen SPF 50",
    "Shampoo", "Conditioner", "Hair Oil", "Face Mask", "Scrub", "Soap Bar",
    "Hand Wash", "Body Wash", "Toothpaste", "Moisturizer"
  ];
  const skuPrefixes = ["ANL", "NRW", "ROW", "COO", "AO", "HS", "VCS", "FC", "BL", "BS"];
  
  const count = randomInt(1, 5);
  const items: OrderItem[] = [];
  
  for (let i = 0; i < count; i++) {
    const name = randomChoice(itemNames);
    const sku = `${randomChoice(skuPrefixes)}${String(randomInt(100, 999))}`;
    const quantity = randomInt(1, 3);
    const price = randomInt(150, 2000);
    items.push({ name, sku, quantity, price });
  }
  
  return items;
}

// Generate random phone number (India +91 format)
function randomPhone(): string {
  const prefixes = ["98", "99", "88", "87", "78", "77", "96", "95"];
  const prefix = randomChoice(prefixes);
  const remaining = String(randomInt(10000000, 99999999));
  return `+91${prefix}${remaining}`;
}

// Generate random amount
function randomAmount(): number {
  return randomInt(500, 15000);
}

// Generate order status based on probability
function randomStatus(): string {
  const statuses = ["New", "Ready to Ship", "Pickup Scheduled", "In Transit", "Out for Delivery", "Delivered", "NDR", "RTO", "Cancelled"];
  const probabilities = [0.25, 0.2, 0.1, 0.2, 0.1, 0.12, 0.03, 0.02, 0.03];
  
  let r = Math.random();
  let cumulative = 0;
  for (let i = 0; i < statuses.length; i++) {
    cumulative += probabilities[i];
    if (r <= cumulative) return statuses[i];
  }
  return statuses[statuses.length - 1];
}

// Generate source (Shopify, WooCommerce, etc.)
function randomSource(): string {
  const sources = ["Shopify", "WooCommerce", "Rati Checkout", "Manual"];
  const probabilities = [0.4, 0.3, 0.2, 0.1];
  
  let r = Math.random();
  let cumulative = 0;
  for (let i = 0; i < sources.length; i++) {
    cumulative += probabilities[i];
    if (r <= cumulative) return sources[i];
  }
  return sources[sources.length - 1];
}

// Generate payment mode based on status
function randomPaymentMode(status: string): "prepaid" | "cod" {
  if (status === "New" || status === "Ready to Ship") {
    const probs = [0.6, 0.4]; // prepaid, cod
    let r = Math.random();
    return r < 0.6 ? "prepaid" : "cod";
  }
  // Later statuses more likely to be prepaid (already paid)
  const probs = [0.8, 0.2];
  return Math.random() < 0.8 ? "prepaid" : "cod";
}

// Generate expected delivery date (based on order date + shipping time)
function expectedDelivery(orderDate: string): string {
  const order = new Date(orderDate);
  const shippingDays = randomInt(1, 7); // 1-7 days shipping
  const delivery = new Date(order.getTime() + shippingDays * 24 * 60 * 60 * 1000);
  return delivery.toISOString().split("T")[0];
}

// Generate pickup date (based on order date)
function pickupDate(orderDate: string): string {
  const order = new Date(orderDate);
  const days = randomInt(0, 3); // 0-3 days for pickup
  const p = new Date(order.getTime() + days * 24 * 60 * 60 * 1000);
  return p.toISOString().split("T")[0];
}

// Generate NDR reason for certain orders
function randomNdrReason(): string | undefined {
  const reasons = [
    "Customer not available", "Address incorrect", "Parcel damaged", "Leakage detected",
    "Recipient refused", "Customs hold", "Failed delivery attempt"
  ];
  if (Math.random() < 0.3) return randomChoice(reasons);
  return undefined;
}

// Generate NDR attempts
function randomNdrAttempts(): number | undefined {
  if (Math.random() < 0.5) return Math.floor(Math.random() * 3) + 1;
  return undefined;
}

// Generate cod amount based on order amount
function randomCodAmount(amount: number): number | undefined {
  if (Math.random() < 0.5) {
    return randomInt(Math.max(100, Math.floor(amount * 0.2)), Math.floor(amount * 0.5));
  }
  return undefined;
}

const orders: Order[] = [];

// Generate 85 orders with realistic distribution
let orderIdCounter = 100234;

// Phase 1: Recent orders (Oct 1-22, 2026)
// Mix of statuses: Mostly New, Ready to Ship, some In Transit, some Delivered
for (let i = 0; i < 85; i++) {
  const orderDate = randomDate();
  const orderId = generateOrderId(orderIdCounter++);
  const city = randomChoice(indianCities);
  const pincodeArr = randomElement(cityPincodes[city] || ["411001", "411002", "411003", "411004", "411005"]);
  const pincode = pincodeArr ? [pincodeArr] : ["411001"];
  const state = city === "Pune" ? "Maharashtra" : 
                city === "Mumbai" ? "Maharashtra" :
                city === "Delhi" ? "Delhi" :
                city === "Bangalore" ? "Karnataka" :
                city === "Chennai" ? "Tamil Nadu" :
                city === "Kolkata" ? "West Bengal" :
                city === "Hyderabad" ? "Telangana" :
                city === "Ahmedabad" ? "Gujarat" :
                city === "Jaipur" ? "Rajasthan" :
                city === "Lucknow" ? "Uttar Pradesh" :
                city === "Kanpur" ? "Uttar Pradesh" :
                city === "Nagpur" ? "Maharashtra" :
                city === "Indore" ? "Madhya Pradesh" :
                city === "Bhopal" ? "Madhya Pradesh" :
                city === "Visakhapatnam" ? "Andhra Pradesh" :
                city === "Patna" ? "Bihar" :
                city === "Vijayawada" ? "Andhra Pradesh" :
                city === "Coimbatore" ? "Tamil Nadu" :
                city === "Madurai" ? "Tamil Nadu" :
                city === "Trichy" ? "Tamil Nadu" :
                city === "Salem" ? "Tamil Nadu" :
                city === "Vellore" ? "Tamil Nadu" : "Maharashtra";
  
  const customerName = `${["Aarav", "Arjun", "Rohit", "Priya", "Sanjay", "Kavita", "Vikram", "Anjali", "Suresh", "Pooja"][Math.floor(Math.random() * 10)]} ${["Kulkarni", "Sharma", "Patel", "Singh", "Reddy", "Kumar", "Das", "Mohammed", "Iyer", "Menon"][Math.floor(Math.random() * 10)]}`;
  const phone = randomPhone();
  
  const order: Order = {
    id: orderId,
    createdAt: orderDate,
    customer: { name: customerName, phone, email: `${customerName.toLowerCase().replace(" ", ".")}@example.com` },
    city,
    state,
    pincode: pincode[0] ?? "411001",
    address: {
      house: `Plot No. ${randomInt(10, 999)}, ${randomChoice(["Main Road", "Station Road", "Market Area", "Sector 15", "NH Road"])}, ${city}`,
      landmark: randomChoice(["Near Railway Station", "Near Temple", "Near Hospital", "Near Market", "Landmark"]),
      type: randomChoice(["residential", "commercial"]),
    },
    items: randomItems(),
    amount: randomAmount(),
    paymentMode: randomPaymentMode("New"),
    status: randomStatus() as Order["status"],
    courier: "Blue Dart",
    awb: Math.random() > 0.3 ? `771${String(randomInt(100000, 999999))}` : undefined,
    pickupDate: orderDate === "2026-10-22" ? undefined : pickupDate(orderDate),
    expectedDelivery: expectedDelivery(orderDate),
    weight: randomWeight(),
    dimensions: randomDimensions(),
    ndrReason: randomNdrReason(),
    ndrAttempts: randomNdrAttempts(),
    isDuplicate: Math.random() < 0.05,
    isOnHold: Math.random() < 0.03,
    incompleteAddress: Math.random() < 0.08,
    source: randomSource() as Order["source"],
  };
  
  orders.push(order);
}

// Now fix statuses and AWBs to match the PRD requirements
// The PRD specifies specific counts for KPI cards and attention panel
// Orders today: 47
// Pending to ship: 19
// In transit: 132
// Delivered today: 31
// Wallet balance: ₹18,420.50

// Let me re-approach this - I'll set specific counts by carefully crafting the orders

console.log(`Generated ${orders.length} orders`);
export { orders };
