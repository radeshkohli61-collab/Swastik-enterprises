"use client";

import { useState, useEffect, useCallback } from "react";
import { PartnerLead, SITE_CONFIG } from "../data/content";
import { Send, Award, LogOut, ArrowRight } from "lucide-react";
import { supabase } from "../lib/supabase";

export default function PartnerRewards() {
  const [modalMode, setModalMode] = useState<"none" | "login" | "register">(
    "none",
  );
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [leads, setLeads] = useState<PartnerLead[]>([]);

  // Authenticated Partner Profile State
  const [partnerProfile, setPartnerProfile] = useState({
    name: "",
    email: "",
    phone: "",
    upi: "",
  });

  // Auth form input states
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [upiInput, setUpiInput] = useState("");

  // New Lead form states
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [eventDesc, setEventDesc] = useState("");

  // 1. Fetch leads only for the authenticated partner's user_id
  const fetchLeads = useCallback(async (authUserId: string) => {
    const { data, error } = await supabase
      .from("partner_leads")
      .select("*")
      .eq("user_id", authUserId)
      .order("created_at", { ascending: false });

    if (!error && data) {
      const formattedLeads: PartnerLead[] = data.map(
        (item: Record<string, unknown>) => ({
          id: String(item.id),
          partnerName: String(item.partner_name || ""),
          partnerPhone: String(item.partner_phone || ""),
          partnerUpi: String(item.partner_upi || ""),
          customerName: String(item.customer_name || ""),
          customerPhone: String(item.customer_phone || ""),
          eventDetails: String(item.event_details || ""),
          status:
            (item.status as "Pending" | "Verified & Paid" | "Rejected") ||
            "Pending",
          rewardAmount: Number(item.reward_amount) || 1000,
          dateSubmitted: item.created_at
            ? String(item.created_at).split("T")[0]
            : "",
        }),
      );
      setLeads(formattedLeads);
    }
  }, []);

  const loadPartnerSession = useCallback(
    async (authUserId: string, authEmail: string) => {
      const cleanEmail = authEmail.toLowerCase().trim();
      let { data: profile } = await supabase
        .from("partners")
        .select("*")
        .eq("id", authUserId)
        .maybeSingle();

      if (!profile) {
        const fallbackName = cleanEmail.split("@")[0];
        const { data: insertedProfile } = await supabase
          .from("partners")
          .upsert(
            [
              {
                id: authUserId,
                name: fallbackName,
                email: cleanEmail,
                phone: "",
                upi: "",
              },
            ],
            { onConflict: "id" },
          )
          .select("*")
          .maybeSingle();
        profile = insertedProfile;
      }

      setUserId(authUserId);
      setPartnerProfile({
        name: profile?.name || cleanEmail.split("@")[0],
        email: profile?.email || cleanEmail,
        phone: profile?.phone || "",
        upi: profile?.upi || profile?.upi_id || "",
      });
      setIsLoggedIn(true);
      await fetchLeads(authUserId);
    },
    [fetchLeads],
  );

  useEffect(() => {
    let active = true;

    const initSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (active && session?.user?.id && session.user.email) {
        await loadPartnerSession(session.user.id, session.user.email);
      }
    };
    initSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (session?.user?.id && session.user.email) {
        void loadPartnerSession(session.user.id, session.user.email);
      } else {
        setIsLoggedIn(false);
        setUserId(null);
        setLeads([]);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadPartnerSession]);

  // 2. Supabase Auth Login + Fetch Partner Profile & Own Leads
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = emailInput.toLowerCase().trim();
    if (!cleanEmail || !passwordInput) return;

    const { data: authData, error: authError } =
      await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: passwordInput,
      });

    if (authError || !authData.user) {
      alert("Login failed: " + (authError?.message || "Invalid credentials"));
      return;
    }

    await loadPartnerSession(authData.user.id, cleanEmail);
    setModalMode("none");
    setEmailInput("");
    setPasswordInput("");
  };

  // 3. Supabase Auth Registration (profile is created automatically by auth.users trigger)
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = emailInput.toLowerCase().trim();
    const cleanPhone = phoneInput.replace(/\D/g, "");

    if (
      !cleanEmail ||
      !passwordInput ||
      !nameInput.trim() ||
      !/^[0-9]{10}$/.test(cleanPhone) ||
      !upiInput.trim()
    ) {
      alert(
        "Please fill in all registration fields including a 10-digit mobile number and UPI ID.",
      );
      return;
    }

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: cleanEmail,
      password: passwordInput,
      options: {
        emailRedirectTo: `${window.location.origin}/`,
        data: {
          name: nameInput.trim(),
          phone: cleanPhone,
          upi: upiInput.trim(),
        },
      },
    });

    if (authError) {
      alert("Registration failed: " + authError.message);
      return;
    }

    // Only upsert from client if email confirmation is disabled and a session is active immediately
    if (authData.session && authData.user?.id) {
      await supabase.from("partners").upsert(
        [
          {
            id: authData.user.id,
            name: nameInput.trim(),
            email: cleanEmail,
            phone: cleanPhone,
            upi: upiInput.trim(),
          },
        ],
        { onConflict: "id" },
      );
    }

    alert(
      "Registration successful! Please check your email to confirm your account, then log in.",
    );
    setModalMode("login");
    setNameInput("");
    setPhoneInput("");
    setUpiInput("");
  };

  // 4. Send Password Reset Email via Supabase Auth
  const handleSupabaseForgotPassword = async () => {
    const cleanEmail = emailInput.toLowerCase().trim();
    if (!cleanEmail) {
      alert(
        "Please enter your Email Address in the box above first, then click Forgot Password.",
      );
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      alert("Could not send reset email: " + error.message);
      return;
    }

    alert(`Password reset link sent to ${cleanEmail}! Check your inbox.`);
  };

  // 5. Logout
  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsLoggedIn(false);
    setUserId(null);
    setLeads([]);
  };

  // 6. Insert new referral lead (server trigger sets partner details, status, and reward)
  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) {
      alert("Please log in first to submit a lead.");
      return;
    }

    const { error } = await supabase.from("partner_leads").insert([
      {
        user_id: userId,
        customer_name: custName.trim(),
        customer_phone: custPhone.trim(),
        event_details: eventDesc.trim(),
      },
    ]);

    if (error) {
      alert("Error submitting lead: " + error.message);
      return;
    }

    setCustName("");
    setCustPhone("");
    setEventDesc("");
    await fetchLeads(userId);
    alert(
      "Lead submitted successfully! You will receive ₹1,000 to your UPI once verified.",
    );
  };

  const myLeads = leads;

  const totalSubmittedCount = myLeads.length;
  const verifiedLeadsCount = myLeads.filter(
    (l) => l.status === "Verified & Paid",
  ).length;

  // Calculate payout value strictly from verified & paid bookings
  const calculateTotalEarnings = (verifiedCount: number) => {
    const base = verifiedCount * 1000;
    let milestoneBonus = 0;
    if (verifiedCount >= 100) milestoneBonus = 25000;
    else if (verifiedCount >= 50) milestoneBonus = 10000;
    else if (verifiedCount >= 25) milestoneBonus = 2500;
    else if (verifiedCount >= 10) milestoneBonus = 1000;
    return base + milestoneBonus;
  };

  const totalEstimatedEarnings = calculateTotalEarnings(verifiedLeadsCount);

  return (
    <div className="bg-stone-50 min-h-screen text-stone-900 pb-28 overflow-x-hidden w-full max-w-full">
      {isLoggedIn ? (
        <div className="max-w-5xl mx-auto px-4 py-8 md:py-12 w-full">
          {/* Dashboard Header Banner */}
          <div className="bg-stone-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-black text-2xl">
                {partnerProfile.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                    {partnerProfile.name}
                  </h2>
                  <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                    Active Partner
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-stone-400 mt-1">
                  {partnerProfile.email} • {partnerProfile.phone} • UPI:{" "}
                  <strong className="text-amber-400">
                    {partnerProfile.upi}
                  </strong>
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="bg-stone-800 hover:bg-stone-700 text-rose-400 border border-stone-700 px-5 py-2.5 rounded-xl font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-all self-start md:self-auto"
            >
              <LogOut className="w-4 h-4" /> Logout Dashboard
            </button>
          </div>

          {/* Live Earnings & Lead Statistics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs flex flex-col justify-between">
              <span className="text-xs text-stone-500 font-bold uppercase tracking-wider">
                Total Leads Submitted
              </span>
              <div className="text-3xl font-black text-stone-900 mt-3 flex items-center gap-2">
                {totalSubmittedCount}{" "}
                <span className="text-xs font-semibold text-stone-400">
                  leads
                </span>
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs flex flex-col justify-between">
              <span className="text-xs text-stone-500 font-bold uppercase tracking-wider">
                Verified Bookings
              </span>
              <div className="text-3xl font-black text-emerald-600 mt-3 flex items-center gap-2">
                {verifiedLeadsCount}{" "}
                <span className="text-xs font-semibold text-stone-400">
                  completed
                </span>
              </div>
            </div>
            <div className="bg-amber-500/10 p-6 rounded-2xl border border-amber-500/30 shadow-xs flex flex-col justify-between">
              <span className="text-xs text-amber-700 font-bold uppercase tracking-wider">
                Verified Payout Value
              </span>
              <div className="text-3xl font-black text-amber-600 mt-3">
                ₹{totalEstimatedEarnings.toLocaleString("en-IN")}
              </div>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Submit New Lead Form */}
            <div className="lg:col-span-1 bg-white rounded-3xl shadow-sm border border-stone-200 p-6 sm:p-8">
              <h3 className="text-base font-extrabold text-stone-900 mb-1 flex items-center gap-2">
                <Send className="w-4 h-4 text-amber-600" /> Submit New Lead
              </h3>
              <p className="text-xs text-stone-500 mb-5">
                Refer a client looking for event or tent services.
              </p>

              <form onSubmit={handleLeadSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter customer name"
                    value={custName}
                    onChange={(e) => setCustName(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-4 py-3 text-sm focus:outline-none focus:border-amber-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Customer Phone (10 digits) *
                  </label>
                  <input
                    type="tel"
                    required
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    title="Please enter a valid 10-digit mobile number"
                    placeholder="9876543210"
                    value={custPhone}
                    onChange={(e) => {
                      const digitsOnly = e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 10);
                      setCustPhone(digitsOnly);
                    }}
                    className="w-full rounded-xl border border-stone-300 px-4 py-3 text-sm focus:outline-none focus:border-amber-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Event Details &amp; Requirements *
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="e.g. Wedding Mandap Decor in , ~500 guests"
                    value={eventDesc}
                    onChange={(e) => setEventDesc(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-4 py-3 text-sm focus:outline-none focus:border-amber-600"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-3.5 rounded-xl text-sm transition-all shadow-md"
                >
                  Submit Lead (₹1,000 Reward)
                </button>
              </form>
            </div>

            {/* Submitted Leads History */}
            <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-stone-200 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-stone-100">
                  <h3 className="text-base font-extrabold text-stone-900 flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-600" /> My Submitted
                    Leads ({myLeads.length})
                  </h3>
                  <span className="text-xs font-semibold text-stone-400">
                    Directly synced with database
                  </span>
                </div>

                <div className="space-y-3 max-h-95 overflow-y-auto pr-1">
                  {myLeads.map((lead) => (
                    <div
                      key={lead.id}
                      className="p-4 rounded-2xl bg-stone-50 border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-extrabold text-stone-900">
                            {lead.customerName}
                          </p>
                          <span className="text-[10px] text-stone-500 font-mono">
                            {lead.customerPhone}
                          </span>
                        </div>
                        <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                          {lead.eventDetails}
                        </p>
                        <p className="text-[10px] text-stone-400 mt-1">
                          Submitted on: {lead.dateSubmitted}
                        </p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-stone-200">
                        <span className="font-black text-amber-600 text-sm">
                          ₹{lead.rewardAmount}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                            lead.status === "Verified & Paid"
                              ? "bg-emerald-100 text-emerald-800"
                              : lead.status === "Rejected"
                                ? "bg-rose-100 text-rose-800"
                                : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {lead.status}
                        </span>
                      </div>
                    </div>
                  ))}

                  {myLeads.length === 0 && (
                    <div className="text-center py-16 bg-stone-50/50 rounded-2xl border border-dashed border-stone-200">
                      <p className="text-sm font-semibold text-stone-500">
                        No leads submitted yet.
                      </p>
                      <p className="text-xs text-stone-400 mt-1">
                        Use the form on the left to submit your first referral.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                <span>
                  Payouts sent directly to:{" "}
                  <strong className="text-stone-800">
                    {partnerProfile.upi}
                  </strong>
                </span>
                <span className="text-amber-600 font-semibold">
                  Verified Payout Partner
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div>
          {/* MOBILE STICKY TOP AUTH BAR */}
          <div className="sticky top-0 md:hidden z-30 bg-stone-900/95 backdrop-blur-md px-4 py-2.5 border-b border-stone-800 flex items-center justify-between shadow-md w-full">
            <span className="text-xs font-bold text-amber-400">
              Partner Portal Access
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setModalMode("login")}
                className="bg-amber-600 text-white text-xs font-bold px-3.5 py-1.5 rounded-full shadow-xs"
              >
                Login
              </button>
              <button
                onClick={() => setModalMode("register")}
                className="bg-stone-800 text-stone-200 border border-stone-700 text-xs font-bold px-3 py-1.5 rounded-full"
              >
                Register
              </button>
            </div>
          </div>

          {/* 1. HERO SECTION */}
          <section className="bg-stone-950 text-white py-16 md:py-24 text-center px-4 w-full">
            <div className="max-w-4xl mx-auto">
              <span className="inline-block px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-5">
                Partner Reward Program
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                Refer Customers. Earn Big with {SITE_CONFIG.name}.
              </h1>
              <p className="text-sm sm:text-lg text-stone-300 mt-4 max-w-2xl mx-auto leading-relaxed">
                Register once as a Referral Partner, submit event leads, and
                earn <strong className="text-amber-400">₹1,000</strong> per
                successful booking plus milestone bonuses.
              </p>
            </div>
          </section>

          {/* 2. HOW IT WORKS */}
          <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 text-center mb-10">
              How It Works
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-stone-200 text-center shadow-xs">
                <div className="w-10 h-10 mx-auto rounded-full bg-amber-50 text-amber-600 font-extrabold text-base flex items-center justify-center mb-3 border border-amber-200">
                  1
                </div>
                <h3 className="font-bold text-stone-900 text-base">
                  Register Once
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 mt-2 leading-relaxed">
                  Sign up with unique Referral ID.
                </p>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-stone-200 text-center shadow-xs">
                <div className="w-10 h-10 mx-auto rounded-full bg-amber-50 text-amber-600 font-extrabold text-base flex items-center justify-center mb-3 border border-amber-200">
                  2
                </div>
                <h3 className="font-bold text-stone-900 text-base">
                  Submit Lead
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 mt-2 leading-relaxed">
                  Share client phone &amp; details.
                </p>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-stone-200 text-center shadow-xs">
                <div className="w-10 h-10 mx-auto rounded-full bg-amber-50 text-amber-600 font-extrabold text-base flex items-center justify-center mb-3 border border-amber-200">
                  3
                </div>
                <h3 className="font-bold text-stone-900 text-base">
                  We Close Deal
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 mt-2 leading-relaxed">
                  Our team manages the event.
                </p>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-stone-200 text-center shadow-xs">
                <div className="w-10 h-10 mx-auto rounded-full bg-amber-50 text-amber-600 font-extrabold text-base flex items-center justify-center mb-3 border border-amber-200">
                  4
                </div>
                <h3 className="font-bold text-stone-900 text-base">
                  Get Paid UPI
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 mt-2 leading-relaxed">
                  ₹1,000 + bonuses directly via UPI.
                </p>
              </div>
            </div>
          </section>

          {/* 3. REWARD STRUCTURE & PRIZE POOL */}
          <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div className="text-center mb-10">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
                Reward Structure &amp; Prize Pool
              </h2>
              <p className="text-sm sm:text-base text-stone-600 mt-2">
                Flat{" "}
                <strong className="text-stone-900">
                  ₹1,000 on every successful event
                </strong>{" "}
                plus milestone cash bonuses.
              </p>
              <div className="flex lg:hidden items-center justify-center gap-1.5 text-xs font-bold text-amber-600 mt-3 animate-pulse">
                <span>Swipe left/right to view all milestones</span>
                <span>← →</span>
              </div>
            </div>

            <div className="max-w-4xl mx-auto bg-amber-50 border border-amber-300 rounded-2xl p-6 text-center mb-8 shadow-sm">
              <div className="text-3xl sm:text-4xl font-black text-amber-600">
                ₹1,000{" "}
                <span className="text-xs sm:text-sm font-semibold text-stone-600">
                  / Event base reward
                </span>
              </div>
            </div>

            <div className="max-w-5xl mx-auto">
              <div className="flex lg:grid lg:grid-cols-4 gap-5 overflow-x-auto lg:overflow-visible pb-4 lg:pb-0 pt-2 px-1 snap-x scrollbar-thin scrollbar-thumb-amber-500">
                <div className="min-w-65 sm:min-w-70 lg:min-w-0 snap-center bg-white p-6 rounded-2xl border-2 border-stone-300 text-center shadow-md flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold text-stone-600 uppercase">
                      10 Events
                    </span>
                    <div className="text-2xl font-black text-emerald-600 mt-2">
                      + ₹1,000
                    </div>
                    <p className="text-xs text-stone-600 mt-1">
                      Additional Bonus
                    </p>
                  </div>
                  <div className="mt-6 pt-3 border-t border-stone-200 bg-stone-100 -mx-6 -mb-6 p-3 rounded-b-2xl">
                    <span className="text-xs sm:text-sm font-bold text-stone-800">
                      Total: ₹11,000
                    </span>
                  </div>
                </div>

                <div className="min-w-65 sm:min-w-70 lg:min-w-0 snap-center bg-white p-6 rounded-2xl border-2 border-stone-300 text-center shadow-md flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold text-stone-600 uppercase">
                      25 Events
                    </span>
                    <div className="text-2xl font-black text-emerald-600 mt-2">
                      + ₹2,500
                    </div>
                    <p className="text-xs text-stone-600 mt-1">
                      Additional Bonus
                    </p>
                  </div>
                  <div className="mt-6 pt-3 border-t border-stone-200 bg-stone-100 -mx-6 -mb-6 p-3 rounded-b-2xl">
                    <span className="text-xs sm:text-sm font-bold text-stone-800">
                      Total: ₹28,500
                    </span>
                  </div>
                </div>

                <div className="min-w-65 sm:min-w-70 lg:min-w-0 snap-center bg-white p-6 rounded-2xl border-2 border-amber-500 text-center shadow-md flex flex-col justify-between relative">
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-600 text-white text-[10px] font-bold uppercase px-3 py-0.5 rounded-full shadow-xs">
                    Top Performer
                  </span>
                  <div>
                    <span className="text-xs font-bold text-stone-600 uppercase mt-1 block">
                      50 Events
                    </span>
                    <div className="text-2xl font-black text-emerald-600 mt-2">
                      + ₹10,000
                    </div>
                    <p className="text-xs text-stone-600 mt-1">
                      Additional Bonus
                    </p>
                  </div>
                  <div className="mt-6 pt-3 border-t border-amber-200 bg-amber-50 -mx-6 -mb-6 p-3 rounded-b-2xl">
                    <span className="text-xs sm:text-sm font-bold text-stone-900">
                      Total: ₹63,500
                    </span>
                  </div>
                </div>

                <div className="min-w-65 sm:min-w-70 lg:min-w-0 snap-center bg-white p-6 rounded-2xl border-2 border-amber-600 text-center shadow-md flex flex-col justify-between relative">
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-700 text-white text-[10px] font-bold uppercase px-3 py-0.5 rounded-full shadow-xs">
                    Grand Milestone
                  </span>
                  <div>
                    <span className="text-xs font-bold text-stone-600 uppercase mt-1 block">
                      100 Events
                    </span>
                    <div className="text-2xl font-black text-emerald-600 mt-2">
                      + ₹25,000
                    </div>
                    <p className="text-xs text-stone-600 mt-1">
                      Additional Bonus
                    </p>
                  </div>
                  <div className="mt-6 pt-3 border-t border-amber-200 bg-amber-50 -mx-6 -mb-6 p-3 rounded-b-2xl">
                    <span className="text-xs sm:text-sm font-bold text-stone-900">
                      Total: ₹1,38,500
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 4. IMPORTANT PROGRAM RULES */}
          <section className="py-8 max-w-3xl mx-auto px-4 w-full">
            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs">
              <h3 className="font-bold text-stone-900 text-sm sm:text-base mb-3">
                Important Program Rules
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-stone-600 list-disc pl-5 leading-relaxed">
                <li>
                  First valid registered referral gets credit for the customer.
                </li>
                <li>One event booking generates one referral reward.</li>
                <li>
                  Rewards are payable after event completion and full payment
                  collection.
                </li>
              </ul>
            </div>
          </section>

          {/* 5. READY TO START EARNING (CTA) */}
          <section className="py-14 max-w-4xl mx-auto px-4 w-full">
            <div className="bg-stone-950 text-white rounded-3xl p-8 sm:p-12 text-center shadow-xl">
              <h2 className="text-2xl sm:text-3xl font-extrabold">
                Ready to Start Earning?
              </h2>
              <p className="text-stone-300 text-sm sm:text-base mt-3 max-w-lg mx-auto leading-relaxed">
                Access your Partner Dashboard to submit new customer referrals
                and track payouts.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
                <button
                  onClick={() => setModalMode("login")}
                  className="bg-amber-600 hover:bg-amber-500 text-white font-bold px-8 py-3.5 rounded-full text-sm transition-all shadow-lg"
                >
                  Partner Login
                </button>
                <button
                  onClick={() => setModalMode("register")}
                  className="bg-stone-800 hover:bg-stone-700 border border-stone-700 text-white font-bold px-8 py-3.5 rounded-full text-sm transition-all"
                >
                  New Partner Registration
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* MODALS FOR LOGIN / REGISTER */}
      {modalMode !== "none" && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 relative shadow-2xl">
            <button
              onClick={() => setModalMode("none")}
              className="absolute top-5 right-5 text-stone-400 hover:text-stone-700 font-bold text-xl"
            >
              ✕
            </button>

            {modalMode === "login" ? (
              <div>
                <h3 className="text-xl font-extrabold text-stone-900 mb-1">
                  Partner Login
                </h3>
                <p className="text-xs sm:text-sm text-stone-500 mb-6">
                  Log in to submit leads and track your rewards.
                </p>

                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="Your-Gmail@GMAIL.COM"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-4 py-3 text-sm focus:outline-none focus:border-amber-600 uppercase font-mono"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-stone-700">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={handleSupabaseForgotPassword}
                        className="text-xs text-amber-600 font-semibold hover:underline"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-4 py-3 text-sm focus:outline-none focus:border-amber-600"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3.5 rounded-xl text-sm transition-colors shadow-md mt-2"
                  >
                    Login to Dashboard
                  </button>
                </form>

                <p className="text-center text-xs sm:text-sm text-stone-500 mt-5">
                  No account yet?{" "}
                  <button
                    onClick={() => setModalMode("register")}
                    className="text-amber-600 font-bold hover:underline"
                  >
                    Register here
                  </button>
                </p>
              </div>
            ) : (
              <div>
                <h3 className="text-xl font-extrabold text-stone-900 mb-1">
                  New Partner Registration
                </h3>
                <p className="text-xs sm:text-sm text-stone-500 mb-5">
                  Register with your UPI ID for quick payouts.
                </p>

                <form onSubmit={handleRegister} className="space-y-3.5">
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-4 py-3 text-sm focus:outline-none focus:border-amber-600"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Email Address"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-4 py-3 text-sm focus:outline-none focus:border-amber-600"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Mobile Number"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-4 py-3 text-sm focus:outline-none focus:border-amber-600"
                  />
                  <input
                    type="text"
                    required
                    placeholder="UPI ID for Payouts (e.g. rishi@oksbi)"
                    value={upiInput}
                    onChange={(e) => setUpiInput(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-4 py-3 text-sm focus:outline-none focus:border-amber-600"
                  />
                  <input
                    type="password"
                    required
                    placeholder="Create Password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-4 py-3 text-sm focus:outline-none focus:border-amber-600"
                  />
                  <button
                    type="submit"
                    className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3.5 rounded-xl text-sm transition-colors shadow-md mt-2"
                  >
                    Register Account
                  </button>
                </form>

                <p className="text-center text-xs sm:text-sm text-stone-500 mt-4">
                  Already have an account?{" "}
                  <button
                    onClick={() => setModalMode("login")}
                    className="text-amber-600 font-bold hover:underline"
                  >
                    Login here
                  </button>
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Owner / Admin Access Link */}
      <div className="text-center mt-12">
        <a
          href="/admin"
          className="text-xs text-stone-400 hover:text-amber-600 font-semibold inline-flex items-center gap-1 transition-colors"
        >
          Owner / Admin Access <ArrowRight className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
}
