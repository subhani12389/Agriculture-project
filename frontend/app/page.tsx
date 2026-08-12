"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Milk,
  Tractor,
  Truck,
  ShoppingBag,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Star,
  Clock,
  Sparkles,
  Droplets,
  MapPin,
  ChevronRight,
  HeartHandshake
} from "lucide-react";
import { MilkProduct, getStoredProducts } from "@/lib/milkData";
import ThemeToggle from "@/components/ThemeToggle";

export default function LandingPage() {
  const [products, setProducts] = useState<MilkProduct[]>([]);
  const [activeTab, setActiveTab] = useState<"consumer" | "farmer" | "delivery">("consumer");

  useEffect(() => {
    setProducts(getStoredProducts());
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500 selection:text-white">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 px-4 py-2 text-center text-xs font-semibold text-white tracking-wide flex items-center justify-center space-x-2">
        <Sparkles className="h-4 w-4 animate-pulse" />
        <span>Fresh Morning Dispatch: Order before 10 PM for guaranteed 6:00 AM Sunrise Delivery!</span>
      </div>

      {/* Header Navigation */}
      <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl group-hover:scale-105 transition-all duration-300">
              <Milk className="h-7 w-7 text-emerald-400" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-2xl tracking-tight bg-gradient-to-r from-white via-slate-100 to-emerald-300 bg-clip-text text-transparent">
                HealthyMilk
              </span>
              <span className="text-[10px] tracking-widest uppercase text-emerald-400 font-semibold -mt-1">
                Pure Farm-To-Door
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium">
            <a href="#marketplace" className="text-slate-300 hover:text-emerald-400 transition-colors">
              Marketplace
            </a>
            <a href="#portals" className="text-slate-300 hover:text-emerald-400 transition-colors">
              Portals Overview
            </a>
            <a href="#purity" className="text-slate-300 hover:text-emerald-400 transition-colors">
              Quality Assurance
            </a>
          </nav>

          <div className="flex items-center space-x-4">
            <Link
              href="/login"
              className="text-slate-300 hover:text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors hover:bg-slate-800"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center justify-center px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm rounded-xl shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all transform hover:-translate-y-0.5"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-24 lg:pt-24 lg:pb-32 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,185,129,0.15),rgba(255,255,255,0))]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold uppercase tracking-wider w-fit">
                <ShieldCheck className="h-4 w-4" />
                <span>100% Unadulterated & Lab Tested</span>
              </div>

              <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.15]">
                Pure Fresh Milk <br />
                Direct From Farm To Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300">Doorstep.</span>
              </h1>

              <p className="text-slate-400 text-base sm:text-lg max-w-xl leading-relaxed">
                HealthyMilk connects local dairy farmers, health-conscious consumers, and dedicated delivery agents on a unified platform for automated daily subscriptions and real-time route dispatches.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/dashboard?role=consumer"
                  className="inline-flex items-center justify-center px-6 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl shadow-xl shadow-emerald-500/25 transition-all group"
                >
                  <ShoppingBag className="mr-2 h-5 w-5" />
                  Order Fresh Milk Now
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href="/dashboard?role=farmer"
                  className="inline-flex items-center justify-center px-6 py-3.5 bg-slate-800/80 hover:bg-slate-800 text-white font-medium border border-slate-700/80 rounded-xl transition-all"
                >
                  <Tractor className="mr-2 h-5 w-5 text-emerald-400" />
                  Farmer Portal
                </Link>
                <Link
                  href="/dashboard?role=delivery_agent"
                  className="inline-flex items-center justify-center px-6 py-3.5 bg-slate-800/80 hover:bg-slate-800 text-white font-medium border border-slate-700/80 rounded-xl transition-all"
                >
                  <Truck className="mr-2 h-5 w-5 text-cyan-400" />
                  Delivery Agent Portal
                </Link>
              </div>

              {/* Stats Bar */}
              <div className="grid grid-cols-3 gap-6 pt-8 border-t border-slate-800/80">
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-white">3,850+</div>
                  <div className="text-xs text-slate-400 font-medium mt-1">Liters Delivered Daily</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400">24+</div>
                  <div className="text-xs text-slate-400 font-medium mt-1">Certified Local Farms</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-white">99.4%</div>
                  <div className="text-xs text-slate-400 font-medium mt-1">On-Time Sunrise Rate</div>
                </div>
              </div>
            </div>

            {/* Right Card Graphic */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl bg-slate-900/90 border border-slate-800 p-6 shadow-2xl backdrop-blur-xl">
                {/* Header inside mockup */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                  <div className="flex items-center space-x-3">
                    <div className="h-3 w-3 rounded-full bg-emerald-500 animate-ping" />
                    <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Live Morning Dispatch Route</span>
                  </div>
                  <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2.5 py-1 rounded-full font-mono font-medium">6:15 AM ACTIVE</span>
                </div>

                {/* Sample Live Delivery Track Widget */}
                <div className="mt-6 space-y-4">
                  <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/50 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl">
                        <Droplets className="h-6 w-6" />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-white">A2 Desi Cow Milk</h4>
                        <p className="text-xs text-slate-400">Green Pastures Farm • 2 Liters</p>
                      </div>
                    </div>
                    <span className="text-xs bg-cyan-500/20 text-cyan-300 font-semibold px-2.5 py-1 rounded-lg">
                      Out for Delivery
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/50 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2.5 bg-teal-500/10 text-teal-400 rounded-xl">
                        <Truck className="h-6 w-6" />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-white">Delivery Agent Assigned</h4>
                        <p className="text-xs text-slate-400">Ramesh Singh (Vehicle #PB-65)</p>
                      </div>
                    </div>
                    <span className="text-xs text-slate-400 font-mono">ETA 6:30 AM</span>
                  </div>

                  {/* Visual Progress Steps */}
                  <div className="pt-2 px-2">
                    <div className="flex justify-between text-xs text-slate-400 font-medium mb-2">
                      <span className="text-emerald-400">1. Milk Milked</span>
                      <span className="text-emerald-400">2. Chilled 4°C</span>
                      <span className="text-emerald-400">3. On Route</span>
                      <span>4. Delivered</span>
                    </div>
                    <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 w-3/4 rounded-full" />
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <span className="flex items-center"><MapPin className="h-3.5 w-3.5 mr-1 text-emerald-400" /> Sector 70, Mohali</span>
                  <Link href="/dashboard" className="text-emerald-400 hover:text-emerald-300 font-semibold flex items-center">
                    Launch Interactive Dashboard <ChevronRight className="h-3.5 w-3.5 ml-1" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Marketplace Preview Section */}
      <section id="marketplace" className="py-20 bg-slate-900/50 border-y border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Farm-Fresh Listings</span>
              <h2 className="text-3xl font-extrabold text-white mt-1">Browse Available Pure Milk Batches</h2>
            </div>
            <Link
              href="/dashboard?role=consumer"
              className="mt-4 md:mt-0 text-sm font-semibold text-emerald-400 hover:text-emerald-300 flex items-center space-x-1"
            >
              <span>Explore All Products & Daily Subscriptions</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.slice(0, 4).map((product) => (
              <div
                key={product.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-emerald-500/50 transition-all group flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={product.imageUrl}
                      alt={product.milkType}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 flex gap-2">
                      {product.organic && (
                        <span className="bg-emerald-500 text-slate-950 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                          Organic
                        </span>
                      )}
                      <span className="bg-slate-950/80 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                        {product.fatPercentage}% Fat
                      </span>
                    </div>
                    <div className="absolute bottom-3 right-3 bg-slate-950/90 backdrop-blur-md text-emerald-400 font-bold text-xs px-2.5 py-1 rounded-lg border border-slate-800 flex items-center">
                      <Star className="h-3.5 w-3.5 fill-emerald-400 mr-1 text-emerald-400" />
                      {product.rating}
                    </div>
                  </div>

                  <div className="p-5">
                    <h3 className="font-bold text-lg text-white group-hover:text-emerald-400 transition-colors">
                      {product.milkType}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 flex items-center">
                      <Tractor className="h-3.5 w-3.5 mr-1 text-slate-500" /> {product.farmName}
                    </p>
                    <p className="text-xs text-slate-500 flex items-center mt-1">
                      <MapPin className="h-3.5 w-3.5 mr-1 text-slate-500" /> {product.location}
                    </p>

                    <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                      <span>Packaging: <strong className="text-slate-200">{product.packaging}</strong></span>
                      <span>Stock: <strong className="text-emerald-400">{product.availableLiters}L</strong></span>
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0">
                  <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                    <div>
                      <span className="text-2xl font-extrabold text-white">₹{product.pricePerLiter}</span>
                      <span className="text-xs text-slate-400 font-medium"> / Liter</span>
                    </div>
                    <Link
                      href={`/dashboard?role=consumer&productId=${product.id}`}
                      className="px-3.5 py-2 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-slate-950 border border-emerald-500/30 font-semibold text-xs rounded-xl transition-all"
                    >
                      Subscribe
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3-Portal Interactive Overview */}
      <section id="portals" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Multi-Role Platform</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2">
            Tailored Experiences for Every Stakeholder
          </h2>
          <p className="text-slate-400 text-sm sm:text-base mt-3">
            HealthyMilk seamlessly connects local milk producers, daily household consumers, and doorstep delivery riders in a unified digital ecosystem.
          </p>

          {/* Role selector tabs */}
          <div className="flex justify-center space-x-2 mt-8 bg-slate-900 p-1.5 rounded-2xl border border-slate-800 max-w-md mx-auto">
            <button
              onClick={() => setActiveTab("consumer")}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
                activeTab === "consumer" ? "bg-emerald-500 text-slate-950 shadow" : "text-slate-400 hover:text-white"
              }`}
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Consumer</span>
            </button>
            <button
              onClick={() => setActiveTab("farmer")}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
                activeTab === "farmer" ? "bg-emerald-500 text-slate-950 shadow" : "text-slate-400 hover:text-white"
              }`}
            >
              <Tractor className="h-4 w-4" />
              <span>Farmer</span>
            </button>
            <button
              onClick={() => setActiveTab("delivery")}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
                activeTab === "delivery" ? "bg-emerald-500 text-slate-950 shadow" : "text-slate-400 hover:text-white"
              }`}
            >
              <Truck className="h-4 w-4" />
              <span>Delivery Agent</span>
            </button>
          </div>
        </div>

        {/* Tab Detail Display */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 lg:p-12 shadow-2xl">
          {activeTab === "consumer" && (
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold mb-4">
                  <ShoppingBag className="h-4 w-4" />
                  <span>Consumer Portal</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold text-white mb-4">
                  Fresh Farm Milk Delivered Daily to Your Door
                </h3>
                <ul className="space-y-4 text-slate-300 text-sm">
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 mr-3 shrink-0 mt-0.5" />
                    <span><strong>Flexible Subscriptions:</strong> Choose daily, alternate days, or weekly schedules with zero lock-in contracts.</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 mr-3 shrink-0 mt-0.5" />
                    <span><strong>Morning 6:00 AM Guarantee:</strong> Milk is dispatched directly after morning milking to reach you at peak freshness.</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 mr-3 shrink-0 mt-0.5" />
                    <span><strong>Sterilized Glass Bottles:</strong> Eco-friendly glass bottle exchange model keeps milk cold and pure.</span>
                  </li>
                </ul>
                <div className="mt-8">
                  <Link
                    href="/dashboard?role=consumer"
                    className="inline-flex items-center px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm rounded-xl transition-all"
                  >
                    Open Consumer Portal Demo
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </div>
              </div>
              <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex justify-between items-center pb-3 border-b border-slate-800">
                  <span className="text-xs font-bold text-slate-400 uppercase">Consumer Subscription Active</span>
                  <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-mono">ACTIVE</span>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                    <Milk className="h-8 w-8 text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white">A2 Desi Cow Milk</h4>
                    <p className="text-xs text-slate-400">Green Pastures Dairy • 2L Daily</p>
                  </div>
                </div>
                <div className="p-3 bg-slate-900/60 rounded-xl text-xs text-slate-400 flex justify-between">
                  <span>Next Delivery: <strong>Tomorrow, 06:00 AM</strong></span>
                  <span className="text-emerald-400 font-semibold">₹150 / day</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === "farmer" && (
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold mb-4">
                  <Tractor className="h-4 w-4" />
                  <span>Farmer Portal</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold text-white mb-4">
                  Direct Market Access & Fair Prices for Dairy Farmers
                </h3>
                <ul className="space-y-4 text-slate-300 text-sm">
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 mr-3 shrink-0 mt-0.5" />
                    <span><strong>Inventory Control:</strong> Update daily available liters, fat %, and morning/evening dispatch times in seconds.</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 mr-3 shrink-0 mt-0.5" />
                    <span><strong>Automated Order Tracker:</strong> Monitor incoming consumer orders and assign route delivery agents with one click.</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 mr-3 shrink-0 mt-0.5" />
                    <span><strong>Direct Bank Payouts:</strong> No middlemen. Higher profit margins directly credited to farmer accounts.</span>
                  </li>
                </ul>
                <div className="mt-8">
                  <Link
                    href="/dashboard?role=farmer"
                    className="inline-flex items-center px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm rounded-xl transition-all"
                  >
                    Open Farmer Portal Demo
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </div>
              </div>
              <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex justify-between items-center pb-3 border-b border-slate-800">
                  <span className="text-xs font-bold text-slate-400 uppercase">Farm Inventory Overview</span>
                  <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-mono">LIVE STOCK</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                    <span className="text-xs text-slate-400">Available Stock</span>
                    <div className="text-xl font-bold text-white mt-1">150 Liters</div>
                  </div>
                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                    <span className="text-xs text-slate-400">Active Subscriptions</span>
                    <div className="text-xl font-bold text-emerald-400 mt-1">48 Orders</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "delivery" && (
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 text-xs font-semibold mb-4">
                  <Truck className="h-4 w-4" />
                  <span>Delivery Agent Portal</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold text-white mb-4">
                  Optimized Routes & Morning Delivery Management
                </h3>
                <ul className="space-y-4 text-slate-300 text-sm">
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-cyan-400 mr-3 shrink-0 mt-0.5" />
                    <span><strong>Route Sequence:</strong> Smart ordered stops for fast morning dispatch before traffic builds up.</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-cyan-400 mr-3 shrink-0 mt-0.5" />
                    <span><strong>One-Tap Checkpoints:</strong> Update order status from "Out for Delivery" to "Delivered" instantly.</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-cyan-400 mr-3 shrink-0 mt-0.5" />
                    <span><strong>Glass Bottle Return Log:</strong> Keep track of collected empty glass bottles per customer.</span>
                  </li>
                </ul>
                <div className="mt-8">
                  <Link
                    href="/dashboard?role=delivery_agent"
                    className="inline-flex items-center px-6 py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm rounded-xl transition-all"
                  >
                    Open Delivery Portal Demo
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </div>
              </div>
              <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex justify-between items-center pb-3 border-b border-slate-800">
                  <span className="text-xs font-bold text-slate-400 uppercase">Agent Route Schedule</span>
                  <span className="text-xs bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded font-mono">ON ROUTE</span>
                </div>
                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex justify-between items-center">
                  <div>
                    <span className="text-xs text-slate-400">Assigned Deliveries</span>
                    <div className="text-lg font-bold text-white">12 Stops Today</div>
                  </div>
                  <span className="text-xs bg-emerald-500/20 text-emerald-400 px-3 py-1.5 rounded-lg font-bold">
                    8 Delivered
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Quality Assurance Section */}
      <section id="purity" className="py-20 bg-slate-900/40 border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Purity Standard</span>
            <h2 className="text-3xl font-extrabold text-white mt-1">Why HealthyMilk is Preferred by Families</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-2xl w-fit">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-bold text-white">Zero Preservatives</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Our milk is never mixed with milk powder, artificial thickeners, or chemical preservatives. Pure milk as nature intended.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="p-3 bg-teal-500/10 text-teal-400 rounded-2xl w-fit">
                <Clock className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-bold text-white">Cold Chain 4°C Maintained</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Milk is chilled to 4°C immediately post-milking and transported in insulated thermal carriers to prevent bacterial growth.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="p-3 bg-cyan-500/10 text-cyan-400 rounded-2xl w-fit">
                <HeartHandshake className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-bold text-white">Empowering Local Farmers</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                By eliminating middlemen commission agents, HealthyMilk ensures dairy farmers get up to 35% higher profits per liter.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-slate-950 border-t border-slate-800 py-12 text-slate-400 text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
              <Milk className="h-5 w-5 text-emerald-400" />
            </div>
            <span className="font-bold text-white text-lg">HealthyMilk</span>
            <span className="text-xs text-slate-500">© 2026 HealthyMilk Platform. All rights reserved.</span>
          </div>

          <div className="flex items-center space-x-6 text-xs text-slate-400">
            <Link href="/dashboard?role=farmer" className="hover:text-emerald-400 transition-colors">Farmer Hub</Link>
            <Link href="/dashboard?role=consumer" className="hover:text-emerald-400 transition-colors">Consumer Portal</Link>
            <Link href="/dashboard?role=delivery_agent" className="hover:text-emerald-400 transition-colors">Delivery Hub</Link>
            <Link href="/login" className="hover:text-emerald-400 transition-colors">Sign In</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
