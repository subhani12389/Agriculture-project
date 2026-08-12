import { Router, Request, Response } from "express";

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

// In-memory product store for development & Express API
export const milkProductsStore: MilkProduct[] = [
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
    farmerName: "Sardar Gurpreet Singh",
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

const router = Router();

// GET all milk products
router.get("/", (req: Request, res: Response) => {
  const { type, organic, farmerId } = req.query;
  let filtered = [...milkProductsStore];

  if (type && typeof type === "string") {
    filtered = filtered.filter((p) => p.milkType.toLowerCase().includes(type.toLowerCase()));
  }
  if (organic === "true") {
    filtered = filtered.filter((p) => p.organic);
  }
  if (farmerId && typeof farmerId === "string") {
    filtered = filtered.filter((p) => p.farmerId === farmerId);
  }

  res.json({ success: true, count: filtered.length, data: filtered });
});

// GET product by ID
router.get("/:id", (req: Request, res: Response) => {
  const product = milkProductsStore.find((p) => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, error: "Milk product not found" });
  }
  res.json({ success: true, data: product });
});

// POST new milk product (Farmer)
router.post("/", (req: Request, res: Response) => {
  const {
    farmerId,
    farmerName,
    farmName,
    location,
    milkType,
    fatPercentage,
    pricePerLiter,
    availableLiters,
    packaging,
    morningDispatch,
    eveningDispatch,
    organic,
    imageUrl,
  } = req.body;

  if (!farmerId || !milkType || !pricePerLiter || !availableLiters) {
    return res.status(400).json({ success: false, error: "Missing required milk product fields." });
  }

  const newProduct: MilkProduct = {
    id: `milk-${Date.now()}`,
    farmerId: farmerId || "farmer-1",
    farmerName: farmerName || "Rajesh Kumar",
    farmName: farmName || "Green Pastures Dairy Farm",
    location: location || "Kharar, Punjab",
    milkType,
    fatPercentage: Number(fatPercentage) || 4.5,
    pricePerLiter: Number(pricePerLiter),
    availableLiters: Number(availableLiters),
    packaging: packaging || "Glass Bottle",
    morningDispatch: morningDispatch || "06:00 AM",
    eveningDispatch: eveningDispatch || "05:30 PM",
    organic: Boolean(organic),
    rating: 5.0,
    imageUrl: imageUrl || "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80",
    status: "available",
    createdAt: new Date().toISOString(),
  };

  milkProductsStore.unshift(newProduct);
  res.status(201).json({ success: true, data: newProduct });
});

// PUT update milk product stock or details
router.put("/:id", (req: Request, res: Response) => {
  const index = milkProductsStore.findIndex((p) => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, error: "Milk product not found" });
  }

  milkProductsStore[index] = {
    ...milkProductsStore[index],
    ...req.body,
  };

  res.json({ success: true, data: milkProductsStore[index] });
});

// DELETE milk product
router.delete("/:id", (req: Request, res: Response) => {
  const index = milkProductsStore.findIndex((p) => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, error: "Milk product not found" });
  }
  const deleted = milkProductsStore.splice(index, 1);
  res.json({ success: true, data: deleted[0] });
});

export default router;
