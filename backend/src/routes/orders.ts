import { Router, Request, Response } from "express";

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

export const ordersStore: OrderItem[] = [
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
    deliveryNotes: "Leave near front door box.",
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
    farmerName: "Sardar Gurpreet Singh",
    farmName: "Pure Bovine Organics",
    deliveryAgentId: "agent-1",
    deliveryAgentName: "Ramesh Singh",
    quantityLiters: 3,
    frequency: "One-time",
    deliverySlot: "Morning (06:00 AM - 08:00 AM)",
    status: "Delivered",
    paymentStatus: "Paid",
    totalPrice: 255,
    deliveryNotes: "Ring doorbell twice.",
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

const router = Router();

// GET orders
router.get("/", (req: Request, res: Response) => {
  const { consumerId, farmerId, deliveryAgentId, status } = req.query;
  let filtered = [...ordersStore];

  if (consumerId && typeof consumerId === "string") {
    filtered = filtered.filter((o) => o.consumerId === consumerId);
  }
  if (farmerId && typeof farmerId === "string") {
    filtered = filtered.filter((o) => o.farmerId === farmerId);
  }
  if (deliveryAgentId && typeof deliveryAgentId === "string") {
    filtered = filtered.filter((o) => o.deliveryAgentId === deliveryAgentId);
  }
  if (status && typeof status === "string") {
    filtered = filtered.filter((o) => o.status.toLowerCase() === status.toLowerCase());
  }

  res.json({ success: true, count: filtered.length, data: filtered });
});

// GET single order
router.get("/:id", (req: Request, res: Response) => {
  const order = ordersStore.find((o) => o.id === req.params.id || o.orderNumber === req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, error: "Order not found" });
  }
  res.json({ success: true, data: order });
});

// POST create order
router.post("/", (req: Request, res: Response) => {
  const {
    consumerId,
    consumerName,
    consumerPhone,
    deliveryAddress,
    productId,
    productName,
    farmerId,
    farmerName,
    farmName,
    quantityLiters,
    frequency,
    deliverySlot,
    totalPrice,
    deliveryNotes,
  } = req.body;

  if (!consumerId || !productId || !quantityLiters || !deliveryAddress) {
    return res.status(400).json({ success: false, error: "Missing required order details." });
  }

  const orderNum = `HM-2026-${Math.floor(8000 + Math.random() * 1000)}`;
  const newOrder: OrderItem = {
    id: `ord-${Date.now()}`,
    orderNumber: orderNum,
    consumerId,
    consumerName: consumerName || "Consumer",
    consumerPhone: consumerPhone || "+91 99999 88888",
    deliveryAddress,
    productId,
    productName: productName || "Fresh Milk",
    farmerId: farmerId || "farmer-1",
    farmerName: farmerName || "Rajesh Kumar",
    farmName: farmName || "Green Pastures Dairy Farm",
    deliveryAgentId: "agent-1",
    deliveryAgentName: "Ramesh Singh",
    quantityLiters: Number(quantityLiters),
    frequency: frequency || "One-time",
    deliverySlot: deliverySlot || "Morning (06:00 AM - 08:00 AM)",
    status: "Confirmed",
    paymentStatus: "Paid",
    totalPrice: Number(totalPrice),
    deliveryNotes: deliveryNotes || "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  ordersStore.unshift(newOrder);
  res.status(201).json({ success: true, data: newOrder });
});

// PUT update status
router.put("/:id/status", (req: Request, res: Response) => {
  const { status } = req.body;
  const index = ordersStore.findIndex((o) => o.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, error: "Order not found" });
  }

  if (!["Pending", "Confirmed", "Out for Delivery", "Delivered", "Cancelled"].includes(status)) {
    return res.status(400).json({ success: false, error: "Invalid status value." });
  }

  ordersStore[index].status = status;
  ordersStore[index].updatedAt = new Date().toISOString();

  res.json({ success: true, data: ordersStore[index] });
});

// PUT assign delivery agent
router.put("/:id/assign", (req: Request, res: Response) => {
  const { deliveryAgentId, deliveryAgentName } = req.body;
  const index = ordersStore.findIndex((o) => o.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, error: "Order not found" });
  }

  ordersStore[index].deliveryAgentId = deliveryAgentId;
  ordersStore[index].deliveryAgentName = deliveryAgentName || "Assigned Agent";
  ordersStore[index].updatedAt = new Date().toISOString();

  res.json({ success: true, data: ordersStore[index] });
});

export default router;
