import type { Customer } from "@/types";

export const customers: Customer[] = [
  {
    id: "c-1",
    name: "Arjun Sharma",
    phone: "+91 98100 23456",
    email: "arjun.s@aaravnaturals.com",
    city: "Pune",
    state: "Maharashtra",
    orderIds: ["RATI-100234", "RATI-100289", "RATI-100345"],
    totalOrders: 3,
    totalSpent: 12840,
    lastOrderDate: "2026-10-20",
    tag: "Repeat",
  },
  {
    id: "c-2",
    name: "Rohit Sharma",
    phone: "+91 98101 34567",
    email: "rohit.s@email.com",
    city: "Mumbai",
    state: "Maharashtra",
    orderIds: ["RATI-100298", "RATI-100333"],
    totalOrders: 2,
    totalSpent: 8450,
    lastOrderDate: "2026-10-18",
    tag: "Repeat",
  },
  {
    id: "c-3",
    name: "Priya Patel",
    phone: "+91 97600 45678",
    email: "priya.p@email.com",
    city: "Bangalore",
    state: "Karnataka",
    orderIds: ["RATI-100312"],
    totalOrders: 1,
    totalSpent: 2340,
    lastOrderDate: "2026-10-15",
    tag: "New",
  },
  {
    id: "c-4",
    name: "Sanjay Kumar",
    phone: "+91 98200 56789",
    email: "sanjay.k@email.com",
    city: "Delhi",
    state: "Delhi",
    orderIds: ["RATI-100356"],
    totalOrders: 1,
    totalSpent: 4560,
    lastOrderDate: "2026-10-12",
    tag: "New",
  },
  {
    id: "c-5",
    name: "Kavita Singh",
    phone: "+91 96500 67890",
    email: "kavita.s@email.com",
    city: "Chennai",
    state: "Tamil Nadu",
    orderIds: ["RATI-100378"],
    totalOrders: 1,
    totalSpent: 3210,
    lastOrderDate: "2026-10-10",
    tag: "New",
  },
  {
    id: "c-6",
    name: "Vikram Reddy",
    phone: "+91 95400 78901",
    email: "vikram.r@email.com",
    city: "Hyderabad",
    state: "Telangana",
    orderIds: ["RATI-100245", "RATI-100299"],
    totalOrders: 2,
    totalSpent: 7890,
    lastOrderDate: "2026-10-19",
    tag: "Repeat",
  },
  {
    id: "c-7",
    name: "Anjali Desai",
    phone: "+91 94300 89012",
    email: "anjali.d@email.com",
    city: "Kolkata",
    state: "West Bengal",
    orderIds: ["RATI-100321"],
    totalOrders: 1,
    totalSpent: 1890,
    lastOrderDate: "2026-10-08",
    tag: "New",
  },
  {
    id: "c-8",
    name: "Suresh Iyer",
    phone: "+91 93200 90123",
    email: "suresh.i@email.com",
    city: "Pune",
    state: "Maharashtra",
    orderIds: ["RATI-100367", "RATI-100401", "RATI-100432"],
    totalOrders: 3,
    totalSpent: 15620,
    lastOrderDate: "2026-10-21",
    tag: "Repeat",
  },
  {
    id: "c-9",
    name: "Pooja Menon",
    phone: "+91 92100 01234",
    email: "pooja.m@email.com",
    city: "Ahmedabad",
    state: "Gujarat",
    orderIds: ["RATI-100388"],
    totalOrders: 1,
    totalSpent: 2950,
    lastOrderDate: "2026-10-05",
    tag: "New",
  },
  {
    id: "c-10",
    name: "Ravina Joshi",
    phone: "+91 91000 12345",
    email: "ravina.j@email.com",
    city: "Jaipur",
    state: "Rajasthan",
    orderIds: ["RATI-100315"],
    totalOrders: 1,
    totalSpent: 1670,
    lastOrderDate: "2026-10-02",
    tag: "New",
  },
];

// Derive from orders - this ensures consistency
export function getCustomersFromOrders(orders: any[]): Customer[] {
  const orderMap = new Map<string, Customer>();
  
  orders.forEach(order => {
    const customerKey = order.customer.name + "|" + order.customer.phone;
    if (!orderMap.has(customerKey)) {
      orderMap.set(customerKey, {
        id: `c-${order.id}`,
        name: order.customer.name,
        phone: order.customer.phone,
        email: order.customer.email,
        city: order.city,
        state: order.state,
        orderIds: [order.id],
        totalOrders: 1,
        totalSpent: order.amount,
        lastOrderDate: order.createdAt,
        tag: "New",
      });
    } else {
      const existing = orderMap.get(customerKey)!;
      existing.orderIds.push(order.id);
      existing.totalOrders++;
      existing.totalSpent += order.amount;
      if (new Date(order.createdAt) > new Date(existing.lastOrderDate)) {
        existing.lastOrderDate = order.createdAt;
      }
      // Tag as Repeat from second order
      if (existing.totalOrders >= 2) {
        existing.tag = "Repeat";
      }
    }
  });
  
  return Array.from(orderMap.values());
}
