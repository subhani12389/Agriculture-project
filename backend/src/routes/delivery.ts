import { Router, Request, Response } from "express";
import { ordersStore } from "./orders";

export interface DeliveryAgent {
  id: string;
  name: string;
  phone: string;
  vehicleType: "Motorcycle with Insulated Milk Bags" | "EV Milk Van" | "Bicycle";
  assignedZone: string;
  activeStatus: "Available" | "On Delivery Route" | "Offline";
  totalDeliveriesCompleted: number;
  rating: number;
}

export const agentsStore: DeliveryAgent[] = [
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

const router = Router();

// GET delivery agents
router.get("/agents", (req: Request, res: Response) => {
  res.json({ success: true, count: agentsStore.length, data: agentsStore });
});

// GET delivery tasks for specific agent
router.get("/tasks/:agentId", (req: Request, res: Response) => {
  const agentId = req.params.agentId;
  const agentTasks = ordersStore.filter((o) => o.deliveryAgentId === agentId || (!o.deliveryAgentId && agentId === "agent-1"));
  
  const stats = {
    totalAssigned: agentTasks.length,
    pending: agentTasks.filter((t) => t.status === "Confirmed" || t.status === "Pending").length,
    outForDelivery: agentTasks.filter((t) => t.status === "Out for Delivery").length,
    completed: agentTasks.filter((t) => t.status === "Delivered").length,
    totalLitersToDeliver: agentTasks.reduce((sum, t) => sum + t.quantityLiters, 0),
  };

  res.json({ success: true, agentId, stats, tasks: agentTasks });
});

// POST delivery checkpoint update
router.post("/update-status", (req: Request, res: Response) => {
  const { orderId, status, notes } = req.body;
  const index = ordersStore.findIndex((o) => o.id === orderId);

  if (index === -1) {
    return res.status(404).json({ success: false, error: "Delivery order not found." });
  }

  ordersStore[index].status = status;
  ordersStore[index].updatedAt = new Date().toISOString();
  if (notes) {
    ordersStore[index].deliveryNotes = notes;
  }

  res.json({ success: true, message: `Delivery order ${orderId} updated to ${status}`, data: ordersStore[index] });
});

export default router;
