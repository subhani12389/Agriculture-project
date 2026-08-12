"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Milk, Tractor, ShoppingBag, Truck, Lock, Mail, ArrowRight, Sparkles, CheckCircle2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<"consumer" | "farmer" | "delivery_agent">("consumer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      router.push(`/dashboard?role=${role}`);
    }, 600);
  };

  const handleQuickDemo = (selectedRole: "consumer" | "farmer" | "delivery_agent") => {
    setLoading(true);
    setTimeout(() => {
      router.push(`/dashboard?role=${selectedRole}`);
    }, 400);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <Link href="/" className="flex items-center justify-center space-x-3 mb-6 group">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl group-hover:scale-105 transition-all">
            <Milk className="h-8 w-8 text-emerald-400" />
          </div>
          <div className="flex flex-col text-left">
            <span className="font-bold text-2xl tracking-tight text-white">HealthyMilk</span>
            <span className="text-[10px] tracking-widest uppercase text-emerald-400 font-semibold -mt-1">
              Fresh Farm Portal
            </span>
          </div>
        </Link>

        <h2 className="text-center text-2xl font-extrabold text-white">
          Sign In to Your Portal
        </h2>
        <p className="mt-2 text-center text-xs text-slate-400">
          Select your role to access milk subscriptions, farm inventory, or delivery routes.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-slate-900 border border-slate-800 py-8 px-6 shadow-2xl rounded-3xl sm:px-8 space-y-6">

          {/* Role Selection Tabs */}
          <div className="flex bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
            <button
              type="button"
              onClick={() => setRole("consumer")}
              className={`flex-1 py-2 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                role === "consumer"
                  ? "bg-emerald-500 text-slate-950 shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Consumer</span>
            </button>
            <button
              type="button"
              onClick={() => setRole("farmer")}
              className={`flex-1 py-2 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                role === "farmer"
                  ? "bg-emerald-500 text-slate-950 shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Tractor className="h-3.5 w-3.5" />
              <span>Farmer</span>
            </button>
            <button
              type="button"
              onClick={() => setRole("delivery_agent")}
              className={`flex-1 py-2 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                role === "delivery_agent"
                  ? "bg-emerald-500 text-slate-950 shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Truck className="h-3.5 w-3.5" />
              <span>Agent</span>
            </button>
          </div>

          {/* Quick 1-Click Demo Section */}
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-emerald-400 flex items-center">
                <Sparkles className="h-4 w-4 mr-1" /> Quick Demo Access
              </span>
              <span className="text-[10px] text-slate-400">1-Click Portal Entry</span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs font-semibold">
              <button
                type="button"
                onClick={() => handleQuickDemo("consumer")}
                className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 rounded-xl transition-all text-center flex flex-col items-center justify-center space-y-1 hover:border-emerald-500"
              >
                <ShoppingBag className="h-4 w-4 text-emerald-400" />
                <span>Consumer</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemo("farmer")}
                className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 rounded-xl transition-all text-center flex flex-col items-center justify-center space-y-1 hover:border-emerald-400"
              >
                <Tractor className="h-4 w-4 text-emerald-400" />
                <span>Farmer</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemo("delivery_agent")}
                className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 rounded-xl transition-all text-center flex flex-col items-center justify-center space-y-1 hover:border-cyan-400"
              >
                <Truck className="h-4 w-4 text-cyan-400" />
                <span>Delivery</span>
              </button>
            </div>
          </div>

          {/* Standard Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Email or Mobile Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={
                    role === "consumer"
                      ? "consumer@healthymilk.com"
                      : role === "farmer"
                      ? "farmer@healthymilk.com"
                      : "delivery@healthymilk.com"
                  }
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500 placeholder-slate-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Lock className="h-4 w-4" />
                </div>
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
                <span>Accessing Portal...</span>
              ) : (
                <>
                  <span>Sign In as {role === "consumer" ? "Consumer" : role === "farmer" ? "Farmer" : "Delivery Agent"}</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-800 text-center text-xs text-slate-400">
            Don't have an account?{" "}
            <Link href="/register" className="text-emerald-400 hover:text-emerald-300 font-semibold">
              Create HealthyMilk Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
