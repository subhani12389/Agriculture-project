export interface MilkProduct {
  id: string;
  farmerId: string;
  farmerName: string;
  farmName: string;
  location: string;
  milkType: "Pure Cow Milk" | "Buffalo Milk" | "A2 Desi Cow Milk" | "Organic Raw Milk" | "Goat Milk" | "Skimmed Milk";
  fatPercentage: number;
  pricePerLiter: number;
  availableLiters: number;
  packaging: "Glass Bottle" | "Eco Pouch" | "Can";
  morningDispatch: string;
  eveningDispatch: string;
  organic: boolean;
  rating: number;
  imageUrl: string;
  status: "available" | "sold_out" | "paused";
  createdAt: string;
}

export interface OrderItem {
  id: string;
  orderNumber: string;
  consumerId: string;
  consumerName: string;
  consumerPhone: string;
  deliveryAddress: string;
  productId: string;
  productName: string;
  farmerId: string;
  farmerName: string;
  farmName: string;
  deliveryAgentId?: string;
  deliveryAgentName?: string;
  quantityLiters: number;
  frequency: "One-time" | "Daily Subscription" | "Alternate Days" | "Weekly";
  deliverySlot: "Morning (06:00 AM - 08:00 AM)" | "Evening (05:00 PM - 07:00 PM)";
  status: "Pending" | "Confirmed" | "Out for Delivery" | "Delivered" | "Cancelled";
  paymentStatus: "Paid" | "Pending" | "Cash on Delivery";
  totalPrice: number;
  deliveryNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DeliveryAgent {
  id: string;
  name: string;
  phone: string;
  vehicleType: string;
  assignedZone: string;
  activeStatus: "Available" | "On Delivery Route" | "Offline";
  totalDeliveriesCompleted: number;
  rating: number;
}

export const INITIAL_PRODUCTS: MilkProduct[] = [
  {
    id: "milk-101",
    farmerId: "farmer-1",
    farmerName: "Rajesh Kumar",
    farmName: "Green Pastures Dairy Farm",
    location: "Kharar, Punjab",
    milkType: "A2 Desi Cow Milk",
    fatPercentage: 4.8,
    pricePerLiter: 75,
    availableLiters: 150,
    packaging: "Glass Bottle",
    morningDispatch: "06:00 AM",
    eveningDispatch: "05:30 PM",
    organic: true,
    rating: 4.9,
    imageUrl: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80",
    status: "available",
    createdAt: new Date().toISOString(),
  },
  {
    id: "milk-102",
    farmerId: "farmer-2",
    farmerName: "Gurpreet Singh",
    farmName: "Pure Bovine Organics",
    location: "Ludhiana, Punjab",
    milkType: "Buffalo Milk",
    fatPercentage: 7.2,
    pricePerLiter: 85,
    availableLiters: 200,
    packaging: "Eco Pouch",
    morningDispatch: "05:45 AM",
    eveningDispatch: "06:00 PM",
    organic: false,
    rating: 4.8,
    imageUrl: "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=600&q=80",
    status: "available",
    createdAt: new Date().toISOString(),
  },
  {
    id: "milk-103",
    farmerId: "farmer-1",
    farmerName: "Rajesh Kumar",
    farmName: "Green Pastures Dairy Farm",
    location: "Kharar, Punjab",
    milkType: "Pure Cow Milk",
    fatPercentage: 4.0,
    pricePerLiter: 65,
    availableLiters: 120,
    packaging: "Glass Bottle",
    morningDispatch: "06:15 AM",
    eveningDispatch: "05:45 PM",
    organic: true,
    rating: 4.7,
    imageUrl: "https://images.unsplash.com/photo-1528750997573-59b89d66f4f7?auto=format&fit=crop&w=600&q=80",
    status: "available",
    createdAt: new Date().toISOString(),
  },
  {
    id: "milk-104",
    farmerId: "farmer-3",
    farmerName: "Anita Sharma",
    farmName: "Sunrise Agro & Dairy",
    location: "Ambala, Haryana",
    milkType: "Organic Raw Milk",
    fatPercentage: 4.5,
    pricePerLiter: 90,
    availableLiters: 80,
    packaging: "Glass Bottle",
    morningDispatch: "06:00 AM",
    eveningDispatch: "05:00 PM",
    organic: true,
    rating: 5.0,
    imageUrl: "https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=600&q=80",
    status: "available",
    createdAt: new Date().toISOString(),
  }
];

export const INITIAL_ORDERS: OrderItem[] = [
  {
    id: "ord-8001",
    orderNumber: "HM-2026-8001",
    consumerId: "consumer-1",
    consumerName: "Vikram Malhotra",
    consumerPhone: "+91 98765 43210",
    deliveryAddress: "House No 402, Green Avenue, Sector 70, Mohali",
    productId: "milk-101",
    productName: "A2 Desi Cow Milk (Glass Bottle)",
    farmerId: "farmer-1",
    farmerName: "Rajesh Kumar",
    farmName: "Green Pastures Dairy Farm",
    deliveryAgentId: "agent-1",
    deliveryAgentName: "Ramesh Singh",
    quantityLiters: 2,
    frequency: "Daily Subscription",
    deliverySlot: "Morning (06:00 AM - 08:00 AM)",
    status: "Out for Delivery",
    paymentStatus: "Paid",
    totalPrice: 150,
    deliveryNotes: "Leave near door entry box.",
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "ord-8002",
    orderNumber: "HM-2026-8002",
    consumerId: "consumer-2",
    consumerName: "Priya Sharma",
    consumerPhone: "+91 98123 98765",
    deliveryAddress: "Villa 12, Rosewood Estates, Kharar",
    productId: "milk-102",
    productName: "Buffalo Milk (Eco Pouch)",
    farmerId: "farmer-2",
    farmerName: "Gurpreet Singh",
    farmName: "Pure Bovine Organics",
    deliveryAgentId: "agent-1",
    deliveryAgentName: "Ramesh Singh",
    quantityLiters: 3,
    frequency: "One-time",
    deliverySlot: "Morning (06:00 AM - 08:00 AM)",
    status: "Delivered",
    paymentStatus: "Paid",
    totalPrice: 255,
    deliveryNotes: "Ring bell twice.",
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: "ord-8003",
    orderNumber: "HM-2026-8003",
    consumerId: "consumer-1",
    consumerName: "Vikram Malhotra",
    consumerPhone: "+91 98765 43210",
    deliveryAddress: "House No 402, Green Avenue, Sector 70, Mohali",
    productId: "milk-104",
    productName: "Organic Raw Milk (Glass Bottle)",
    farmerId: "farmer-3",
    farmerName: "Anita Sharma",
    farmName: "Sunrise Agro & Dairy",
    deliveryAgentId: "agent-2",
    deliveryAgentName: "Karan Verma",
    quantityLiters: 1,
    frequency: "Alternate Days",
    deliverySlot: "Evening (05:00 PM - 07:00 PM)",
    status: "Confirmed",
    paymentStatus: "Paid",
    totalPrice: 90,
    deliveryNotes: "Place on porch bench.",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
];

export const INITIAL_AGENTS: DeliveryAgent[] = [
  {
    id: "agent-1",
    name: "Ramesh Singh",
    phone: "+91 97654 32109",
    vehicleType: "Motorcycle with Insulated Milk Bags",
    assignedZone: "Kharar & Sector 70 Mohali",
    activeStatus: "On Delivery Route",
    totalDeliveriesCompleted: 420,
    rating: 4.9,
  },
  {
    id: "agent-2",
    name: "Karan Verma",
    phone: "+91 98456 12345",
    vehicleType: "EV Milk Van",
    assignedZone: "Ambala City North",
    activeStatus: "Available",
    totalDeliveriesCompleted: 310,
    rating: 4.8,
  },
  {
    id: "agent-3",
    name: "Sunil Dutt",
    phone: "+91 99123 44556",
    vehicleType: "Motorcycle with Insulated Milk Bags",
    assignedZone: "Ludhiana Model Town",
    activeStatus: "Available",
    totalDeliveriesCompleted: 185,
    rating: 4.7,
  }
];

// Helper functions for browser persistence
const PRODUCTS_KEY = "healthymilk_products_v1";
const ORDERS_KEY = "healthymilk_orders_v1";
const AGENTS_KEY = "healthymilk_agents_v1";

export function getStoredProducts(): MilkProduct[] {
  if (typeof window === "undefined") return INITIAL_PRODUCTS;
  try {
    const raw = localStorage.getItem(PRODUCTS_KEY);
    if (!raw) {
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(INITIAL_PRODUCTS));
      return INITIAL_PRODUCTS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_PRODUCTS;
  }
}

export function saveStoredProducts(products: MilkProduct[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

export function getStoredOrders(): OrderItem[] {
  if (typeof window === "undefined") return INITIAL_ORDERS;
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (!raw) {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(INITIAL_ORDERS));
      return INITIAL_ORDERS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_ORDERS;
  }
}

export function saveStoredOrders(orders: OrderItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

export function getStoredAgents(): DeliveryAgent[] {
  if (typeof window === "undefined") return INITIAL_AGENTS;
  try {
    const raw = localStorage.getItem(AGENTS_KEY);
    if (!raw) {
      localStorage.setItem(AGENTS_KEY, JSON.stringify(INITIAL_AGENTS));
      return INITIAL_AGENTS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_AGENTS;
  }
}
