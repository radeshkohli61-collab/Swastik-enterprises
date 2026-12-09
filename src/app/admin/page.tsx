"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import {
  Eye,
  ShieldCheck,
  LogOut,
  CheckCircle2,
  XCircle,
  Clock,
  PhoneCall,
  Users,
  CalendarCheck,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";

interface AdminLead {
  id: string;
  partner_name: string;
  partner_phone: string;
  partner_upi: string;
  customer_name: string;
  customer_phone: string;
  event_details: string;
  status: string;
  reward_amount: number;
  created_at: string;
}

interface AdminQuote {
  id: string;
  full_name: string;
  phone: string;
  event_type: string;
  event_date: string | null;
  location: string;
  details: string;
  status: string;
  created_at: string;
}

// Allowed Admin Emails (from .env.local or default fallback)
const ALLOWED_ADMINS = (
  process.env.NEXT_PUBLIC_ADMIN_EMAILS || "kohlirishi61@gmail.com"
)
  .split(",")
  .map((e) => e.trim().toLowerCase());

export default function AdminPortalPage() {
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<"leads" | "quotes">("leads");
  const [leads, setLeads] = useState<AdminLead[]>([]);
  const [quotes, setQuotes] = useState<AdminQuote[]>([]);
  const [visitorCount, setVisitorCount] = useState<number>(0);

  // Fetch all leads, quotes, and visitor stats once admin is authenticated
  const fetchAdminData = async () => {
    const [leadsRes, quotesRes, statsRes] = await Promise.all([
      supabase
        .from("partner_leads")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("quotes")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("site_stats")
        .select("total_visits")
        .eq("id", "main_site")
        .single(),
    ]);

    if (!leadsRes.error && leadsRes.data) {
      setLeads(leadsRes.data);
    }
    if (!quotesRes.error && quotesRes.data) {
      setQuotes(quotesRes.data);
    }
    if (!statsRes.error && statsRes.data) {
      setVisitorCount(Number(statsRes.data.total_visits) || 0);
    }
  };

  // Check if an active admin session already exists on page load
  useEffect(() => {
    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      const userEmail = session?.user?.email?.toLowerCase();
      if (userEmail && ALLOWED_ADMINS.includes(userEmail)) {
        setAdminEmail(userEmail);
        setIsAdminLoggedIn(true);
        fetchAdminData();
      }
    };
    checkSession();
  }, []);

  // 1. Admin Login via Supabase Auth + Record Verification
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = adminEmail.toLowerCase().trim();

    if (!ALLOWED_ADMINS.includes(cleanEmail)) {
      alert("Access Denied: This email is not registered as an Admin.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password: adminPassword,
    });
    setLoading(false);

    if (error) {
      alert("Admin Login Failed: " + error.message);
      return;
    }

    setIsAdminLoggedIn(true);
    setAdminPassword("");
    fetchAdminData();
  };

  // 2. Supabase Forgot Password for Admin
  const handleAdminForgotPassword = async () => {
    const cleanEmail = adminEmail.toLowerCase().trim();
    if (!cleanEmail) {
      alert(
        "Enter your Admin Email Address above first, then click Forgot Password.",
      );
      return;
    }
    if (!ALLOWED_ADMINS.includes(cleanEmail)) {
      alert("Access Denied: This email is not registered as an Admin.");
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      alert("Error sending reset email: " + error.message);
      return;
    }

    alert(`Password reset link sent to ${cleanEmail}!`);
  };

  // 3. Update Partner Lead Status (Pending / Verified & Paid / Rejected)
  const updateLeadStatus = async (id: string, newStatus: string) => {
    const { error } = await supabase
      .from("partner_leads")
      .update({ status: newStatus })
      .eq("id", id);

    if (!error) {
      fetchAdminData();
    }
  };

  // 4. Update Quote Status
  const updateQuoteStatus = async (id: string, newStatus: string) => {
    const { error } = await supabase
      .from("quotes")
      .update({ status: newStatus })
      .eq("id", id);

    if (!error) {
      fetchAdminData();
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsAdminLoggedIn(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-950 text-white">
      {/* Top Header */}
      <header className="border-b border-stone-800 bg-stone-950/95 px-4 sm:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-amber-500" />
          <div>
            <span className="font-extrabold tracking-tight text-white block leading-none">
              SWASTIK <span className="text-amber-500">ADMIN</span>
            </span>
            <span className="text-[10px] text-stone-400 uppercase tracking-widest">
              Owner Control Panel
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="text-xs text-stone-400 hover:text-white inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-800"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Site
          </Link>
          {isAdminLoggedIn && (
            <button
              onClick={handleLogout}
              className="text-xs text-rose-400 hover:bg-rose-950/50 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-900/40 font-semibold"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-8">
        {!isAdminLoggedIn ? (
          /* ADMIN LOGIN CARD */
          <div className="max-w-md mx-auto mt-10 bg-stone-900 border border-stone-800 rounded-3xl p-6 sm:p-8 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6 text-amber-500" />
            </div>
            <h1 className="text-2xl font-extrabold text-white">
              Owner / Admin Login
            </h1>
            <p className="text-xs sm:text-sm text-stone-400 mt-1 mb-6">
              Restricted to authorized Swastik Enterprises administrator
              accounts.
            </p>

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                  Admin Email Address
                </label>
                <input
                  type="email"
                  required
                  suppressHydrationWarning
                  placeholder="kohlirishi61@gmail.com"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-stone-300">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={handleAdminForgotPassword}
                    className="text-xs text-amber-400 hover:underline font-semibold"
                  >
                    Forgot Password?
                  </button>
                </div>
                <input
                  type="password"
                  required
                  suppressHydrationWarning
                  placeholder="••••••••"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-3.5 rounded-xl text-sm transition-all shadow-lg disabled:opacity-50 mt-2"
              >
                {loading ? "Verifying Admin..." : "Access Admin Dashboard"}
              </button>
            </form>
          </div>
        ) : (
          /* LOGGED-IN OWNER DASHBOARD */
          <div className="max-w-6xl mx-auto">
            {/* Top Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-stone-400 uppercase tracking-wider font-semibold">
                    Total Site Visitors
                  </p>
                  <p className="text-2xl sm:text-3xl font-black text-amber-400 mt-1">
                    {visitorCount.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Eye className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5">
                <p className="text-xs text-stone-400 uppercase tracking-wider font-semibold">
                  Partner Referrals
                </p>
                <p className="text-2xl sm:text-3xl font-black text-white mt-1">
                  {leads.length}
                </p>
              </div>

              <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5">
                <p className="text-xs text-stone-400 uppercase tracking-wider font-semibold">
                  Event Quotes
                </p>
                <p className="text-2xl sm:text-3xl font-black text-emerald-400 mt-1">
                  {quotes.length}
                </p>
              </div>
            </div>

            {/* Switch Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
              <div className="flex items-center gap-2 bg-stone-900 p-1.5 rounded-2xl border border-stone-800">
                <button
                  onClick={() => setActiveTab("leads")}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    activeTab === "leads"
                      ? "bg-amber-600 text-white"
                      : "text-stone-400 hover:text-white"
                  }`}
                >
                  <Users className="w-4 h-4" /> Partner Referrals (
                  {leads.length})
                </button>
                <button
                  onClick={() => setActiveTab("quotes")}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    activeTab === "quotes"
                      ? "bg-amber-600 text-white"
                      : "text-stone-400 hover:text-white"
                  }`}
                >
                  <CalendarCheck className="w-4 h-4" /> Event Quotes (
                  {quotes.length})
                </button>
              </div>

              <span className="text-xs text-stone-400">
                Signed in as{" "}
                <strong className="text-amber-400">{adminEmail}</strong>
              </span>
            </div>

            {activeTab === "leads" ? (
              <div className="space-y-4">
                {leads.map((lead) => (
                  <div
                    key={lead.id}
                    className="bg-stone-900 border border-stone-800 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-white text-base">
                          Client: {lead.customer_name}
                        </span>
                        <a
                          href={`tel:${lead.customer_phone}`}
                          className="text-xs bg-stone-800 text-amber-400 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1"
                        >
                          <PhoneCall className="w-3 h-3" />{" "}
                          {lead.customer_phone}
                        </a>
                      </div>
                      <p className="text-xs sm:text-sm text-stone-300">
                        {lead.event_details}
                      </p>
                      <p className="text-xs text-stone-400 pt-1">
                        Referred by:{" "}
                        <strong className="text-white">
                          {lead.partner_name}
                        </strong>{" "}
                        ({lead.partner_phone}) • UPI:{" "}
                        <strong className="text-amber-400">
                          {lead.partner_upi}
                        </strong>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-3 lg:pt-0 border-t lg:border-t-0 border-stone-800">
                      <button
                        onClick={() => updateLeadStatus(lead.id, "Pending")}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 border ${
                          lead.status === "Pending"
                            ? "bg-amber-500/20 border-amber-500 text-amber-300"
                            : "border-stone-700 text-stone-400 hover:text-white"
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" /> Pending
                      </button>
                      <button
                        onClick={() =>
                          updateLeadStatus(lead.id, "Verified & Paid")
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 border ${
                          lead.status === "Verified & Paid"
                            ? "bg-emerald-500/20 border-emerald-500 text-emerald-300"
                            : "border-stone-700 text-stone-400 hover:text-white"
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Verified &amp;
                        Paid
                      </button>
                      <button
                        onClick={() => updateLeadStatus(lead.id, "Rejected")}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 border ${
                          lead.status === "Rejected"
                            ? "bg-rose-500/20 border-rose-500 text-rose-300"
                            : "border-stone-700 text-stone-400 hover:text-white"
                        }`}
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  </div>
                ))}

                {leads.length === 0 && (
                  <p className="text-center text-stone-500 py-12 text-sm">
                    No partner referral leads submitted yet.
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {quotes.map((q) => (
                  <div
                    key={q.id}
                    className="bg-stone-900 border border-stone-800 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-white text-base">
                          {q.full_name}
                        </span>
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400">
                          {q.event_type}
                        </span>
                        <a
                          href={`tel:${q.phone}`}
                          className="text-xs bg-stone-800 text-emerald-400 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1"
                        >
                          <PhoneCall className="w-3 h-3" /> {q.phone}
                        </a>
                      </div>
                      <p className="text-xs text-stone-400">
                        Date: {q.event_date || "Flexible"} • Location:{" "}
                        {q.location || "Not specified"}
                      </p>
                      <p className="text-xs sm:text-sm text-stone-300 pt-1">
                        {q.details || "No extra notes provided."}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={q.status || "New"}
                        onChange={(e) =>
                          updateQuoteStatus(q.id, e.target.value)
                        }
                        className="bg-stone-950 border border-stone-700 text-xs font-bold text-white rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
                      >
                        <option value="New">New Enquiry</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Booked">Booked</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </div>
                  </div>
                ))}

                {quotes.length === 0 && (
                  <p className="text-center text-stone-500 py-12 text-sm">
                    No event quote requests yet.
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
