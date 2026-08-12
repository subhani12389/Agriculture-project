"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Milk, Tractor, ShoppingBag, Truck, Lock, Mail, User, Phone, MapPin, ArrowRight, ShieldCheck } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<"consumer" | "farmer" | "delivery_agent">("consumer");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [farmOrVehicle, setFarmOrVehicle] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      router.push(`/dashboard?role=${role}`);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <Link href="/" className="flex items-center justify-center space-x-3 mb-6 group">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl group-hover:scale-105 transition-all">
            <Milk className="h-8 w-8 text-emerald-400" />
          </div>
          <div className="flex flex-col text-left">
            <span className="font-bold text-2xl tracking-tight text-white">HealthyMilk</span>
            <span className="text-[10px] tracking-widest uppercase text-emerald-400 font-semibold -mt-1">
              Platform Registration
            </span>
          </div>
        </Link>

        <h2 className="text-center text-2xl font-extrabold text-white">
          Join HealthyMilk Network
        </h2>
        <p className="mt-2 text-center text-xs text-slate-400">
          Create an account as a Milk Consumer, Dairy Farmer, or Delivery Agent.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg relative z-10">
        <div className="bg-slate-900 border border-slate-800 py-8 px-6 shadow-2xl rounded-3xl sm:px-8 space-y-6">

          {/* Role Picker Card Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Select Account Role
            </label>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setRole("consumer")}
                className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between space-y-2 ${
                  role === "consumer"
                    ? "bg-emerald-500/20 border-emerald-500 text-white"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700"
                }`}
              >
                <ShoppingBag className={`h-5 w-5 ${role === "consumer" ? "text-emerald-400" : "text-slate-500"}`} />
                <div>
                  <div className="text-xs font-bold">Consumer</div>
                  <div className="text-[10px] opacity-75">Order Milk</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRole("farmer")}
                className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between space-y-2 ${
                  role === "farmer"
                    ? "bg-emerald-500/20 border-emerald-500 text-white"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700"
                }`}
              >
                <Tractor className={`h-5 w-5 ${role === "farmer" ? "text-emerald-400" : "text-slate-500"}`} />
                <div>
                  <div className="text-xs font-bold">Farmer</div>
                  <div className="text-[10px] opacity-75">Sell Milk</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRole("delivery_agent")}
                className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between space-y-2 ${
                  role === "delivery_agent"
                    ? "bg-cyan-500/20 border-cyan-500 text-white"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700"
                }`}
              >
                <Truck className={`h-5 w-5 ${role === "delivery_agent" ? "text-cyan-400" : "text-slate-500"}`} />
                <div>
                  <div className="text-xs font-bold">Delivery</div>
                  <div className="text-[10px] opacity-75">Deliver Orders</div>
                </div>
              </button>
            </div>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Vikram Malhotra"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500 placeholder-slate-600"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500 placeholder-slate-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500 placeholder-slate-600"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                {role === "consumer" ? "Delivery Address" : role === "farmer" ? "Farm Location" : "Preferred Operating Zone"}
              </label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={
                    role === "consumer"
                      ? "House No 402, Green Avenue, Sector 70, Mohali"
                      : role === "farmer"
                      ? "Green Pastures Dairy Farm, Kharar, Punjab"
                      : "Sector 70 Mohali & Kharar Zone"
                  }
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500 placeholder-slate-600"
                />
              </div>
            </div>

            {role === "farmer" && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Farm Name</label>
                <div className="relative">
                  <Tractor className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={farmOrVehicle}
                    onChange={(e) => setFarmOrVehicle(e.target.value)}
                    placeholder="e.g. Green Pastures Dairy Farm"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500 placeholder-slate-600"
                  />
                </div>
              </div>
            )}

            {role === "delivery_agent" && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Vehicle Type</label>
                <div className="relative">
                  <Truck className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={farmOrVehicle}
                    onChange={(e) => setFarmOrVehicle(e.target.value)}
                    placeholder="e.g. Motorcycle with Insulated Milk Container"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500 placeholder-slate-600"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500 placeholder-slate-600"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center space-x-2 text-sm"
            >
              {loading ? (
                <span>Creating Account...</span>
              ) : (
                <>
                  <span>Create {role === "consumer" ? "Consumer" : role === "farmer" ? "Farmer" : "Delivery Agent"} Account</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-800 text-center text-xs text-slate-400">
            Already have an account?{" "}
            <Link href="/login" className="text-emerald-400 hover:text-emerald-300 font-semibold">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
