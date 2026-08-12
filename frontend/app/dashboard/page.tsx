"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Milk,
  Tractor,
  ShoppingBag,
  Truck,
  Plus,
  CheckCircle2,
  Clock,
  MapPin,
  Star,
  User,
  LogOut,
  Calendar,
  DollarSign,
  TrendingUp,
  X,
  Droplets,
  AlertCircle,
  Check,
  RefreshCw,
  Phone,
  ArrowRight,
  Filter,
  Loader2
} from "lucide-react";

import {
  MilkProduct,
  OrderItem,
  DeliveryAgent,
  getStoredProducts,
  saveStoredProducts,
  getStoredOrders,
  saveStoredOrders,
  getStoredAgents
} from "@/lib/milkData";

function DashboardContent() {
  const searchParams = useSearchParams();
  const initialRole = (searchParams.get("role") as "consumer" | "farmer" | "delivery_agent") || "consumer";

  const [activeRole, setActiveRole] = useState<"consumer" | "farmer" | "delivery_agent">(initialRole);
  const [products, setProducts] = useState<MilkProduct[]>([]);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [agents, setAgents] = useState<DeliveryAgent[]>([]);

  // Modals state
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [selectedProductForOrder, setSelectedProductForOrder] = useState<MilkProduct | null>(null);

  // New Product Form State
  const [newMilkType, setNewMilkType] = useState<MilkProduct["milkType"]>("A2 Desi Cow Milk");
  const [newFatPct, setNewFatPct] = useState(4.8);
  const [newPrice, setNewPrice] = useState(75);
  const [newStock, setNewStock] = useState(100);
  const [newPackaging, setNewPackaging] = useState<MilkProduct["packaging"]>("Glass Bottle");
  const [newOrganic, setNewOrganic] = useState(true);

  // New Order Form State
  const [orderQty, setOrderQty] = useState(2);
  const [orderFrequency, setOrderFrequency] = useState<OrderItem["frequency"]>("Daily Subscription");
  const [orderSlot, setOrderSlot] = useState<OrderItem["deliverySlot"]>("Morning (06:00 AM - 08:00 AM)");
  const [orderAddress, setOrderAddress] = useState("House No 402, Green Avenue, Sector 70, Mohali");
  const [orderNotes, setOrderNotes] = useState("Leave in milk box at front porch.");

  // Filter state for Marketplace
  const [milkFilter, setMilkFilter] = useState<string>("all");

  useEffect(() => {
    setProducts(getStoredProducts());
    setOrders(getStoredOrders());
    setAgents(getStoredAgents());
  }, []);

  const updateRole = (role: "consumer" | "farmer" | "delivery_agent") => {
    setActiveRole(role);
  };

  // Farmer: Add Product
  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const newProd: MilkProduct = {
      id: `milk-${Date.now()}`,
      farmerId: "farmer-1",
      farmerName: "Rajesh Kumar",
      farmName: "Green Pastures Dairy Farm",
      location: "Kharar, Punjab",
      milkType: newMilkType,
      fatPercentage: Number(newFatPct),
      pricePerLiter: Number(newPrice),
      availableLiters: Number(newStock),
      packaging: newPackaging,
      morningDispatch: "06:00 AM",
      eveningDispatch: "05:30 PM",
      organic: newOrganic,
      rating: 5.0,
      imageUrl: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80",
      status: "available",
      createdAt: new Date().toISOString(),
    };

    const updated = [newProd, ...products];
    setProducts(updated);
    saveStoredProducts(updated);
    setShowAddProductModal(false);
  };

  // Consumer: Place Order / Subscription
  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductForOrder) return;

    const totalPrice = selectedProductForOrder.pricePerLiter * orderQty;
    const newOrd: OrderItem = {
      id: `ord-${Date.now()}`,
      orderNumber: `HM-2026-${Math.floor(8000 + Math.random() * 1000)}`,
      consumerId: "consumer-1",
      consumerName: "Vikram Malhotra",
      consumerPhone: "+91 98765 43210",
      deliveryAddress: orderAddress,
      productId: selectedProductForOrder.id,
      productName: `${selectedProductForOrder.milkType} (${selectedProductForOrder.packaging})`,
      farmerId: selectedProductForOrder.farmerId,
      farmerName: selectedProductForOrder.farmerName,
      farmName: selectedProductForOrder.farmName,
      deliveryAgentId: "agent-1",
      deliveryAgentName: "Ramesh Singh",
      quantityLiters: Number(orderQty),
      frequency: orderFrequency,
      deliverySlot: orderSlot,
      status: "Confirmed",
      paymentStatus: "Paid",
      totalPrice: totalPrice,
      deliveryNotes: orderNotes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updatedOrders = [newOrd, ...orders];
    setOrders(updatedOrders);
    saveStoredOrders(updatedOrders);
    setShowOrderModal(false);
  };

  // Update Status helper
  const handleUpdateOrderStatus = (orderId: string, newStatus: OrderItem["status"]) => {
    const updated = orders.map((o) => {
      if (o.id === orderId) {
        return { ...o, status: newStatus, updatedAt: new Date().toISOString() };
      }
      return o;
    });
    setOrders(updated);
    saveStoredOrders(updated);
  };

  // Farmer: Assign Agent
  const handleAssignAgent = (orderId: string, agentId: string) => {
    const agent = agents.find((a) => a.id === agentId);
    const updated = orders.map((o) => {
      if (o.id === orderId) {
        return {
          ...o,
          deliveryAgentId: agentId,
          deliveryAgentName: agent ? agent.name : "Assigned Rider",
          updatedAt: new Date().toISOString(),
        };
      }
      return o;
    });
    setOrders(updated);
    saveStoredOrders(updated);
  };

  // Filtered Products for Consumer
  const filteredProducts = products.filter((p) => {
    if (milkFilter === "all") return true;
    if (milkFilter === "organic") return p.organic;
    return p.milkType.toLowerCase().includes(milkFilter.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500 selection:text-white">
      {/* Top Navbar with Role Switcher */}
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-xl border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl group-hover:scale-105 transition-all">
              <Milk className="h-7 w-7 text-emerald-400" />
            </div>
            <div>
              <div className="font-extrabold text-xl text-white tracking-tight">HealthyMilk</div>
              <div className="text-[10px] uppercase font-bold tracking-widest text-emerald-400 -mt-1">
                Unified Portal
              </div>
            </div>
          </Link>

          {/* Interactive Role Switcher Tabs */}
          <div className="flex bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
            <button
              onClick={() => updateRole("consumer")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
                activeRole === "consumer"
                  ? "bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Consumer Portal</span>
            </button>
            <button
              onClick={() => updateRole("farmer")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
                activeRole === "farmer"
                  ? "bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Tractor className="h-4 w-4" />
              <span className="hidden sm:inline">Farmer Portal</span>
            </button>
            <button
              onClick={() => updateRole("delivery_agent")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
                activeRole === "delivery_agent"
                  ? "bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Truck className="h-4 w-4" />
              <span className="hidden sm:inline">Delivery Agent</span>
            </button>
          </div>

          {/* User Profile Badge */}
          <div className="flex items-center space-x-3">
            <div className="hidden md:flex flex-col text-right text-xs">
              <span className="font-bold text-white">
                {activeRole === "consumer"
                  ? "Vikram Malhotra"
                  : activeRole === "farmer"
                  ? "Rajesh Kumar (Farmer)"
                  : "Ramesh Singh (Rider)"}
              </span>
              <span className="text-[10px] text-slate-400">
                {activeRole === "consumer"
                  ? "Consumer • Mohali Sector 70"
                  : activeRole === "farmer"
                  ? "Green Pastures Farm"
                  : "Zone: Kharar & Mohali"}
              </span>
            </div>
            <Link
              href="/"
              className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-colors"
              title="Exit Dashboard"
            >
              <LogOut className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Portal Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* ======================================================== */}
        {/* CONSUMER PORTAL VIEW                                    */}
        {/* ======================================================== */}
        {activeRole === "consumer" && (
          <div className="space-y-8">
            {/* Header Banner */}
            <div className="flex flex-col md:flex-row md:items-center justify-between bg-gradient-to-r from-emerald-950/60 via-slate-900 to-slate-900 border border-emerald-500/30 rounded-3xl p-6 sm:p-8">
              <div>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest flex items-center">
                  <ShoppingBag className="h-4 w-4 mr-1.5" /> Consumer Portal
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                  Fresh Farm Milk Marketplace & Subscriptions
                </h1>
                <p className="text-slate-400 text-xs sm:text-sm mt-1">
                  Manage your morning & evening dairy subscriptions or order unadulterated milk directly from local farms.
                </p>
              </div>
              <div className="mt-4 md:mt-0 flex gap-3">
                <a
                  href="#active-orders"
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs rounded-xl border border-slate-700 transition-all flex items-center"
                >
                  <Clock className="h-4 w-4 mr-1.5 text-emerald-400" />
                  My Orders & Subscriptions ({orders.filter((o) => o.consumerId === "consumer-1").length})
                </a>
              </div>
            </div>

            {/* Consumer Key Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="flex justify-between items-center text-slate-400 text-xs font-medium">
                  <span>Active Subscriptions</span>
                  <RefreshCw className="h-4 w-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-extrabold text-white mt-2">
                  {orders.filter((o) => o.consumerId === "consumer-1" && o.frequency.includes("Subscription")).length} Active
                </div>
                <div className="text-[11px] text-emerald-400 mt-1">Daily Sunrise Delivery</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="flex justify-between items-center text-slate-400 text-xs font-medium">
                  <span>Daily Quantity</span>
                  <Droplets className="h-4 w-4 text-teal-400" />
                </div>
                <div className="text-2xl font-extrabold text-white mt-2">
                  {orders.reduce((sum, o) => (o.consumerId === "consumer-1" ? sum + o.quantityLiters : sum), 0)} Liters
                </div>
                <div className="text-[11px] text-slate-400 mt-1">Chilled @ 4°C</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="flex justify-between items-center text-slate-400 text-xs font-medium">
                  <span>Today's Status</span>
                  <Truck className="h-4 w-4 text-cyan-400" />
                </div>
                <div className="text-xl font-extrabold text-emerald-400 mt-2">Out for Delivery</div>
                <div className="text-[11px] text-slate-400 mt-1">ETA: 06:30 AM</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="flex justify-between items-center text-slate-400 text-xs font-medium">
                  <span>Total Spent</span>
                  <DollarSign className="h-4 w-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-extrabold text-white mt-2">
                  ₹{orders.reduce((sum, o) => (o.consumerId === "consumer-1" ? sum + o.totalPrice : sum), 0)}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">Prepaid Online</div>
              </div>
            </div>

            {/* Milk Marketplace Section */}
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-white">Available Fresh Milk Batches</h2>
                  <p className="text-xs text-slate-400">Order one-time or schedule recurring deliveries</p>
                </div>

                {/* Filters */}
                <div className="flex items-center space-x-2 overflow-x-auto pb-1 sm:pb-0">
                  <Filter className="h-4 w-4 text-slate-400 shrink-0" />
                  <button
                    onClick={() => setMilkFilter("all")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                      milkFilter === "all" ? "bg-emerald-500 text-slate-950" : "bg-slate-900 text-slate-400 hover:text-white"
                    }`}
                  >
                    All Types
                  </button>
                  <button
                    onClick={() => setMilkFilter("A2")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                      milkFilter === "A2" ? "bg-emerald-500 text-slate-950" : "bg-slate-900 text-slate-400 hover:text-white"
                    }`}
                  >
                    A2 Desi Cow
                  </button>
                  <button
                    onClick={() => setMilkFilter("Buffalo")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                      milkFilter === "Buffalo" ? "bg-emerald-500 text-slate-950" : "bg-slate-900 text-slate-400 hover:text-white"
                    }`}
                  >
                    Buffalo Milk
                  </button>
                  <button
                    onClick={() => setMilkFilter("organic")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                      milkFilter === "organic" ? "bg-emerald-500 text-slate-950" : "bg-slate-900 text-slate-400 hover:text-white"
                    }`}
                  >
                    Organic Only
                  </button>
                </div>
              </div>

              {/* Product Grid */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((prod) => (
                  <div
                    key={prod.id}
                    className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden hover:border-emerald-500/50 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-48">
                        <img src={prod.imageUrl} alt={prod.milkType} className="w-full h-full object-cover" />
                        <div className="absolute top-3 left-3 flex gap-2">
                          {prod.organic && (
                            <span className="bg-emerald-500 text-slate-950 font-extrabold text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider">
                              100% Organic
                            </span>
                          )}
                          <span className="bg-slate-950/80 backdrop-blur-md text-white font-bold text-[10px] px-2.5 py-1 rounded-full">
                            {prod.fatPercentage}% Fat
                          </span>
                        </div>
                      </div>

                      <div className="p-6">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="text-lg font-bold text-white">{prod.milkType}</h3>
                            <p className="text-xs text-slate-400 flex items-center mt-1">
                              <Tractor className="h-3.5 w-3.5 mr-1 text-slate-500" /> {prod.farmName} ({prod.farmerName})
                            </p>
                          </div>
                          <span className="text-xs font-bold text-emerald-400 flex items-center bg-emerald-500/10 px-2.5 py-1 rounded-lg">
                            <Star className="h-3.5 w-3.5 mr-1 fill-emerald-400" /> {prod.rating}
                          </span>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-800 space-y-1 text-xs text-slate-400">
                          <div className="flex justify-between">
                            <span>Packaging:</span>
                            <strong className="text-slate-200">{prod.packaging}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span>Daily Supply:</span>
                            <strong className="text-emerald-400">{prod.availableLiters} Liters left today</strong>
                          </div>
                          <div className="flex justify-between">
                            <span>Morning Dispatch:</span>
                            <strong className="text-slate-200">{prod.morningDispatch}</strong>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 pt-0">
                      <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                        <div>
                          <span className="text-2xl font-black text-white">₹{prod.pricePerLiter}</span>
                          <span className="text-xs text-slate-400"> / Liter</span>
                        </div>
                        <button
                          onClick={() => {
                            setSelectedProductForOrder(prod);
                            setShowOrderModal(true);
                          }}
                          className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center space-x-1.5"
                        >
                          <Plus className="h-4 w-4" />
                          <span>Subscribe / Order</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Active Orders & Subscription Section */}
            <div id="active-orders" className="space-y-6 pt-6 border-t border-slate-800">
              <h2 className="text-xl font-bold text-white flex items-center">
                <Clock className="h-5 w-5 mr-2 text-emerald-400" />
                My Active Orders & Delivery Progress
              </h2>

              <div className="space-y-4">
                {orders.filter((o) => o.consumerId === "consumer-1").map((ord) => (
                  <div
                    key={ord.id}
                    className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 hover:border-slate-700 transition-all"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
                      <div>
                        <span className="text-xs font-mono text-emerald-400 font-bold">{ord.orderNumber}</span>
                        <h3 className="text-base font-bold text-white">{ord.productName}</h3>
                        <p className="text-xs text-slate-400">
                          {ord.farmName} • Quantity: <strong className="text-white">{ord.quantityLiters} Liters</strong> ({ord.frequency})
                        </p>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="text-xs font-bold text-slate-300">Total: ₹{ord.totalPrice}</span>
                        <span
                          className={`text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider ${
                            ord.status === "Delivered"
                              ? "bg-emerald-500/20 text-emerald-400"
                              : ord.status === "Out for Delivery"
                              ? "bg-cyan-500/20 text-cyan-300 animate-pulse"
                              : "bg-slate-800 text-slate-300"
                          }`}
                        >
                          {ord.status}
                        </span>
                      </div>
                    </div>

                    {/* Delivery Stepper Tracker */}
                    <div>
                      <div className="text-xs font-medium text-slate-400 mb-2 flex justify-between">
                        <span>Delivery Dispatch Tracker</span>
                        <span>Slot: {ord.deliverySlot}</span>
                      </div>
                      <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-bold">
                        <div
                          className={`p-2 rounded-xl border ${
                            ["Confirmed", "Packed", "Out for Delivery", "Delivered"].includes(ord.status)
                              ? "bg-emerald-500/10 border-emerald-500 text-emerald-400"
                              : "bg-slate-950 border-slate-800 text-slate-500"
                          }`}
                        >
                          1. Confirmed
                        </div>
                        <div
                          className={`p-2 rounded-xl border ${
                            ["Packed", "Out for Delivery", "Delivered"].includes(ord.status)
                              ? "bg-emerald-500/10 border-emerald-500 text-emerald-400"
                              : "bg-slate-950 border-slate-800 text-slate-500"
                          }`}
                        >
                          2. Farm Packed
                        </div>
                        <div
                          className={`p-2 rounded-xl border ${
                            ["Out for Delivery", "Delivered"].includes(ord.status)
                              ? "bg-cyan-500/10 border-cyan-500 text-cyan-300"
                              : "bg-slate-950 border-slate-800 text-slate-500"
                          }`}
                        >
                          3. Out for Delivery
                        </div>
                        <div
                          className={`p-2 rounded-xl border ${
                            ord.status === "Delivered"
                              ? "bg-emerald-500/10 border-emerald-500 text-emerald-400"
                              : "bg-slate-950 border-slate-800 text-slate-500"
                          }`}
                        >
                          4. Delivered
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800/60 gap-2">
                      <div className="flex items-center space-x-2">
                        <Truck className="h-4 w-4 text-cyan-400" />
                        <span>Rider: <strong>{ord.deliveryAgentName || "Assigned Rider"}</strong></span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <MapPin className="h-4 w-4 text-emerald-400" />
                        <span>Address: {ord.deliveryAddress}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* FARMER PORTAL VIEW                                      */}
        {/* ======================================================== */}
        {activeRole === "farmer" && (
          <div className="space-y-8">
            {/* Farmer Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between bg-gradient-to-r from-emerald-950/80 via-slate-900 to-slate-900 border border-emerald-500/40 rounded-3xl p-6 sm:p-8">
              <div>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest flex items-center">
                  <Tractor className="h-4 w-4 mr-1.5" /> Farmer Portal
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                  Green Pastures Dairy Farm Management
                </h1>
                <p className="text-slate-400 text-xs sm:text-sm mt-1">
                  Manage your daily milk inventory, monitor consumer subscriptions, and assign delivery agents.
                </p>
              </div>
              <div className="mt-4 md:mt-0">
                <button
                  onClick={() => setShowAddProductModal(true)}
                  className="px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center space-x-2"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add New Milk Batch</span>
                </button>
              </div>
            </div>

            {/* Farmer Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="text-xs text-slate-400 font-medium">Daily Stock Available</div>
                <div className="text-2xl font-extrabold text-white mt-2">
                  {products.reduce((sum, p) => (p.farmerId === "farmer-1" ? sum + p.availableLiters : sum), 0)} Liters
                </div>
                <div className="text-[11px] text-emerald-400 mt-1">Ready for Morning Milking</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="text-xs text-slate-400 font-medium">Active Consumer Orders</div>
                <div className="text-2xl font-extrabold text-emerald-400 mt-2">
                  {orders.filter((o) => o.farmerId === "farmer-1").length} Orders
                </div>
                <div className="text-[11px] text-slate-400 mt-1">Direct Consumers</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="text-xs text-slate-400 font-medium">Today's Revenue</div>
                <div className="text-2xl font-extrabold text-white mt-2">
                  ₹{orders.reduce((sum, o) => (o.farmerId === "farmer-1" ? sum + o.totalPrice : sum), 0)}
                </div>
                <div className="text-[11px] text-emerald-400 mt-1">+35% Higher Margin</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="text-xs text-slate-400 font-medium">Delivery Agents</div>
                <div className="text-2xl font-extrabold text-cyan-400 mt-2">{agents.length} Riders</div>
                <div className="text-[11px] text-slate-400 mt-1">Assigned to Routes</div>
              </div>
            </div>

            {/* Farm Inventory List */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-white flex items-center">
                <Droplets className="h-5 w-5 mr-2 text-emerald-400" />
                My Farm Milk Batches & Inventory
              </h2>

              <div className="grid md:grid-cols-2 gap-4">
                {products.filter((p) => p.farmerId === "farmer-1").map((prod) => (
                  <div
                    key={prod.id}
                    className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-4"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded">
                          {prod.organic ? "Organic A2" : "Standard Dairy"}
                        </span>
                        <h3 className="text-lg font-bold text-white mt-1">{prod.milkType}</h3>
                        <p className="text-xs text-slate-400">Packaging: {prod.packaging} • Fat: {prod.fatPercentage}%</p>
                      </div>
                      <div className="text-right">
                        <span className="text-xl font-black text-white">₹{prod.pricePerLiter}</span>
                        <span className="text-xs text-slate-400"> / L</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs">
                      <span className="text-slate-400">
                        Available Stock: <strong className="text-emerald-400 font-bold">{prod.availableLiters} L</strong>
                      </span>
                      <button
                        onClick={() => {
                          const updated = products.map((p) => p.id === prod.id ? { ...p, availableLiters: p.availableLiters + 50 } : p);
                          setProducts(updated);
                          saveStoredProducts(updated);
                        }}
                        className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-emerald-400 font-semibold rounded-lg transition-all"
                      >
                        + Add 50L Stock
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Incoming Orders & Delivery Agent Assignment */}
            <div className="space-y-4 pt-6 border-t border-slate-800">
              <h2 className="text-xl font-bold text-white flex items-center">
                <ShoppingBag className="h-5 w-5 mr-2 text-emerald-400" />
                Incoming Consumer Orders & Delivery Assignments
              </h2>

              <div className="space-y-4">
                {orders.filter((o) => o.farmerId === "farmer-1").map((ord) => (
                  <div
                    key={ord.id}
                    className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-mono text-emerald-400 font-bold">{ord.orderNumber}</span>
                        <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-medium">
                          {ord.frequency}
                        </span>
                      </div>
                      <h3 className="font-bold text-white text-base">{ord.productName}</h3>
                      <p className="text-xs text-slate-400">
                        Consumer: <strong className="text-slate-200">{ord.consumerName}</strong> ({ord.consumerPhone})
                      </p>
                      <p className="text-xs text-slate-400">
                        Address: <strong className="text-slate-200">{ord.deliveryAddress}</strong>
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                      <div className="text-xs">
                        <div className="text-slate-400">Assigned Agent:</div>
                        <select
                          value={ord.deliveryAgentId || "agent-1"}
                          onChange={(e) => handleAssignAgent(ord.id, e.target.value)}
                          className="mt-1 bg-slate-950 border border-slate-800 text-emerald-400 font-bold rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-emerald-500"
                        >
                          {agents.map((ag) => (
                            <option key={ag.id} value={ag.id}>
                              {ag.name} ({ag.vehicleType.split(" ")[0]})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="text-xs">
                        <div className="text-slate-400">Update Status:</div>
                        <select
                          value={ord.status}
                          onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value as OrderItem["status"])}
                          className="mt-1 bg-slate-950 border border-slate-800 text-white font-bold rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-emerald-500"
                        >
                          <option value="Confirmed">Confirmed</option>
                          <option value="Out for Delivery">Out for Delivery</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* DELIVERY AGENT PORTAL VIEW                               */}
        {/* ======================================================== */}
        {activeRole === "delivery_agent" && (
          <div className="space-y-8">
            {/* Delivery Agent Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between bg-gradient-to-r from-cyan-950/80 via-slate-900 to-slate-900 border border-cyan-500/40 rounded-3xl p-6 sm:p-8">
              <div>
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest flex items-center">
                  <Truck className="h-4 w-4 mr-1.5" /> Delivery Agent Portal
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                  Ramesh Singh • Morning Route Dispatches
                </h1>
                <p className="text-slate-400 text-xs sm:text-sm mt-1">
                  Operating Zone: Kharar & Sector 70 Mohali • Motorcycle with Insulated Milk Bags
                </p>
              </div>
              <div className="mt-4 md:mt-0 flex gap-2">
                <span className="px-4 py-2 bg-cyan-500/20 text-cyan-300 font-bold text-xs rounded-xl border border-cyan-500/30 flex items-center">
                  <CheckCircle2 className="h-4 w-4 mr-1.5 text-cyan-400" /> Status: On Route
                </span>
              </div>
            </div>

            {/* Delivery Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="text-xs text-slate-400 font-medium">Assigned Deliveries</div>
                <div className="text-2xl font-extrabold text-white mt-2">
                  {orders.filter((o) => o.deliveryAgentId === "agent-1").length} Stops
                </div>
                <div className="text-[11px] text-cyan-400 mt-1">Morning Shift (06:00 AM)</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="text-xs text-slate-400 font-medium">Delivered Today</div>
                <div className="text-2xl font-extrabold text-emerald-400 mt-2">
                  {orders.filter((o) => o.deliveryAgentId === "agent-1" && o.status === "Delivered").length} Complete
                </div>
                <div className="text-[11px] text-slate-400 mt-1">100% Bottle Returned</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="text-xs text-slate-400 font-medium">Total Liters Carried</div>
                <div className="text-2xl font-extrabold text-white mt-2">
                  {orders.reduce((sum, o) => (o.deliveryAgentId === "agent-1" ? sum + o.quantityLiters : sum), 0)} Liters
                </div>
                <div className="text-[11px] text-slate-400 mt-1">Insulated Inserts</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="text-xs text-slate-400 font-medium">Daily Earnings</div>
                <div className="text-2xl font-extrabold text-cyan-400 mt-2">₹480</div>
                <div className="text-[11px] text-slate-400 mt-1">₹40 / successful drop</div>
              </div>
            </div>

            {/* Delivery Route Stops List */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-white flex items-center">
                <MapPin className="h-5 w-5 mr-2 text-cyan-400" />
                Assigned Delivery Route Checklist
              </h2>

              <div className="space-y-4">
                {orders.filter((o) => o.deliveryAgentId === "agent-1").map((ord, idx) => (
                  <div
                    key={ord.id}
                    className={`bg-slate-900 border rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all ${
                      ord.status === "Delivered"
                        ? "border-emerald-500/40 bg-emerald-950/10"
                        : ord.status === "Out for Delivery"
                        ? "border-cyan-500/50 bg-cyan-950/10"
                        : "border-slate-800"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <span className="w-6 h-6 rounded-full bg-cyan-500 text-slate-950 font-black text-xs flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <span className="text-xs font-mono text-cyan-300 font-bold">{ord.orderNumber}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                            ord.status === "Delivered"
                              ? "bg-emerald-500/20 text-emerald-400"
                              : "bg-cyan-500/20 text-cyan-300"
                          }`}
                        >
                          {ord.status}
                        </span>
                      </div>

                      <h3 className="font-bold text-white text-lg">{ord.consumerName}</h3>
                      <p className="text-xs text-slate-300 flex items-center">
                        <Phone className="h-3.5 w-3.5 mr-1 text-slate-400" /> {ord.consumerPhone}
                      </p>
                      <p className="text-xs text-slate-300 flex items-center">
                        <MapPin className="h-3.5 w-3.5 mr-1 text-cyan-400" /> {ord.deliveryAddress}
                      </p>
                      <p className="text-xs text-slate-400">
                        Item: <strong className="text-emerald-400">{ord.quantityLiters}L {ord.productName}</strong>
                      </p>
                      {ord.deliveryNotes && (
                        <p className="text-xs bg-slate-950 p-2 rounded-xl border border-slate-800 text-slate-400">
                          Note: "{ord.deliveryNotes}"
                        </p>
                      )}
                    </div>

                    {/* Rider Action Controls */}
                    <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                      {ord.status !== "Out for Delivery" && ord.status !== "Delivered" && (
                        <button
                          onClick={() => handleUpdateOrderStatus(ord.id, "Out for Delivery")}
                          className="px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-xl shadow transition-all"
                        >
                          Start Delivery Route
                        </button>
                      )}

                      {ord.status !== "Delivered" ? (
                        <button
                          onClick={() => handleUpdateOrderStatus(ord.id, "Delivered")}
                          className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center space-x-1.5"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Mark Delivered & Glass Bottle Collected</span>
                        </button>
                      ) : (
                        <span className="px-4 py-2 bg-emerald-500/20 text-emerald-400 font-bold text-xs rounded-xl border border-emerald-500/30 flex items-center justify-center">
                          <Check className="h-4 w-4 mr-1" /> Delivered Successfully
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* MODAL: ADD MILK BATCH (FARMER) */}
      {showAddProductModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-3xl p-6 sm:p-8 space-y-6 relative shadow-2xl">
            <button
              onClick={() => setShowAddProductModal(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white p-1"
            >
              <X className="h-5 w-5" />
            </button>

            <div>
              <h2 className="text-xl font-bold text-white flex items-center">
                <Plus className="h-5 w-5 mr-2 text-emerald-400" />
                Add New Milk Batch Listing
              </h2>
              <p className="text-xs text-slate-400 mt-1">List your farm's fresh milk for daily consumer orders.</p>
            </div>

            <form onSubmit={handleAddProduct} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Milk Variant Type</label>
                <select
                  value={newMilkType}
                  onChange={(e) => setNewMilkType(e.target.value as MilkProduct["milkType"])}
                  className="w-full py-2.5 px-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
                >
                  <option value="A2 Desi Cow Milk">A2 Desi Cow Milk</option>
                  <option value="Pure Cow Milk">Pure Cow Milk</option>
                  <option value="Buffalo Milk">Buffalo Milk</option>
                  <option value="Organic Raw Milk">Organic Raw Milk</option>
                  <option value="Goat Milk">Goat Milk</option>
                  <option value="Skimmed Milk">Skimmed Milk</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Price per Liter (₹)</label>
                  <input
                    type="number"
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(Number(e.target.value))}
                    className="w-full py-2.5 px-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Daily Liters Available</label>
                  <input
                    type="number"
                    required
                    value={newStock}
                    onChange={(e) => setNewStock(Number(e.target.value))}
                    className="w-full py-2.5 px-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Fat Content (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={newFatPct}
                    onChange={(e) => setNewFatPct(Number(e.target.value))}
                    className="w-full py-2.5 px-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Packaging</label>
                  <select
                    value={newPackaging}
                    onChange={(e) => setNewPackaging(e.target.value as MilkProduct["packaging"])}
                    className="w-full py-2.5 px-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Glass Bottle">Glass Bottle</option>
                    <option value="Eco Pouch">Eco Pouch</option>
                    <option value="Can">Can</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <input
                  type="checkbox"
                  id="organicCheck"
                  checked={newOrganic}
                  onChange={(e) => setNewOrganic(e.target.checked)}
                  className="rounded bg-slate-950 border-slate-800 text-emerald-500 focus:ring-emerald-500"
                />
                <label htmlFor="organicCheck" className="text-xs text-slate-300 cursor-pointer">
                  Certified Organic Grass-Fed Product
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl shadow-lg transition-all text-sm mt-4"
              >
                Publish Milk Batch
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: SUBSCRIBE / PLACE ORDER (CONSUMER) */}
      {showOrderModal && selectedProductForOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-3xl p-6 sm:p-8 space-y-6 relative shadow-2xl">
            <button
              onClick={() => setShowOrderModal(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white p-1"
            >
              <X className="h-5 w-5" />
            </button>

            <div>
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">Milk Order Setup</span>
              <h2 className="text-xl font-bold text-white mt-1">
                Subscribe to {selectedProductForOrder.milkType}
              </h2>
              <p className="text-xs text-slate-400">
                Farm: {selectedProductForOrder.farmName} • ₹{selectedProductForOrder.pricePerLiter}/Liter
              </p>
            </div>

            <form onSubmit={handlePlaceOrder} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Daily Quantity (Liters)</label>
                <div className="flex items-center space-x-3">
                  {[1, 2, 3, 5].map((qty) => (
                    <button
                      key={qty}
                      type="button"
                      onClick={() => setOrderQty(qty)}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all ${
                        orderQty === qty
                          ? "bg-emerald-500 border-emerald-500 text-slate-950"
                          : "bg-slate-950 border-slate-800 text-slate-300"
                      }`}
                    >
                      {qty} Liter{qty > 1 ? "s" : ""}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Delivery Schedule Frequency</label>
                <select
                  value={orderFrequency}
                  onChange={(e) => setOrderFrequency(e.target.value as OrderItem["frequency"])}
                  className="w-full py-2.5 px-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
                >
                  <option value="Daily Subscription">Daily Subscription (Recommended)</option>
                  <option value="Alternate Days">Alternate Days</option>
                  <option value="Weekly">Weekly (Every Monday)</option>
                  <option value="One-time">One-time Order</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Delivery Time Slot</label>
                <select
                  value={orderSlot}
                  onChange={(e) => setOrderSlot(e.target.value as OrderItem["deliverySlot"])}
                  className="w-full py-2.5 px-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
                >
                  <option value="Morning (06:00 AM - 08:00 AM)">Morning Sunrise (06:00 AM - 08:00 AM)</option>
                  <option value="Evening (05:00 PM - 07:00 PM)">Evening Fresh (05:00 PM - 07:00 PM)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Delivery Address</label>
                <input
                  type="text"
                  required
                  value={orderAddress}
                  onChange={(e) => setOrderAddress(e.target.value)}
                  className="w-full py-2.5 px-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Rider Instructions (Optional)</label>
                <input
                  type="text"
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="e.g. Leave in milk box on porch, ring bell"
                  className="w-full py-2.5 px-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex justify-between items-center text-xs">
                <span>Calculated Price:</span>
                <span className="text-xl font-extrabold text-emerald-400">
                  ₹{selectedProductForOrder.pricePerLiter * orderQty}
                </span>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl shadow-lg transition-all text-sm"
              >
                Confirm Order & Activate Subscription
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center space-y-3">
          <Loader2 className="h-8 w-8 text-emerald-400 animate-spin" />
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Loading HealthyMilk Dashboard...</span>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
