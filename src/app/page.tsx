"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarClock, Check, Clock, Plus, Sparkles, UserCheck, Users } from "lucide-react";

interface ServiceItem {
  id: string;
  name: string;
  category: string;
  durationMin: number;
  price: number;
  isAddon: boolean;
}

interface Booking {
  id: string;
  tokenCode: string;
  customerName: string;
  phone: string;
  staffName: string;
  servicesJson: string;
  slotTime: string;
  totalMin: number;
  totalPrice: number;
  status: string;
  isWalkIn: boolean;
}

const STAFF_LIST = ["Maya (Senior Stylist)", "Karan (Barber)", "Priya (Esthetician)"];
const SLOTS = ["10:00 AM", "11:00 AM", "12:00 PM", "02:30 PM", "04:00 PM", "05:30 PM", "07:00 PM"];
const STATUS_FLOW = ["BOOKED", "CHECKED_IN", "IN_CHAIR", "COMPLETED"] as const;

export default function EaziBookPage() {
  const [tab, setTab] = useState<"builder" | "queue" | "staff">("builder");
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  // Visual Service Builder State (inspired by Crust / Carte videos)
  const [builderStep, setBuilderStep] = useState<"Service" | "Add-ons" | "Slot">("Service");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [staffName, setStaffName] = useState(STAFF_LIST[0]);
  const [slotTime, setSlotTime] = useState(SLOTS[1]);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [isWalkIn, setIsWalkIn] = useState(false);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/bookings", { cache: "no-store" });
      const data = await res.json();
      setServices(data.services || []);
      setBookings(data.bookings || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleService = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const selectedServices = useMemo(
    () => services.filter((s) => selectedIds.includes(s.id)),
    [services, selectedIds]
  );

  const totalPrice = selectedServices.reduce((s, item) => s + item.price, 0);
  const totalMin = selectedServices.reduce((s, item) => s + item.durationMin, 0);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedServices.length === 0) return notify("Pick at least 1 service");
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName,
        phone,
        staffName,
        services: selectedServices.map((s) => s.name),
        slotTime: isWalkIn ? "Walk-In Now" : slotTime,
        totalMin,
        totalPrice,
        isWalkIn,
      }),
    });
    const data = await res.json();
    if (!res.ok) return notify(data.error || "Booking failed");
    setCustomerName("");
    setPhone("");
    setSelectedIds([]);
    setBuilderStep("Service");
    notify(`Confirmed ${data.booking.tokenCode}!`);
    setTab("queue");
    loadData();
  };

  const advanceStatus = async (b: Booking) => {
    const idx = STATUS_FLOW.indexOf(b.status as (typeof STATUS_FLOW)[number]);
    if (idx < 0 || idx === STATUS_FLOW.length - 1) return;
    const next = STATUS_FLOW[idx + 1];
    const res = await fetch("/api/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: b.id, status: next }),
    });
    if (res.ok) {
      notify(`${b.tokenCode} → ${next}`);
      loadData();
    }
  };

  return (
    <div className="min-h-screen bg-[#E3EBF0] pb-24">
      <header className="sticky top-0 z-30 bg-[#0B5374] text-white shadow-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAB308] text-[#0B5374]">
              <CalendarClock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold">EaziBook</h1>
              <p className="text-[11px] text-[#99DBE5]">
                Visual Service Builder & Walk-In Queue • Preview Mode
              </p>
            </div>
          </div>
          <span className="rounded-full bg-white/15 px-3 py-1 font-mono text-xs font-bold text-[#EAB308]">
            {bookings.filter((b) => b.status !== "COMPLETED").length} Active
          </span>
        </div>
      </header>

      {toast && (
        <div className="fixed left-1/2 top-16 z-50 -translate-x-1/2 rounded-full bg-[#0B5374] px-5 py-2 text-xs font-bold text-white shadow-xl ring-2 ring-[#EAB308]">
          {toast}
        </div>
      )}

      <main className="mx-auto max-w-5xl px-4 pt-5">
        {loading ? (
          <div className="h-64 animate-pulse rounded-3xl bg-white/80" />
        ) : (
          <>
            {tab === "builder" && (
              <div className="grid gap-5 md:grid-cols-5">
                {/* Left: Step-by-Step Visual Builder */}
                <div className="md:col-span-3 rounded-3xl bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-extrabold text-[#0B5374]">Build Your Session</h2>
                    <button
                      type="button"
                      onClick={() => {
                        const main = services.filter((s) => !s.isAddon);
                        const pick = main[Math.floor(Math.random() * main.length)];
                        if (pick) setSelectedIds([pick.id]);
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-[#99DBE5]/50 px-3 py-1 text-xs font-bold text-[#0B5374]"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#EAB308]" /> Surprise Me
                    </button>
                  </div>

                  {/* Builder Tabs */}
                  <div className="mt-4 flex gap-2 border-b border-[#E3EBF0] pb-3">
                    {(["Service", "Add-ons", "Slot"] as const).map((step) => (
                      <button
                        key={step}
                        onClick={() => setBuilderStep(step)}
                        className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                          builderStep === step
                            ? "bg-[#0B5374] text-white"
                            : "bg-[#E3EBF0] text-[#0B5374]"
                        }`}
                      >
                        {step}
                      </button>
                    ))}
                  </div>

                  {builderStep !== "Slot" && (
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      {services
                        .filter((s) => (builderStep === "Add-ons" ? s.isAddon : !s.isAddon))
                        .map((item) => {
                          const picked = selectedIds.includes(item.id);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => toggleService(item.id)}
                              className={`flex flex-col justify-between rounded-2xl border-2 p-4 text-left transition ${
                                picked
                                  ? "border-[#EAB308] bg-[#99DBE5]/25"
                                  : "border-[#E3EBF0] bg-[#E3EBF0]/30 hover:border-[#5CB2C7]"
                              }`}
                            >
                              <div className="flex items-start justify-between">
                                <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#5CB2C7]">
                                  {item.category}
                                </span>
                                <span
                                  className={`flex h-6 w-6 items-center justify-center rounded-full ${
                                    picked ? "bg-[#EAB308] text-[#0B5374]" : "bg-white text-[#5CB2C7]"
                                  }`}
                                >
                                  {picked ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                                </span>
                              </div>
                              <p className="mt-2.5 text-sm font-extrabold text-[#0B5374]">{item.name}</p>
                              <div className="mt-2 flex items-center justify-between text-xs font-semibold text-[#0B5374]/70">
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3.5 w-3.5" /> {item.durationMin}m
                                </span>
                                <span className="font-mono text-sm font-black text-[#0B5374]">₹{item.price}</span>
                              </div>
                            </button>
                          );
                        })}
                    </div>
                  )}

                  {builderStep === "Slot" && (
                    <div className="mt-4 space-y-4">
                      <div>
                        <p className="text-xs font-bold text-[#5CB2C7]">Select Specialist</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {STAFF_LIST.map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => setStaffName(st)}
                              className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
                                staffName === st ? "bg-[#0B5374] text-white" : "bg-[#E3EBF0] text-[#0B5374]"
                              }`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </div>
                      <label className="flex items-center gap-2 text-xs font-bold text-[#0B5374]">
                        <input
                          type="checkbox"
                          checked={isWalkIn}
                          onChange={(e) => setIsWalkIn(e.target.checked)}
                          className="h-4 w-4 accent-[#0B5374]"
                        />
                        Walk-In Customer (Join Live Queue Now)
                      </label>
                      {!isWalkIn && (
                        <div className="flex flex-wrap gap-2">
                          {SLOTS.map((sl) => (
                            <button
                              key={sl}
                              type="button"
                              onClick={() => setSlotTime(sl)}
                              className={`rounded-xl px-3 py-2 font-mono text-xs font-bold ${
                                slotTime === sl ? "bg-[#EAB308] text-[#0B5374]" : "bg-[#E3EBF0] text-[#0B5374]"
                              }`}
                            >
                              {sl}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Right: Live Session Summary & Confirm */}
                <form onSubmit={handleBook} className="md:col-span-2 flex flex-col justify-between rounded-3xl bg-[#0B5374] p-6 text-white shadow-xl">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#99DBE5]">
                      Live Booking Summary
                    </p>
                    <div className="mt-3 flex items-baseline justify-between">
                      <span className="font-mono text-3xl font-black text-[#EAB308]">₹{totalPrice}</span>
                      <span className="font-mono text-xs text-[#99DBE5]">{totalMin} mins total</span>
                    </div>

                    <div className="mt-4 space-y-1.5 rounded-2xl bg-white/10 p-3.5 text-xs">
                      {selectedServices.length === 0 ? (
                        <p className="text-[#99DBE5]">Tap services on the left to build your session.</p>
                      ) : (
                        selectedServices.map((s) => (
                          <div key={s.id} className="flex justify-between">
                            <span>{s.name}</span>
                            <span className="font-mono font-bold">₹{s.price}</span>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="mt-4 space-y-2.5">
                      <input
                        required
                        placeholder="Customer Name"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full rounded-xl bg-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-[#99DBE5]/70 outline-none"
                      />
                      <input
                        required
                        maxLength={10}
                        placeholder="10-digit Mobile"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                        className="w-full rounded-xl bg-white/15 px-3.5 py-2.5 font-mono text-sm text-white placeholder:text-[#99DBE5]/70 outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={selectedServices.length === 0}
                    className="mt-5 w-full rounded-xl bg-[#EAB308] py-3.5 text-sm font-extrabold text-[#0B5374] disabled:opacity-50"
                  >
                    Confirm Booking ({isWalkIn ? "Walk-In" : slotTime})
                  </button>
                </form>
              </div>
            )}

            {tab === "queue" && (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {bookings.map((b) => {
                  const list: string[] = JSON.parse(b.servicesJson || "[]");
                  return (
                    <div key={b.id} className="rounded-3xl bg-white p-5 shadow-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-black text-[#5CB2C7]">{b.tokenCode}</span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                            b.status === "IN_CHAIR"
                              ? "bg-[#EAB308] text-[#0B5374]"
                              : "bg-[#99DBE5]/60 text-[#0B5374]"
                          }`}
                        >
                          {b.status}
                        </span>
                      </div>
                      <h3 className="mt-2 text-base font-extrabold text-[#0B5374]">{b.customerName}</h3>
                      <p className="text-xs text-[#0B5374]/70">{b.staffName} • {b.slotTime}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {list.map((s) => (
                          <span key={s} className="rounded-lg bg-[#E3EBF0] px-2 py-1 text-[11px] font-semibold">
                            {s}
                          </span>
                        ))}
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-[#E3EBF0] pt-3">
                        <span className="font-mono text-sm font-black text-[#0B5374]">
                          ₹{b.totalPrice} ({b.totalMin}m)
                        </span>
                        {b.status !== "COMPLETED" && (
                          <button
                            onClick={() => advanceStatus(b)}
                            className="rounded-xl bg-[#0B5374] px-3 py-1.5 text-xs font-bold text-white"
                          >
                            Next Stage
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {tab === "staff" && (
              <div className="grid gap-4 md:grid-cols-3">
                {STAFF_LIST.map((st) => {
                  const assigned = bookings.filter((b) => b.staffName === st);
                  const rev = assigned.reduce((s, b) => s + b.totalPrice, 0);
                  return (
                    <div key={st} className="rounded-3xl bg-white p-6 shadow-sm">
                      <UserCheck className="h-6 w-6 text-[#5CB2C7]" />
                      <h3 className="mt-2 text-base font-extrabold text-[#0B5374]">{st}</h3>
                      <p className="mt-1 text-xs text-[#0B5374]/65">{assigned.length} bookings today</p>
                      <p className="mt-3 font-mono text-2xl font-black text-[#EAB308]">₹{rev}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      <nav className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full bg-[#0B5374] p-1.5 text-white shadow-2xl">
        {[
          { key: "builder", label: "Book", icon: Sparkles },
          { key: "queue", label: "Queue", icon: CalendarClock },
          { key: "staff", label: "Staff", icon: Users },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key as typeof tab)}
            className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
              tab === key ? "bg-[#EAB308] text-[#0B5374]" : "text-[#99DBE5] hover:text-white"
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
