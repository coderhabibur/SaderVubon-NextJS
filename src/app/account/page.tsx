"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  User,
  ShoppingBag,
  Heart,
  Truck,
  Phone,
  ArrowRight,
  ChevronRight,
  Clock,
  ShieldCheck,
  Eye,
  EyeOff,
  LogOut,
  MapPin,
  Package,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Lock,
  Mail,
  Edit2,
  Save,
  RotateCcw,
  Settings,
  Trash2,
  Plus,
  Minus,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";

export default function AccountPage() {
  const { user, loading: authLoading, login, register, updateProfile, logout } = useAuth();
  const {
    items: cartItems,
    totalItems,
    subtotal,
    addToCart,
    updateQuantity,
    removeFromCart,
  } = useCart();
  const {
    items: wishlistItems,
    totalWishlistItems,
    removeFromWishlist,
  } = useWishlist();

  // Active form tab for logged out users: "login" | "register"
  const [authTab, setAuthTab] = useState<"login" | "register">("login");

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Register form state
  const [regName, setRegName] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [regAddress, setRegAddress] = useState("");
  const [regCity, setRegCity] = useState("Dhaka");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);

  // Logged-in Dashboard state
  const [dashboardTab, setDashboardTab] = useState<"orders" | "profile" | "wishlist" | "cart">("orders");

  const getOrderStatusStyle = (status: string) => {
    const normalized = (status || "").toLowerCase();
    if (normalized === "completed") {
      return {
        badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
        dot: "bg-emerald-500",
      };
    }
    if (normalized === "processing") {
      return {
        badge: "bg-blue-50 text-blue-700 border-blue-200",
        dot: "bg-blue-500",
      };
    }
    if (normalized === "cancelled" || normalized === "failed" || normalized === "refunded") {
      return {
        badge: "bg-rose-50 text-rose-700 border-rose-200",
        dot: "bg-rose-500",
      };
    }
    return {
      badge: "bg-amber-50 text-amber-700 border-amber-200",
      dot: "bg-amber-500",
    };
  };
  const [orders, setOrders] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Address edit state
  const [editingAddress, setEditingAddress] = useState(false);
  const [addrForm, setAddrForm] = useState({
    name: "",
    phone: "",
    address: "",
    city: "Dhaka",
  });
  const [addrSaving, setAddrSaving] = useState(false);
  const [addrSuccess, setAddrSuccess] = useState<string | null>(null);

  // Account Settings (Profile & Password) state
  const [profileForm, setProfileForm] = useState({
    name: "",
    phone: "",
    email: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Load user orders when logged in
  useEffect(() => {
    if (!user) return;

    setAddrForm({
      name: user.name || "",
      phone: user.phone || "",
      address: user.address || "",
      city: user.city || "Dhaka",
    });

    setProfileForm((prev) => ({
      ...prev,
      name: user.name || "",
      phone: user.phone || "",
      email: user.email && !user.email.includes("@sadervubon.customer") ? user.email : "",
    }));

    const fetchOrders = async () => {
      setOrdersLoading(true);
      try {
        const query = user.id ? `customerId=${user.id}` : user.phone ? `phone=${encodeURIComponent(user.phone)}` : `email=${encodeURIComponent(user.email)}`;
        const res = await fetch(`/api/auth/orders?${query}`);
        const data = await res.json();
        if (data.success && Array.isArray(data.orders)) {
          setOrders(data.orders);
        } else {
          setOrders([]);
        }
      } catch (err) {
        console.error("Failed to fetch customer orders", err);
        setOrders([]);
      } finally {
        setOrdersLoading(false);
      }
    };

    fetchOrders();
  }, [user]);

  // Handle Login Submit
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    if (!loginIdentifier.trim()) {
      setLoginError("Please enter your Mobile Phone or Email.");
      return;
    }
    if (!loginPassword) {
      setLoginError("Please enter your password.");
      return;
    }

    setLoginLoading(true);
    const result = await login(loginIdentifier.trim(), loginPassword);
    setLoginLoading(false);

    if (!result.success) {
      setLoginError(result.error || "Login failed. Please verify your credentials.");
    }
  };

  // Handle Register Submit
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);

    if (!regName.trim()) {
      setRegError("Please enter your full name.");
      return;
    }
    if (!regPhone.trim()) {
      setRegError("Please enter your mobile phone number.");
      return;
    }
    if (regPassword.length < 6) {
      setRegError("Password must be at least 6 characters long.");
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setRegError("Passwords do not match.");
      return;
    }

    setRegLoading(true);
    const result = await register({
      name: regName.trim(),
      phone: regPhone.trim(),
      email: regEmail.trim(),
      password: regPassword,
      address: regAddress.trim(),
      city: regCity,
    });
    setRegLoading(false);

    if (!result.success) {
      setRegError(result.error || "Registration failed. Please try again.");
    }
  };

  // Handle Address Save
  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddrSaving(true);
    setAddrSuccess(null);

    const result = await updateProfile({
      name: addrForm.name.trim(),
      phone: addrForm.phone.trim(),
      address: addrForm.address.trim(),
      city: addrForm.city,
    });

    setAddrSaving(false);
    if (result.success) {
      setAddrSuccess("Delivery address updated successfully!");
      setEditingAddress(false);
      setTimeout(() => setAddrSuccess(null), 4000);
    }
  };

  // Handle Account Settings Save
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setProfileSuccess(null);

    if (!profileForm.name.trim()) {
      setProfileError("Please enter your full name.");
      return;
    }
    if (!profileForm.phone.trim()) {
      setProfileError("Please enter your mobile number.");
      return;
    }
    if (profileForm.newPassword) {
      if (profileForm.newPassword.length < 6) {
        setProfileError("New password must be at least 6 characters long.");
        return;
      }
      if (profileForm.newPassword !== profileForm.confirmPassword) {
        setProfileError("Passwords do not match.");
        return;
      }
    }

    setProfileSaving(true);
    const result = await updateProfile({
      name: profileForm.name.trim(),
      phone: profileForm.phone.trim(),
      email: profileForm.email.trim() || undefined,
      address: user?.address || "",
      city: user?.city || "Dhaka",
      ...(profileForm.newPassword ? { password: profileForm.newPassword } : {}),
    });
    setProfileSaving(false);

    if (!result.success) {
      setProfileError(result.error || "Failed to update account settings.");
      return;
    }

    setProfileForm((prev) => ({ ...prev, newPassword: "", confirmPassword: "" }));
    setProfileSuccess("Account settings updated successfully!");
    setTimeout(() => setProfileSuccess(null), 4000);
  };

  if (authLoading) {
    return (
      <div className="bg-gray-50 flex-1 py-8 sm:py-12 animate-pulse">
        <div className="container mx-auto px-4 max-w-4xl space-y-6">
          <div className="h-6 w-32 bg-gray-200 rounded" />
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 space-y-4">
            <div className="h-8 w-48 bg-gray-200 rounded-xl" />
            <div className="h-4 w-72 bg-gray-100 rounded" />
            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="h-12 bg-gray-100 rounded-xl" />
              <div className="h-12 bg-gray-100 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 flex-1 py-8 sm:py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* 1. Breadcrumbs */}
        <nav className="flex items-center gap-2 text-xs text-gray-500 mb-6 font-medium">
          <Link href="/" className="hover:text-brand-green transition">
            হোম
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-gray-900 font-bold">আমার অ্যাকাউন্ট</span>
        </nav>

        {/* 2. LOGGED OUT: Login / Register Form */}
        {!user && (
          <div className="max-w-xl mx-auto">
            {/* Tab Switcher */}
            <div className="flex bg-gray-200/80 p-1.5 rounded-2xl mb-6 shadow-2xs">
              <button
                type="button"
                onClick={() => setAuthTab("login")}
                className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all cursor-pointer ${
                  authTab === "login"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setAuthTab("register")}
                className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all cursor-pointer ${
                  authTab === "register"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Register
              </button>
            </div>

            {/* A. SIGN IN TAB */}
            {authTab === "login" && (
              <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-9 shadow-xs animate-in fade-in duration-200">
                <div className="text-center mb-6">
                  <div className="w-14 h-14 bg-emerald-50 text-brand-green rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-2xs">
                    <User className="w-7 h-7 stroke-[1.8]" />
                  </div>
                  <h1 className="text-xl sm:text-2xl font-black text-gray-950 mb-1">
                    Sign in to Your Account
                  </h1>
                  <p className="text-gray-500 text-xs sm:text-sm">
                    Access your order history, live status & saved delivery addresses.
                  </p>
                </div>

                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  {/* Phone / Email */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">
                      Mobile Number or Email <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        value={loginIdentifier}
                        onChange={(e) => setLoginIdentifier(e.target.value)}
                        placeholder="e.g. 017XXXXXXXX or your email"
                        className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-brand-green focus:ring-2 focus:ring-brand-green/20 outline-none text-sm text-gray-900 transition"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-bold text-gray-700">
                        Password <span className="text-red-500">*</span>
                      </label>
                    </div>
                    <div className="relative">
                      <input
                        type={showLoginPassword ? "text" : "password"}
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full px-4 py-3 pr-11 rounded-xl border border-gray-300 focus:border-brand-green focus:ring-2 focus:ring-brand-green/20 outline-none text-sm text-gray-900 transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword(!showLoginPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                        tabIndex={-1}
                      >
                        {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Error Message */}
                  {loginError && (
                    <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-start gap-2.5 text-xs font-semibold">
                      <AlertCircle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
                      <span>{loginError}</span>
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loginLoading}
                    className="w-full py-3.5 px-6 rounded-xl bg-brand-green hover:bg-brand-green-hover text-white font-black text-sm sm:text-base flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.98] cursor-pointer disabled:opacity-75"
                  >
                    {loginLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                        <span>Signing In...</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        <span>Sign In</span>
                      </>
                    )}
                  </button>

                  <div className="text-center pt-2 text-xs text-gray-500">
                    Don&apos;t have an account?{" "}
                    <button
                      type="button"
                      onClick={() => setAuthTab("register")}
                      className="font-bold text-brand-green hover:underline cursor-pointer"
                    >
                      Register Now
                    </button>
                  </div>
                </form>

                {/* Alternative Quick Track Order */}
                <div className="mt-8 pt-6 border-t border-gray-100 text-center">
                  <p className="text-xs text-gray-500 mb-2">
                    Looking to track an order without logging in?
                  </p>
                  <Link
                    href="/track-order"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-green hover:underline"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>Go to Quick Track Order</span>
                  </Link>
                </div>
              </div>
            )}

            {/* B. REGISTER TAB */}
            {authTab === "register" && (
              <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-9 shadow-xs animate-in fade-in duration-200">
                <div className="text-center mb-6">
                  <div className="w-14 h-14 bg-emerald-50 text-brand-green rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-2xs">
                    <User className="w-7 h-7 stroke-[1.8]" />
                  </div>
                  <h1 className="text-xl sm:text-2xl font-black text-gray-950 mb-1">
                    Create New Account
                  </h1>
                  <p className="text-gray-500 text-xs sm:text-sm">
                    Enjoy faster checkouts and track all your orders in one place.
                  </p>
                </div>

                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  {/* Name */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="e.g. Tanvir Ahmed"
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-brand-green focus:ring-2 focus:ring-brand-green/20 outline-none text-sm text-gray-900 transition"
                    />
                  </div>

                  {/* Phone & Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">
                        Mobile Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="01XXXXXXXXX"
                        className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-brand-green focus:ring-2 focus:ring-brand-green/20 outline-none text-sm text-gray-900 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">
                        Email (Optional)
                      </label>
                      <input
                        type="email"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-brand-green focus:ring-2 focus:ring-brand-green/20 outline-none text-sm text-gray-900 transition"
                      />
                    </div>
                  </div>

                  {/* Password & Confirm */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">
                        Password <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type={showRegPassword ? "text" : "password"}
                          required
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          placeholder="Min 6 characters"
                          className="w-full px-4 py-3 pr-10 rounded-xl border border-gray-300 focus:border-brand-green focus:ring-2 focus:ring-brand-green/20 outline-none text-sm text-gray-900 transition"
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegPassword(!showRegPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          tabIndex={-1}
                        >
                          {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">
                        Confirm Password <span className="text-red-500">*</span>
                      </label>
                      <input
                        type={showRegPassword ? "text" : "password"}
                        required
                        value={regConfirmPassword}
                        onChange={(e) => setRegConfirmPassword(e.target.value)}
                        placeholder="Re-type password"
                        className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-brand-green focus:ring-2 focus:ring-brand-green/20 outline-none text-sm text-gray-900 transition"
                      />
                    </div>
                  </div>

                  {/* Default Delivery Address */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">
                      Delivery Address (Optional)
                    </label>
                    <input
                      type="text"
                      value={regAddress}
                      onChange={(e) => setRegAddress(e.target.value)}
                      placeholder="e.g. House #12, Road #4, Sector #11, Uttara"
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-brand-green focus:ring-2 focus:ring-brand-green/20 outline-none text-sm text-gray-900 transition"
                    />
                  </div>

                  {/* Error Message */}
                  {regError && (
                    <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-start gap-2.5 text-xs font-semibold">
                      <AlertCircle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
                      <span>{regError}</span>
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={regLoading}
                    className="w-full py-3.5 px-6 rounded-xl bg-brand-green hover:bg-brand-green-hover text-white font-black text-sm sm:text-base flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.98] cursor-pointer disabled:opacity-75"
                  >
                    {regLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                        <span>Creating Account...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Complete Registration</span>
                      </>
                    )}
                  </button>

                  <div className="text-center pt-2 text-xs text-gray-500">
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => setAuthTab("login")}
                      className="font-bold text-brand-green hover:underline cursor-pointer"
                    >
                      Sign In here
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* 3. LOGGED IN: Customer Dashboard */}
        {user && (
          <div className="space-y-6">
            {/* Header Banner */}
            <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-brand-green border border-emerald-200/80 flex items-center justify-center shrink-0 font-black text-2xl shadow-2xs">
                    {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h1 className="text-xl sm:text-2xl font-black text-gray-950">
                        Welcome, {user.name}!
                      </h1>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-brand-green text-[11px] font-bold border border-emerald-200/80">
                        Verified Customer
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-500 mt-1 flex items-center gap-3 flex-wrap">
                      {user.phone && /^\+?[\d\s-]{6,}$/.test(user.phone) && (
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-brand-green shrink-0" />
                          <span>{user.phone}</span>
                        </span>
                      )}
                      {user.email && !user.email.includes("@sadervubon.customer") && (
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-brand-green shrink-0" />
                          <span>{user.email}</span>
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={logout}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-red-50 hover:border-red-200 hover:text-red-600 text-gray-700 text-xs font-bold transition cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="flex items-center gap-2 border-t border-gray-100 mt-6 pt-5 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={() => setDashboardTab("orders")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap cursor-pointer ${
                    dashboardTab === "orders"
                      ? "bg-brand-green text-white shadow-xs"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                >
                  <Package className="w-4 h-4" />
                  <span>My Orders ({orders.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDashboardTab("profile")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap cursor-pointer ${
                    dashboardTab === "profile"
                      ? "bg-brand-green text-white shadow-xs"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                >
                  <Settings className="w-4 h-4" />
                  <span>Account Settings</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDashboardTab("wishlist")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap cursor-pointer ${
                    dashboardTab === "wishlist"
                      ? "bg-brand-green text-white shadow-xs"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                >
                  <Heart className={`w-4 h-4 ${dashboardTab === "wishlist" ? "text-white" : "text-rose-500"}`} />
                  <span>My Wishlist ({totalWishlistItems})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDashboardTab("cart")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap cursor-pointer ${
                    dashboardTab === "cart"
                      ? "bg-brand-green text-white shadow-xs"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                >
                  <ShoppingBag className={`w-4 h-4 ${dashboardTab === "cart" ? "text-white" : "text-brand-green"}`} />
                  <span>Cart ({totalItems})</span>
                </button>
              </div>
            </div>

            {/* TAB CONTENT: ORDERS */}
            {dashboardTab === "orders" && (
              <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-xs">
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
                  <div>
                    <h2 className="text-lg font-black text-gray-950">
                      Order History
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      View all your recent purchases and live delivery status
                    </p>
                  </div>

                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-green hover:underline"
                  >
                    <span>Shop More Products</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {ordersLoading ? (
                  <div className="py-12 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-green mx-auto mb-3" />
                    <p className="text-xs text-gray-500 font-semibold">Loading your orders...</p>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="py-12 text-center">
                    <div className="w-16 h-16 rounded-full bg-emerald-50 text-brand-green flex items-center justify-center mx-auto mb-4">
                      <ShoppingBag className="w-8 h-8 stroke-[1.8]" />
                    </div>
                    <h3 className="font-bold text-gray-900 text-base mb-1">
                      No Orders Yet!
                    </h3>
                    <p className="text-xs text-gray-500 max-w-sm mx-auto mb-6">
                      Explore pure honey, jaggery, mustard oil and authentic organic delicacies.
                    </p>
                    <Link
                      href="/shop"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-green hover:bg-brand-green-hover text-white text-xs font-bold shadow-md transition"
                    >
                      <span>Explore Shop</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => {
                      const statusStyle = getOrderStatusStyle(order.status);
                      return (
                        <div
                          key={order.id}
                          className="rounded-2xl border border-gray-200/90 bg-white shadow-2xs hover:shadow-md hover:border-emerald-300/80 transition-all overflow-hidden"
                        >
                          {/* Order Header Bar */}
                          <div className="bg-gray-50/80 px-4 sm:px-5 py-3.5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="inline-flex items-center gap-1.5 font-black text-gray-950 text-sm">
                                <Package className="w-4 h-4 text-brand-green" />
                                Order #{order.id}
                              </span>

                              <span
                                className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${statusStyle.badge}`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                                {order.status.toUpperCase()}
                              </span>

                              <span className="text-xs text-gray-500 flex items-center gap-1 sm:ml-1">
                                <Calendar className="w-3.5 h-3.5 text-gray-400" />
                                {new Date(order.dateCreated).toLocaleDateString("en-US", {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                })}
                              </span>
                            </div>

                            <div className="flex items-center justify-between sm:justify-end gap-3">
                              <div className="text-left sm:text-right">
                                <span className="text-[11px] text-gray-500 block leading-none">
                                  Total Amount
                                </span>
                                <strong className="text-base font-black text-brand-green">
                                  ৳{order.total}
                                </strong>
                              </div>

                              <Link
                                href={`/track-order?id=${order.id}`}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-brand-green text-brand-green hover:text-white border border-emerald-200/80 hover:border-brand-green text-xs font-bold transition shadow-2xs"
                              >
                                <Truck className="w-3.5 h-3.5" />
                                <span>Track Order</span>
                              </Link>
                            </div>
                          </div>

                          {/* Items List */}
                          {order.items && order.items.length > 0 && (
                            <div className="px-4 sm:px-5 py-3.5 divide-y divide-gray-100">
                              {order.items.slice(0, 3).map((item: any, idx: number) => (
                                <div
                                  key={idx}
                                  className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-gray-50 border border-gray-200/80 flex items-center justify-center shrink-0">
                                      {item.image ? (
                                        <Image
                                          src={item.image}
                                          alt={item.name}
                                          fill
                                          sizes="40px"
                                          className="object-cover"
                                        />
                                      ) : (
                                        <Package className="w-4 h-4 text-gray-400" />
                                      )}
                                    </div>
                                    <div className="min-w-0">
                                      <p className="text-xs sm:text-sm font-semibold text-gray-800 line-clamp-1">
                                        {item.name}
                                      </p>
                                      <span className="inline-block text-[11px] font-bold text-gray-500 mt-0.5">
                                        Qty: {item.quantity}
                                      </span>
                                    </div>
                                  </div>

                                  <span className="font-bold text-gray-900 text-xs sm:text-sm shrink-0">
                                    ৳{item.total}
                                  </span>
                                </div>
                              ))}
                              {order.items.length > 3 && (
                                <p className="pt-2 text-[11px] text-gray-400 font-medium">
                                  + {order.items.length - 3} more items
                                </p>
                              )}
                            </div>
                          )}

                          {/* Order Footer Meta */}
                          {(order.paymentMethod || order.shippingAddress) && (
                            <div className="px-4 sm:px-5 py-2.5 bg-gray-50/50 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-500">
                              {order.shippingAddress && (
                                <span className="flex items-center gap-1 line-clamp-1">
                                  <MapPin className="w-3 h-3 text-gray-400 shrink-0" />
                                  <span className="truncate">{order.shippingAddress}</span>
                                </span>
                              )}
                              {order.paymentMethod && (
                                <span className="font-semibold text-gray-600 ml-auto">
                                  {order.paymentMethod}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT: ACCOUNT SETTINGS (Profile, Password & Saved Delivery Address) */}
            {dashboardTab === "profile" && (
              <div className="space-y-6">
                <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-xs">
                  <div className="mb-6 pb-4 border-b border-gray-100">
                    <h2 className="text-lg font-black text-gray-950">
                      Account Settings
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Update your profile information, email address, or change your password.
                    </p>
                  </div>

                  {profileSuccess && (
                    <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{profileSuccess}</span>
                    </div>
                  )}

                  {profileError && (
                    <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                      <span>{profileError}</span>
                    </div>
                  )}

                  <form onSubmit={handleSaveProfile} className="space-y-5">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.name}
                        onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:border-brand-green focus:ring-2 focus:ring-brand-green/20 outline-none text-sm text-gray-900"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1.5">
                          Mobile Number <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="tel"
                          required
                          value={profileForm.phone}
                          onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:border-brand-green focus:ring-2 focus:ring-brand-green/20 outline-none text-sm text-gray-900"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1.5">
                          Email Address
                        </label>
                        <input
                          type="email"
                          value={profileForm.email}
                          onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                          placeholder="name@example.com"
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:border-brand-green focus:ring-2 focus:ring-brand-green/20 outline-none text-sm text-gray-900"
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-gray-100">
                      <h3 className="text-sm font-black text-gray-900 mb-1">
                        Change Password (Optional)
                      </h3>
                      <p className="text-[11px] text-gray-500 mb-3">
                        Leave blank if you do not want to change your current password.
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-xs font-bold text-gray-700 mb-1.5">
                            New Password
                          </label>
                          <div className="relative">
                            <input
                              type={showNewPassword ? "text" : "password"}
                              value={profileForm.newPassword}
                              onChange={(e) => setProfileForm({ ...profileForm, newPassword: e.target.value })}
                              placeholder="Min 6 characters"
                              className="w-full px-4 py-2.5 pr-10 rounded-xl border border-gray-300 focus:border-brand-green focus:ring-2 focus:ring-brand-green/20 outline-none text-sm text-gray-900"
                            />
                            <button
                              type="button"
                              onClick={() => setShowNewPassword(!showNewPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                              tabIndex={-1}
                            >
                              {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-700 mb-1.5">
                            Confirm New Password
                          </label>
                          <input
                            type={showNewPassword ? "text" : "password"}
                            value={profileForm.confirmPassword}
                            onChange={(e) => setProfileForm({ ...profileForm, confirmPassword: e.target.value })}
                            placeholder="Re-type password"
                            className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:border-brand-green focus:ring-2 focus:ring-brand-green/20 outline-none text-sm text-gray-900"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={profileSaving}
                        className="px-6 py-2.5 rounded-xl bg-brand-green hover:bg-brand-green-hover disabled:opacity-70 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow-xs transition cursor-pointer"
                      >
                        {profileSaving ? (
                          <span>Saving Changes...</span>
                        ) : (
                          <>
                            <Save className="w-4 h-4" />
                            <span>Save Settings</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>

                {/* SAVED DELIVERY ADDRESS */}
                <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-xs">
                  <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
                    <div>
                      <h2 className="text-lg font-black text-gray-950">
                        Saved Delivery Address
                      </h2>
                      <p className="text-xs text-gray-500 mt-0.5">
                        This address will be automatically pre-filled at checkout for faster ordering.
                      </p>
                    </div>

                    {!editingAddress && (
                      <button
                        type="button"
                        onClick={() => setEditingAddress(true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 text-brand-green border border-emerald-200/80 text-xs font-bold hover:bg-emerald-100 transition cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit Address</span>
                      </button>
                    )}
                  </div>

                  {addrSuccess && (
                    <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{addrSuccess}</span>
                    </div>
                  )}

                  {editingAddress ? (
                    <form onSubmit={handleSaveAddress} className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1.5">
                          Receiver Full Name
                        </label>
                        <input
                          type="text"
                          required
                          value={addrForm.name}
                          onChange={(e) => setAddrForm({ ...addrForm, name: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:border-brand-green focus:ring-2 focus:ring-brand-green/20 outline-none text-sm text-gray-900"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-xs font-bold text-gray-700 mb-1.5">
                            Mobile Phone
                          </label>
                          <input
                            type="tel"
                            required
                            value={addrForm.phone}
                            onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                            className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:border-brand-green focus:ring-2 focus:ring-brand-green/20 outline-none text-sm text-gray-900"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-700 mb-1.5">
                            Delivery City / District
                          </label>
                          <input
                            type="text"
                            required
                            value={addrForm.city}
                            onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                            className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:border-brand-green focus:ring-2 focus:ring-brand-green/20 outline-none text-sm text-gray-900"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1.5">
                          Full Street Address
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={addrForm.address}
                          onChange={(e) => setAddrForm({ ...addrForm, address: e.target.value })}
                          placeholder="House/Apartment #, Road #, Area/Thana"
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:border-brand-green focus:ring-2 focus:ring-brand-green/20 outline-none text-sm text-gray-900"
                        />
                      </div>

                      <div className="flex items-center gap-3 pt-2">
                        <button
                          type="submit"
                          disabled={addrSaving}
                          className="px-6 py-2.5 rounded-xl bg-brand-green hover:bg-brand-green-hover text-white text-xs font-bold flex items-center gap-2 shadow-xs transition cursor-pointer"
                        >
                          {addrSaving ? (
                            <span>Saving...</span>
                          ) : (
                            <>
                              <Save className="w-3.5 h-3.5" />
                              <span>Save Address</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditingAddress(false)}
                          className="px-4 py-2.5 rounded-xl border border-gray-300 hover:bg-gray-100 text-gray-700 text-xs font-bold transition cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="p-5 rounded-2xl bg-gray-50 border border-gray-200/80">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-brand-green flex items-center justify-center shrink-0">
                          <MapPin className="w-5 h-5 stroke-[2]" />
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900 text-sm">
                            {user.name}
                          </h4>
                          <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-brand-green shrink-0" />
                            <span>{user.phone || "No phone added yet"}</span>
                          </p>
                          <p className="text-xs text-gray-700 font-medium mt-2 leading-relaxed">
                            {user.address ? (
                              <>
                                {user.address}
                                {user.city ? `, ${user.city}` : ""}
                              </>
                            ) : (
                              <span className="italic text-gray-400">
                                No address saved yet. Click &quot;Edit Address&quot; above to set your default shipping address.
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB CONTENT: WISHLIST */}
            {dashboardTab === "wishlist" && (
              <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-xs">
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
                  <div>
                    <h2 className="text-lg font-black text-gray-950">
                      My Wishlist ({totalWishlistItems})
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Your saved favorite products for quick ordering anytime.
                    </p>
                  </div>

                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-green hover:underline"
                  >
                    <span>Explore Shop</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {wishlistItems.length === 0 ? (
                  <div className="py-12 text-center">
                    <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-4">
                      <Heart className="w-8 h-8 stroke-[1.8]" />
                    </div>
                    <h3 className="font-bold text-gray-900 text-base mb-1">
                      Your Wishlist is Empty!
                    </h3>
                    <p className="text-xs text-gray-500 max-w-sm mx-auto mb-6">
                      Tap the heart icon on any product to save it here for later.
                    </p>
                    <Link
                      href="/shop"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-green hover:bg-brand-green-hover text-white text-xs font-bold shadow-md transition"
                    >
                      <span>Browse Products</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {wishlistItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3.5 p-3.5 rounded-2xl border border-gray-200/90 bg-gray-50/50 hover:border-brand-green/40 transition"
                      >
                        <Link
                          href={`/product/${item.slug}`}
                          className="relative w-18 h-18 rounded-xl overflow-hidden bg-white border border-gray-200 shrink-0"
                        >
                          <Image
                            src={item.image || "/placeholder.jpg"}
                            alt={item.name}
                            fill
                            sizes="72px"
                            className="object-cover"
                          />
                        </Link>

                        <div className="flex-1 min-w-0">
                          <Link
                            href={`/product/${item.slug}`}
                            className="text-sm font-bold text-gray-900 hover:text-brand-green line-clamp-1 transition"
                          >
                            {item.name}
                          </Link>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-sm font-black text-brand-green">
                              ৳{item.price}
                            </span>
                            {item.regularPrice && item.regularPrice > item.price && (
                              <span className="text-xs text-gray-400 line-through">
                                ৳{item.regularPrice}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2 mt-2.5">
                            <button
                              type="button"
                              onClick={() =>
                                addToCart(
                                  {
                                    id: item.id,
                                    productId: item.id,
                                    name: item.name,
                                    slug: item.slug,
                                    price: item.price,
                                    regularPrice: item.regularPrice,
                                    image: item.image,
                                  },
                                  1,
                                  false
                                )
                              }
                              className="px-3 py-1.5 rounded-lg bg-brand-green hover:bg-brand-green-hover text-white text-[11px] font-bold transition cursor-pointer"
                            >
                              Add to Cart
                            </button>

                            <button
                              type="button"
                              onClick={() => removeFromWishlist(item.id)}
                              aria-label="Remove from wishlist"
                              className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT: CART */}
            {dashboardTab === "cart" && (
              <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-xs">
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
                  <div>
                    <h2 className="text-lg font-black text-gray-950">
                      Shopping Cart ({totalItems})
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Review your cart items, adjust quantities, or proceed to checkout.
                    </p>
                  </div>

                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-green hover:underline"
                  >
                    <span>Continue Shopping</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {cartItems.length === 0 ? (
                  <div className="py-12 text-center">
                    <div className="w-16 h-16 rounded-full bg-emerald-50 text-brand-green flex items-center justify-center mx-auto mb-4">
                      <ShoppingBag className="w-8 h-8 stroke-[1.8]" />
                    </div>
                    <h3 className="font-bold text-gray-900 text-base mb-1">
                      Your Cart is Empty!
                    </h3>
                    <p className="text-xs text-gray-500 max-w-sm mx-auto mb-6">
                      Add pure organic products to your cart to place an order.
                    </p>
                    <Link
                      href="/shop"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-green hover:bg-brand-green-hover text-white text-xs font-bold shadow-md transition"
                    >
                      <span>Explore Shop</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="divide-y divide-gray-100">
                      {cartItems.map((item) => (
                        <div
                          key={item.id}
                          className="py-4 first:pt-0 flex items-center gap-3.5 sm:gap-4"
                        >
                          <Link
                            href={`/product/${item.slug}`}
                            className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-gray-50 border border-gray-200 shrink-0"
                          >
                            <Image
                              src={item.image || "/placeholder.jpg"}
                              alt={item.name}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          </Link>

                          <div className="flex-1 min-w-0">
                            <Link
                              href={`/product/${item.slug}`}
                              className="text-sm font-bold text-gray-900 hover:text-brand-green line-clamp-1 transition"
                            >
                              {item.name}
                            </Link>
                            {item.variationOption && (
                              <p className="text-[11px] text-gray-500 mt-0.5">
                                {item.variationOption}
                              </p>
                            )}
                            <p className="text-xs text-gray-500 mt-1">
                              ৳{item.price} × {item.quantity} ={" "}
                              <strong className="text-gray-950 font-black">
                                ৳{item.price * item.quantity}
                              </strong>
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <div className="flex items-center border border-gray-200 rounded-xl bg-gray-50">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                aria-label="Decrease quantity"
                                className="p-1.5 text-gray-600 hover:text-gray-900 cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="px-2.5 text-xs font-bold text-gray-900">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                aria-label="Increase quantity"
                                className="p-1.5 text-gray-600 hover:text-gray-900 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeFromCart(item.id)}
                              aria-label="Remove item"
                              className="p-2 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-5 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <span className="text-xs text-gray-500 block">Subtotal</span>
                        <strong className="text-xl font-black text-gray-950">
                          ৳{subtotal}
                        </strong>
                      </div>

                      <div className="flex items-center gap-3">
                        <Link
                          href="/cart"
                          className="px-4 py-2.5 rounded-xl border border-gray-300 hover:bg-gray-100 text-gray-700 text-xs font-bold transition"
                        >
                          Full Cart
                        </Link>
                        <Link
                          href="/checkout"
                          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand-green hover:bg-brand-green-hover text-white text-xs sm:text-sm font-bold shadow-md transition"
                        >
                          <span>Proceed to Checkout</span>
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
