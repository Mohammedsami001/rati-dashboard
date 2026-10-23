import type { Brand } from "@/types";

export const brand: Brand = {
  id: "aarav-naturals",
  name: "Aarav Naturals",
  tagline: "Natural skin and hair care, crafted in Pune",
  city: "Pune",
  state: "Maharashtra",
  pincode: "411037",
  pickupAddresses: [
    {
      id: "wh-1",
      label: "Main Warehouse",
      house: "S.No. 14, MIDC, Chakan",
      landmark: "Near Tata Motors Gate",
      city: "Pune",
      state: "Maharashtra",
      pincode: "410506",
      isDefault: true,
    },
    {
      id: "wh-2",
      label: "City Store",
      house: "Shop 12, Phoenix Marketcity",
      landmark: "Near HyperCity",
      city: "Pune",
      state: "Maharashtra",
      pincode: "411026",
      isDefault: false,
    },
  ],
};
