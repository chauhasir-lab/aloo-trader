import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://cxjmwjljjnuthcrmnbqb.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN4am13amxqam51dGhjcm1uYnFiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzcwOTYzMzUsImV4cCI6MjA5MjY3MjMzNX0.ynRaceAT1uWcsPOJ_5vY_8NKolM3EaWKQajUEk4sLz8";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const useSupabaseTable = (tableName) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      try {
        setLoading(true);
        const { data: rows, error: err } = await supabase.from(tableName).select("*").order("created_at", { ascending: false });
        if (err) { console.error(`❌ FETCH (${tableName}):`, err); return; }
        if (rows && isMounted) setData(rows);
      } catch (e) { console.error(e); }
      finally { if (isMounted) setLoading(false); }
    };
    fetchData();
    return () => { isMounted = false; };
  }, [tableName]);

  const addItem = async (item) => {
    try {
      const { data: d, error: err } = await supabase.from(tableName).insert([{ ...item, created_at: new Date().toISOString() }]).select();
      if (err) { alert(`❌ Error: ${err.message}`); return null; }
      if (d && d.length > 0) {
        setData(prev => [d[0], ...prev]);
        return d[0];
      }
    } catch (e) { alert(`Error: ${e.message}`); }
  };

  const editItem = async (id, updates) => {
    try {
      const { error: err } = await supabase.from(tableName).update(updates).eq("id", id);
      if (err) { alert(`Error: ${err.message}`); return false; }
      setData(prev => prev.map(x => x.id === id ? { ...x, ...updates } : x));
      return true;
    } catch (e) { alert(`Error: ${e.message}`); }
  };

  const deleteItem = async (id) => {
    try {
      const { error: err } = await supabase.from(tableName).delete().eq("id", id);
      if (err) { alert(`Error: ${err.message}`); return false; }
      setData(prev => prev.filter(x => x.id !== id));
      return true;
    } catch (e) { alert(`Error: ${e.message}`); }
  };

  return { data, loading, addItem, editItem, deleteItem };
};

const uid = () => Math.random().toString(36).slice(2, 9).toUpperCase();
const fmt = (n, d = 0) => (isNaN(n) || n === null || n === undefined ? "0" : Number(n).toLocaleString("en-IN", { maximumFractionDigits: d, minimumFractionDigits: d }));
const today = () => new Date().toISOString().slice(0, 10);

const downloadCSV = (filename, headers, rows) => {
  const csvContent = [headers, ...rows]
    .map(r => r.map(cell => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const clr = { 
  bg: "#0f1117", card: "#1a1d26", card2: "#22263a", accent: "#f5a623", green: "#22c55e", 
  red: "#ef4444", blue: "#3b82f6", purple: "#a855f7", muted: "#a0aec0", border: "#2d3148", text: "#f1f5f9", orange: "#f97316"
};

const Badge = ({ v, color = clr.accent }) => (
  <span style={{ background: color + "22", color, borderRadius: 4, padding: "4px 10px", fontSize: 13, fontWeight: 700, display: "inline-block" }}>
    {v}
  </span>
);

const getRemainingBags = (purchase, dispatches = []) => {
  const dispatchedBags = dispatches.flatMap(d => d.lot_details || []).filter(i => i.lot_number === purchase.lot_id).reduce((sum, i) => sum + (parseFloat(i.purchase_bags) || 0), 0);
  const totalUsableBags = (parseFloat(purchase.manual_bags) || 0) - (parseFloat(purchase.dagi_bags) || 0);
  return totalUsableBags - dispatchedBags;
};

const dispatchTime = (d) => {
  const ts = new Date(d.date || d.created_at).getTime();
  return isNaN(ts) ? 0 : ts;
};

const s = {
  screen: { minHeight: "100vh", background: clr.bg, color: clr.text, fontFamily: "system-ui, sans-serif", maxWidth: 480, margin: "0 auto", position: "relative", fontSize: "15px" },
  header: { background: clr.card, padding: "14px 16px", borderBottom: `1px solid ${clr.border}`, position: "sticky", top: 0, zIndex: 100, display: "flex", justifyContent: "space-between", alignItems: "center" },
  card: { background: clr.card, borderRadius: 12, padding: 14, marginBottom: 10, border: `1px solid ${clr.border}` },
  card2: { background: clr.card2, borderRadius: 10, padding: 12, marginBottom: 8, border: `1px solid ${clr.border}` },
  rowBetween: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  row: { display: "flex", alignItems: "center", gap: 8 },
  input: { width: "100%", background: clr.card2, border: `1px solid ${clr.border}`, borderRadius: 8, padding: "10px 12px", color: clr.text, fontSize: "15px", boxSizing: "border-box", outline: "none" },
  select: { width: "100%", background: clr.card2, border: `1px solid ${clr.border}`, borderRadius: 8, padding: "10px 12px", color: clr.text, fontSize: "15px", boxSizing: "border-box", outline: "none" },
  label: { fontSize: "12px", color: clr.muted, marginBottom: 4, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 },
  btn: (bg = clr.accent, txt = "#000") => ({ background: bg, color: txt, border: "none", borderRadius: 8, padding: "12px 16px", fontWeight: 700, fontSize: "15px", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, justifyContent: "center", width: "100%" }),
  btnSm: (bg = clr.card2, txt = clr.text) => ({ background: bg, color: txt, border: `1px solid ${clr.border}`, borderRadius: 6, padding: "6px 10px", fontWeight: 600, fontSize: "13px", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }),
  content: { padding: 14, paddingBottom: 90 },
  navBar: { position: "fixed", bottom: 0, left: 0, right: 0, maxWidth: 480, margin: "0 auto", background: clr.card, borderTop: `1px solid ${clr.border}`, display: "flex", zIndex: 200 },
  navItem: (active) => ({ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", padding: "12px 2px", gap: 2, background: "none", border: "none", color: active ? clr.accent : clr.muted, fontSize: "15px", cursor: "pointer" }),
  divider: { height: 1, background: clr.border, margin: "10px 0" }
};

const Icon = ({ name, size = 18, color = clr.text }) => {
  const icons = {
    add: "M12 4v16m8-8H4", x: "M6 18L18 6M6 6l12 12", trash: "M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16",
    edit: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z",
    info: "M12 16v-4m0-4h.01M22 12a10 10 0 11-20 0 10 10 0 0120 0z"
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name] || icons.info} /></svg>;
};

const Field = ({ label, children }) => <div style={{ marginBottom: 12 }}><div style={s.label}>{label}</div>{children}</div>;
const Modal = ({ open, onClose, title, children }) => !open ? null : <div style={{ position: "fixed", inset: 0, background: "#000c", zIndex: 1000, display: "flex", alignItems: "flex-end" }}><div style={{ background: clr.card, borderRadius: "20px 20px 0 0", width: "100%", maxWidth: 480, maxHeight: "92vh", display: "flex", flexDirection: "column", border: `1px solid ${clr.border}` }}><div style={{ ...s.rowBetween, padding: 14, borderBottom: `1px solid ${clr.border}` }}><span style={{ fontWeight: 700, fontSize: 16 }}>{title}</span><button onClick={onClose} style={s.btnSm()}><Icon name="x" size={14} /></button></div><div style={{ overflowY: "auto", padding: "0 14px 20px" }}>{children}</div></div></div>;

// ===== DISPATCH ANALYTICS & PARTYWISE BREAKDOWN =====
const DispatchAnalyticsScreen = ({ dispatches, parties, coldStorages, purchases, payments, coldPayments, mandis }) => {
  const partyWiseSummary = parties.map(party => {
    const partyDispatches = dispatches.filter(d => d.destination_party_id === party.id);

    const gpBreakdown = [...partyDispatches].sort((a, b) => dispatchTime(b) - dispatchTime(a)).map(d => {
      const purchaseCost = (d.lot_details || []).reduce((s, item) => s + (parseFloat(item.purchase_lot_value) || 0), 0);
      const saleValue = parseFloat(d.total_mandi_sale_amount) || 0;
      const expenses = parseFloat(d.total_expenses) || 0;
      const sold = saleValue > 0;
      const margin = sold ? (saleValue - purchaseCost - expenses) : null;
      return {
        gatepass_id: d.gatepass_id,
        vehicle_number: d.vehicle_number,
        date: d.date,
        bags: (d.lot_details || []).reduce((s, i) => s + (parseFloat(i.purchase_bags) || 0), 0),
        mandiName: mandis?.find(m => m.id === d.mandi_id)?.name || "N/A",
        purchaseCost,
        saleValue,
        expenses,
        sold,
        margin
      };
    });

    const totalBags = gpBreakdown.reduce((sum, g) => sum + g.bags, 0);
    const totalDispatchValue = gpBreakdown.reduce((sum, g) => sum + g.purchaseCost, 0);
    const totalSaleReceived = gpBreakdown.reduce((sum, g) => sum + g.saleValue, 0);
    const soldPurchaseCost = gpBreakdown.filter(g => g.sold).reduce((sum, g) => sum + g.purchaseCost, 0);
    const totalExpenses = gpBreakdown.filter(g => g.sold).reduce((sum, g) => sum + g.expenses, 0);
    const netMargin = totalSaleReceived - soldPurchaseCost - totalExpenses;

    const partyGps = partyDispatches.map(d => d.gatepass_id);
    const totalPaymentsRec = payments.filter(p => partyGps.includes(p.gatepass_id)).reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);

    const pendingDue = totalSaleReceived - totalPaymentsRec;

    return {
      partyId: party.id,
      partyName: party.name,
      totalDispatchValue,
      totalSaleReceived,
      totalExpenses,
      netMargin,
      totalPaymentsRec,
      pendingDue,
      totalBags,
      dispatchCount: partyDispatches.length,
      lastActivity: Math.max(0, ...partyDispatches.map(dispatchTime)),
      gpBreakdown
    };
  }).filter(p => p.dispatchCount > 0 || p.totalDispatchValue > 0)
    .sort((a, b) => b.lastActivity - a.lastActivity);

  const coldWiseSummary = coldStorages.map(cs => {
    let totalColdDispatchValue = 0;
    let totalBagsDispatched = 0;

    dispatches.forEach(d => {
      (d.lot_details || []).forEach(l => {
        const matchedPurchase = purchases.find(p => p.lot_id === l.lot_number);
        if (matchedPurchase && matchedPurchase.cold_storage_id === cs.id) {
          totalColdDispatchValue += parseFloat(l.purchase_lot_value) || 0;
          totalBagsDispatched += parseFloat(l.purchase_bags) || 0;
        }
      });
    });

    const totalPaidBack = coldPayments.filter(cp => cp.cold_storage_id === cs.id).reduce((sum, cp) => sum + (parseFloat(cp.amount) || 0), 0);
    const duePayable = totalColdDispatchValue - totalPaidBack;

    return { coldId: cs.id, coldName: cs.name, totalColdDispatchValue, totalBagsDispatched, totalPaidBack, duePayable };
  }).filter(c => c.totalColdDispatchValue > 0 || c.totalPaidBack > 0);

  const grandDispatchValue = partyWiseSummary.reduce((sum, p) => sum + p.totalDispatchValue, 0);
  const grandSaleReceived = partyWiseSummary.reduce((sum, p) => sum + p.totalSaleReceived, 0);
  const grandNetMargin = partyWiseSummary.reduce((sum, p) => sum + p.netMargin, 0);
  const grandTotalBags = dispatches.reduce((sum, d) => sum + (d.lot_details || []).reduce((s2, i) => s2 + (parseFloat(i.purchase_bags) || 0), 0), 0);

  return (
    <div style={s.content}>
      <div style={{ fontWeight: 800, fontSize: 17, marginBottom: 12, color: clr.accent }}>
        🚚 Dispatch Value & Settlements Summary
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
        <div style={{ ...s.card2, background: clr.blue + "18", border: `1px solid ${clr.blue}` }}>
          <div style={s.label}>Total GP Dispatch (Purchase) Value</div>
          <div style={{ fontSize: 18, fontWeight: 900, color: clr.blue }}>₹{fmt(grandDispatchValue)}</div>
        </div>
        <div style={{ ...s.card2, background: clr.green + "18", border: `1px solid ${clr.green}` }}>
          <div style={s.label}>Total Mandi Sale Received</div>
          <div style={{ fontSize: 18, fontWeight: 900, color: clr.green }}>₹{fmt(grandSaleReceived)}</div>
        </div>
      </div>
      <div style={{ ...s.card2, background: clr.accent + "18", border: `1px solid ${clr.accent}`, marginBottom: 8 }}>
        <div style={s.rowBetween}>
          <span style={s.label}>Total Bags Dispatched (All Trucks)</span>
          <span style={{ fontSize: 18, fontWeight: 900, color: clr.accent }}>{fmt(grandTotalBags)} Bags</span>
        </div>
      </div>
      <div style={{ ...s.card2, background: grandNetMargin >= 0 ? clr.green + "18" : clr.red + "18", border: `1px solid ${grandNetMargin >= 0 ? clr.green : clr.red}`, marginBottom: 14 }}>
        <div style={s.rowBetween}>
          <span style={s.label}>Overall Realized Net Profit / Loss</span>
          <span style={{ fontSize: 18, fontWeight: 900, color: grandNetMargin >= 0 ? clr.green : clr.red }}>
            {grandNetMargin >= 0 ? "+" : ""}₹{fmt(grandNetMargin)}
          </span>
        </div>
      </div>

      <div style={{ ...s.label, fontSize: "13px", color: clr.text, marginBottom: 8, textTransform: "none" }}>
        🏢 Party-Wise Dispatch, Sale & Real Profit/Loss
      </div>

      {partyWiseSummary.length === 0 ? (
        <div style={{ ...s.card, color: clr.muted, textAlign: "center", padding: 16 }}>
          Koi party dispatch record nahi mila.
        </div>
      ) : (
        partyWiseSummary.map(p => (
          <div key={p.partyId} style={{ ...s.card, borderLeft: `4px solid ${clr.purple}` }}>
            <div style={s.rowBetween}>
              <span style={{ fontWeight: 800, fontSize: 16, color: clr.text }}>{p.partyName}</span>
              <Badge v={`${p.dispatchCount} Trucks`} color={clr.purple} />
            </div>
            <div style={s.divider} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, fontSize: 13 }}>
              <div>
                <span style={{ color: clr.muted, fontSize: 11 }}>GP DISPATCHED PURCHASE COST</span>
                <div style={{ fontWeight: 700, color: clr.blue, fontSize: 15 }}>₹{fmt(p.totalDispatchValue)}</div>
              </div>
              <div>
                <span style={{ color: clr.muted, fontSize: 11 }}>TOTAL MANDI SALE VALUE</span>
                <div style={{ fontWeight: 700, color: clr.green, fontSize: 15 }}>₹{fmt(p.totalSaleReceived)}</div>
              </div>
              <div>
                <span style={{ color: clr.muted, fontSize: 11 }}>MANDI EXPENSES</span>
                <div style={{ fontWeight: 600, color: clr.orange }}>₹{fmt(p.totalExpenses)}</div>
              </div>
              <div>
                <span style={{ color: clr.muted, fontSize: 11 }}>CASH RECEIVED</span>
                <div style={{ fontWeight: 600, color: clr.text }}>₹{fmt(p.totalPaymentsRec)}</div>
              </div>
              <div style={{ gridColumn: "1 / span 2" }}>
                <span style={{ color: clr.muted, fontSize: 11 }}>TOTAL BAGS DISPATCHED</span>
                <div style={{ fontWeight: 700, color: clr.accent, fontSize: 15 }}>{fmt(p.totalBags)} Bags</div>
              </div>
            </div>

            <div style={{ ...s.card2, marginTop: 10, marginBottom: 0, background: p.netMargin >= 0 ? clr.green + "14" : clr.red + "14", border: `1px solid ${p.netMargin >= 0 ? clr.green : clr.red}` }}>
              <div style={s.rowBetween}>
                <span style={{ fontSize: 12, color: clr.muted, fontWeight: 700 }}>NET PROFIT / LOSS (Sale − Purchase Cost − Expenses)</span>
                <strong style={{ fontSize: 16, color: p.netMargin >= 0 ? clr.green : clr.red }}>
                  {p.netMargin >= 0 ? "+" : ""}₹{fmt(p.netMargin)}
                </strong>
              </div>
            </div>

            <div style={{ ...s.rowBetween, marginTop: 10, fontSize: 12 }}>
              <span style={{ color: clr.muted }}>PENDING PAYMENT DUE (from party)</span>
              <strong style={{ color: p.pendingDue > 0 ? clr.red : clr.green }}>₹{fmt(p.pendingDue)}</strong>
            </div>

            {p.gpBreakdown.length > 0 && (
              <div style={{ background: clr.card2, borderRadius: 8, padding: 8, marginTop: 10 }}>
                <div style={{ ...s.label, fontSize: "11px", color: clr.accent, marginBottom: 4 }}>🚚 Truck-wise (GP) Cost vs Sale vs Margin</div>
                {p.gpBreakdown.map((gp, gIdx) => (
                  <div key={gIdx} style={{ fontSize: 12, borderBottom: gIdx !== p.gpBreakdown.length - 1 ? `1px solid ${clr.border}` : "none", padding: "5px 0" }}>
                    <div style={s.rowBetween}>
                      <span><strong>GP: {gp.gatepass_id}</strong> ({gp.vehicle_number})</span>
                      <span style={{ color: clr.muted, fontSize: 11 }}>{gp.date}</span>
                    </div>
                    <div style={{ color: clr.muted, fontSize: 11 }}>
                      Mandi: <strong style={{ color: clr.text }}>{gp.mandiName}</strong> · Bags: <strong style={{ color: clr.accent }}>{fmt(gp.bags)}</strong>
                    </div>
                    <div style={{ color: clr.muted, fontSize: 11 }}>
                      Purchase Cost: <strong style={{ color: clr.blue }}>₹{fmt(gp.purchaseCost)}</strong> · Sale: <strong style={{ color: clr.green }}>{gp.sold ? `₹${fmt(gp.saleValue)}` : "Not Sold Yet"}</strong>
                    </div>
                    {gp.sold && (
                      <div style={{ fontSize: 11, marginTop: 2 }}>
                        Margin: <strong style={{ color: gp.margin >= 0 ? clr.green : clr.red }}>{gp.margin >= 0 ? "+" : ""}₹{fmt(gp.margin)}</strong>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))
      )}

      <div style={{ ...s.label, fontSize: "13px", color: clr.text, margin: "16px 0 8px 0", textTransform: "none" }}>
        ❄️ Cold Storage-Wise GP Dispatch & Payback Ledger
      </div>

      {coldWiseSummary.length === 0 ? (
        <div style={{ ...s.card, color: clr.muted, textAlign: "center", padding: 16 }}>
          Cold storage dispatch records nahi hain.
        </div>
      ) : (
        coldWiseSummary.map(c => (
          <div key={c.coldId} style={{ ...s.card, borderLeft: `4px solid ${clr.orange}` }}>
            <div style={s.rowBetween}>
              <span style={{ fontWeight: 800, fontSize: 15, color: clr.text }}>{c.coldName}</span>
              <span style={{ fontSize: 12, color: clr.muted }}>{c.totalBagsDispatched} Bags Out</span>
            </div>
            <div style={s.divider} />
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, fontSize: 13 }}>
              <div>
                <span style={{ color: clr.muted, fontSize: 11 }}>DISPATCHED (GP) VALUE</span>
                <div style={{ fontWeight: 700, color: clr.orange, fontSize: 15 }}>₹{fmt(c.totalColdDispatchValue)}</div>
              </div>
              <div>
                <span style={{ color: clr.muted, fontSize: 11 }}>PAID TO COLD</span>
                <div style={{ fontWeight: 700, color: clr.green, fontSize: 15 }}>₹{fmt(c.totalPaidBack)}</div>
              </div>
              <div style={{ gridColumn: "1 / span 2", borderTop: `1px dashed ${clr.border}`, paddingTop: 6, marginTop: 2 }}>
                <div style={{ ...s.rowBetween }}>
                  <span style={{ color: clr.muted, fontSize: 12 }}>{c.duePayable >= 0 ? "REMAINING DUE TO PAY:" : "ADVANCE PAID:"}</span>
                  <strong style={{ fontSize: 15, color: c.duePayable > 0 ? clr.red : clr.green }}>₹{fmt(Math.abs(c.duePayable))}</strong>
                </div>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

// ===== DASHBOARD SCREEN WITH UPDATED VEHICLE & LOT SMART SEARCH =====
const DashboardScreen = ({ purchases, dispatches, payments, mandis, parties, varieties, gradings, coldStorages, coldPayments }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDetail, setSelectedDetail] = useState(null);

  const coldSummaryForDashboard = coldStorages.map(cs => {
    let totalColdDispatchValue = 0;
    dispatches.forEach(d => {
      (d.lot_details || []).forEach(l => {
        const matchedPurchase = purchases.find(p => p.lot_id === l.lot_number);
        if (matchedPurchase && matchedPurchase.cold_storage_id === cs.id) {
          totalColdDispatchValue += parseFloat(l.purchase_lot_value) || 0;
        }
      });
    });
    const totalPaid = coldPayments.filter(cp => cp.cold_storage_id === cs.id).reduce((sum, cp) => sum + (parseFloat(cp.amount) || 0), 0);
    return { id: cs.id, name: cs.name, totalColdDispatchValue, totalPaid, due: totalColdDispatchValue - totalPaid };
  }).filter(c => c.totalColdDispatchValue > 0 || c.totalPaid > 0)
    .sort((a, b) => b.due - a.due);

  const totalBagsPurchased = purchases.reduce((sum, p) => sum + (parseInt(p.manual_bags) || 0), 0);
  const totalBagsRemaining = purchases.reduce((sum, p) => sum + getRemainingBags(p, dispatches), 0);
  const totalBagsDispatched = dispatches.flatMap(d => d.lot_details || []).reduce((sum, item) => sum + (parseInt(item.purchase_bags) || 0), 0);

  const activeLots = purchases.filter(p => getRemainingBags(p, dispatches) > 0).length;
  const closedLots = purchases.filter(p => getRemainingBags(p, dispatches) <= 0).length;

  const totalSaleValue = dispatches.reduce((sum, d) => sum + (parseFloat(d.total_mandi_sale_amount) || 0), 0);
  const totalPaymentsReceived = payments.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
  const pendingDue = totalSaleValue - totalPaymentsReceived;

  const soldDispatches = dispatches.filter(d => (d.total_mandi_sale_amount || 0) > 0);
  const totalSoldPurchaseCost = soldDispatches.reduce((sum, d) => sum + ((d.lot_details || []).reduce((s, item) => s + (parseFloat(item.purchase_lot_value) || 0), 0)), 0);
  const totalMandiRevenue = soldDispatches.reduce((sum, d) => sum + (parseFloat(d.total_mandi_sale_amount) || 0), 0);
  const totalMandiExpenses = soldDispatches.reduce((sum, d) => sum + (parseFloat(d.total_expenses) || 0), 0);
  const dynamicNetProfit = totalMandiRevenue - totalSoldPurchaseCost - totalMandiExpenses;

  const q = searchQuery.trim().toLowerCase();
  
  const filteredPurchases = q === "" ? [] : purchases.filter(p => 
    p.lot_id?.toLowerCase().includes(q) || p.farmer_name?.toLowerCase().includes(q)
  );

  // SEARCH UPDATED: Support searching by Vehicle Number as well as Gatepass ID and Lot ID
  const filteredDispatches = q === "" ? [] : dispatches.filter(d => 
    d.gatepass_id?.toLowerCase().includes(q) || 
    d.vehicle_number?.toLowerCase().includes(q) ||
    (d.lot_details || []).some(l => l.lot_number?.toLowerCase().includes(q))
  );

  const openFullLifecycle = (type, item) => {
    let matchedPurchases = [];
    let matchedDispatches = [];

    if (type === "purchase") {
      matchedPurchases = [item];
      matchedDispatches = dispatches.filter(d => (d.lot_details || []).some(l => l.lot_number === item.lot_id));
    } else if (type === "dispatch") {
      matchedDispatches = [item];
      const lotIdsInDispatch = (item.lot_details || []).map(l => l.lot_number);
      matchedPurchases = purchases.filter(p => lotIdsInDispatch.includes(p.lot_id));
    }

    setSelectedDetail({ type, primary: item, purchases: matchedPurchases, dispatches: matchedDispatches });
  };

  return (
    <div style={s.content}>
      <div style={{ ...s.card, background: dynamicNetProfit >= 0 ? clr.green + "1a" : clr.red + "1a", borderColor: dynamicNetProfit >= 0 ? clr.green : clr.red, marginBottom: 14 }}>
        <div style={s.rowBetween}>
          <span style={{ ...s.label, fontSize: "13px", color: dynamicNetProfit >= 0 ? clr.green : clr.red }}>📊 Realized Profit & Loss (Live)</span>
          <Badge v={dynamicNetProfit >= 0 ? "PROFIT" : "LOSS"} color={dynamicNetProfit >= 0 ? clr.green : clr.red} />
        </div>
        <div style={s.divider} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 4 }}>
          <span style={{ fontSize: "14px", color: clr.muted }}>Net Realized Margin:</span>
          <span style={{ fontSize: "26px", fontWeight: 900, color: dynamicNetProfit >= 0 ? clr.green : clr.red }}>
            {dynamicNetProfit >= 0 ? "+" : ""}₹{fmt(dynamicNetProfit)}
          </span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 10, fontSize: "12px", color: clr.muted }}>
          <div>Sold Batches Cost: <strong style={{ color: clr.text }}>₹{fmt(totalSoldPurchaseCost)}</strong></div>
          <div>Mandi Gross Revenue: <strong style={{ color: clr.green }}>₹{fmt(totalMandiRevenue)}</strong></div>
          <div style={{ gridColumn: "1 / span 2" }}>Total Mandi Expenses: <strong style={{ color: clr.orange }}>₹{fmt(totalMandiExpenses)}</strong></div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginBottom: 12 }}>
        <div style={{ ...s.card2, background: clr.accent + "15" }}><div style={s.label}>Purchased</div><div style={{ fontSize: 15, fontWeight: 800, color: clr.accent }}>{totalBagsPurchased} Bags</div></div>
        <div style={{ ...s.card2, background: clr.blue + "15" }}><div style={s.label}>Dispatched</div><div style={{ fontSize: 15, fontWeight: 800, color: clr.blue }}>{totalBagsDispatched} Bags</div></div>
        <div style={{ ...s.card2, background: clr.green + "15" }}><div style={s.label}>Remaining</div><div style={{ fontSize: 15, fontWeight: 800, color: clr.green }}>{totalBagsRemaining} Bags</div></div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
        <div style={{ ...s.card2, background: clr.blue + "15" }}><div style={s.label}>Active Lots</div><div style={{ fontSize: 20, fontWeight: 800, color: clr.blue }}>{activeLots} Lots</div></div>
        <div style={{ ...s.card2, background: clr.red + "15" }}><div style={s.label}>Closed Lots</div><div style={{ fontSize: 20, fontWeight: 800, color: clr.red }}>{closedLots} Lots</div></div>
      </div>

      {/* SMART SEARCH BAR SUPPORTING VEHICLE NO, LOT ID, GP NO, FARMER NAME */}
      <div style={{ ...s.card, marginBottom: 12 }}>
        <div style={s.label}>🔍 Smart Search (Lot ID / Vehicle No / GP No / Farmer)</div>
        <input 
          style={{ ...s.input, marginTop: 6 }} 
          placeholder="Search Lot ID, Vehicle No, GP No, Farmer Name..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {q !== "" && (
          <div style={{ marginTop: 10, maxHeight: 300, overflowY: "auto" }}>
            {filteredPurchases.length === 0 && filteredDispatches.length === 0 && (
              <div style={{ fontSize: 13, color: clr.muted, textAlign: "center", padding: 8 }}>Koi record nahi mila.</div>
            )}
            
            {filteredPurchases.map(p => (
              <div 
                key={p.id} 
                onClick={() => openFullLifecycle("purchase", p)}
                style={{ background: clr.card2, padding: 10, borderRadius: 8, marginBottom: 6, fontSize: 13, cursor: "pointer", border: `1px solid ${clr.accent}44` }}
              >
                <div style={s.rowBetween}>
                  <span style={{ color: clr.accent, fontWeight: 700 }}>📥 Lot: {p.lot_id}</span>
                  <span style={{ fontSize: 11, color: clr.muted }}>View Full Details ➔</span>
                </div>
                <div>Farmer: <strong>{p.farmer_name}</strong> | Bags: {p.manual_bags} | Date: {p.date}</div>
              </div>
            ))}

            {filteredDispatches.map(d => (
              <div 
                key={d.id} 
                onClick={() => openFullLifecycle("dispatch", d)}
                style={{ background: clr.card2, padding: 10, borderRadius: 8, marginBottom: 6, fontSize: 13, cursor: "pointer", border: `1px solid ${clr.blue}44` }}
              >
                <div style={s.rowBetween}>
                  <span style={{ color: clr.blue, fontWeight: 700 }}>🚚 Vehicle: {d.vehicle_number} (GP: {d.gatepass_id})</span>
                  <span style={{ fontSize: 11, color: clr.muted }}>View Truck Details ➔</span>
                </div>
                <div>Target Mandi: <strong>{mandis.find(m=>m.id===d.mandi_id)?.name || "N/A"}</strong> | Sale: ₹{fmt(d.total_mandi_sale_amount || 0)}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ ...s.card, background: clr.blue + "10" }}>
        <div style={s.label}>✅ Sales & Payments Summary</div>
        <div style={s.divider} />
        <div style={{ fontSize: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}><span>Total Sales:</span><strong style={{ color: clr.green }}>₹{fmt(totalSaleValue)}</strong></div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}><span>Received:</span><strong>₹{fmt(totalPaymentsReceived)}</strong></div>
          <div style={{ display: "flex", justifyContent: "space-between", borderTop: `1px solid ${clr.border}`, paddingTop: 6 }}><span style={{ fontWeight: 600 }}>Pending Due:</span><strong style={{ color: clr.orange }}>₹{fmt(pendingDue)}</strong></div>
        </div>
      </div>

      {coldSummaryForDashboard.length > 0 && (
        <div style={{ ...s.card, background: clr.orange + "10", marginTop: 10 }}>
          <div style={s.label}>❄️ Cold Storage Dues</div>
          <div style={s.divider} />
          {coldSummaryForDashboard.map(c => (
            <div key={c.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13, marginBottom: 6 }}>
              <span>{c.name}</span>
              <span>
                <span style={{ color: clr.muted, marginRight: 10 }}>Paid: ₹{fmt(c.totalPaid)}</span>
                <strong style={{ color: c.due > 0 ? clr.red : clr.green }}>{c.due >= 0 ? `Due: ₹${fmt(c.due)}` : `Adv: ₹${fmt(Math.abs(c.due))}`}</strong>
              </span>
            </div>
          ))}
        </div>
      )}

      {/* FULL LIFECYCLE SEARCH MODAL - EXPANDED LOT & VEHICLE DETAILS */}
      <Modal open={!!selectedDetail} onClose={() => setSelectedDetail(null)} title="🔍 Complete Batch / Vehicle Lifecycle Journey">
        {selectedDetail && (
          <div style={{ fontSize: 14 }}>
            {/* Purchase Details Breakdown */}
            <div style={{ ...s.card2, borderLeft: `4px solid ${clr.accent}`, marginBottom: 10 }}>
              <div style={{ fontWeight: 800, color: clr.accent, marginBottom: 6 }}>📥 1. PURCHASE DETAILS</div>
              {selectedDetail.purchases.length === 0 ? (
                <div style={{ color: clr.muted, fontSize: 13 }}>No direct purchase record linked.</div>
              ) : (
                selectedDetail.purchases.map(p => {
                  const remaining = getRemainingBags(p, dispatches);
                  const dispatchedCount = (p.manual_bags - (p.dagi_bags || 0)) - remaining;
                  return (
                    <div key={p.id} style={{ fontSize: 13, lineHeight: "1.6", marginBottom: 6, borderBottom: `1px dashed ${clr.border}`, paddingBottom: 6 }}>
                      <div>• <strong>Lot ID:</strong> {p.lot_id}</div>
                      <div>• <strong>Farmer:</strong> {p.farmer_name}</div>
                      <div>• <strong>Variety:</strong> {varieties.find(v => v.id === p.variety_id)?.name || "N/A"}</div>
                      <div>• <strong>Grading:</strong> {gradings.find(g => g.id === p.grading_id)?.name || "N/A"}</div>
                      <div>• <strong>Total Purchased Bags:</strong> {p.manual_bags} Bags</div>
                      <div>• <strong>Dagi / Cancelled Bags:</strong> <span style={{ color: clr.red }}>{p.dagi_bags || 0} Bags</span></div>
                      <div>• <strong>Total Weight:</strong> {p.total_weight} kg</div>
                      <div>• <strong>Rate per Bag (52.5kg Std):</strong> ₹{p.rate_per_bag}</div>
                      <div>• <strong>Total Purchase Value:</strong> <span style={{ color: clr.green, fontWeight: 700 }}>₹{fmt(p.total_cost)}</span></div>
                      <div>• <strong>Loaded Bags:</strong> {dispatchedCount} Bags | <strong>Balance Remaining:</strong> <span style={{ color: remaining > 0 ? clr.green : clr.red, fontWeight: 700 }}>{remaining} Bags</span></div>
                      <div>• <strong>Cold Storage:</strong> {coldStorages.find(c => c.id === p.cold_storage_id)?.name || "N/A"}</div>
                      <div>• <strong>Purchase Date:</strong> {p.date}</div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Dispatch Logistics & Vehicle Details */}
            <div style={{ ...s.card2, borderLeft: `4px solid ${clr.blue}`, marginBottom: 10 }}>
              <div style={{ fontWeight: 800, color: clr.blue, marginBottom: 6 }}>📤 2. DISPATCH & VEHICLE LOGISTICS</div>
              {selectedDetail.dispatches.length === 0 ? (
                <div style={{ color: clr.orange, fontSize: 13 }}>Abhi tak dispatch nahi hua hai (In Stock).</div>
              ) : (
                selectedDetail.dispatches.map(d => (
                  <div key={d.id} style={{ fontSize: 13, lineHeight: "1.6", borderBottom: `1px dashed ${clr.border}`, paddingBottom: 6, marginBottom: 6 }}>
                    <div>• <strong>Vehicle Number:</strong> <strong style={{ color: clr.accent }}>{d.vehicle_number}</strong></div>
                    <div>• <strong>Gatepass ID:</strong> {d.gatepass_id}</div>
                    <div>• <strong>Destination Party:</strong> {parties.find(pa => pa.id === d.destination_party_id)?.name || "N/A"}</div>
                    <div>• <strong>Target Mandi:</strong> {mandis.find(m => m.id === d.mandi_id)?.name || "N/A"}</div>
                    <div>• <strong>Dispatch Date:</strong> {d.date}</div>
                    <div style={{ marginTop: 4, background: clr.card, padding: 6, borderRadius: 6 }}>
                      <strong style={{ color: clr.accent }}>Lots Loaded in this Truck:</strong>
                      {(d.lot_details || []).map((l, i) => (
                        <div key={i}>- Lot {l.lot_number}: {l.purchase_bags} Bags ({l.purchase_weight_kg} kg)</div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Mandi Sale & Margin Details */}
            <div style={{ ...s.card2, borderLeft: `4px solid ${clr.green}` }}>
              <div style={{ fontWeight: 800, color: clr.green, marginBottom: 6 }}>💰 3. MANDI SALE & NET MARGIN</div>
              {selectedDetail.dispatches.length === 0 || !selectedDetail.dispatches.some(d => d.total_mandi_sale_amount > 0) ? (
                <div style={{ color: clr.muted, fontSize: 13 }}>Mandi sale register nahi hui hai.</div>
              ) : (
                selectedDetail.dispatches.filter(d => d.total_mandi_sale_amount > 0).map(d => {
                  const lotCost = (d.lot_details || []).reduce((sum, i) => sum + (parseFloat(i.purchase_lot_value) || 0), 0);
                  const saleAmt = parseFloat(d.total_mandi_sale_amount) || 0;
                  const expAmt = parseFloat(d.total_expenses) || 0;
                  const margin = saleAmt - lotCost - expAmt;
                  return (
                    <div key={d.id} style={{ fontSize: 13, lineHeight: "1.6" }}>
                      <div>• <strong>Mandi Gross Sale Amount:</strong> <span style={{ color: clr.green, fontWeight: 700 }}>₹{fmt(saleAmt)}</span></div>
                      <div>• <strong>Mandi Weight Received:</strong> {d.total_mandi_weight_received} kg</div>
                      <div>• <strong>Expenses Registered:</strong> ₹{fmt(expAmt)}</div>
                      <div style={{ borderTop: `1px solid ${clr.border}`, marginTop: 4, paddingTop: 4 }}>
                        • <strong>Net Profit / Loss (NP):</strong> <span style={{ fontWeight: 800, color: margin >= 0 ? clr.green : clr.red }}>{margin >= 0 ? "+" : ""}₹{fmt(margin)}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

// ===== PURCHASE SCREEN (UPDATED WITH DAGI/CANCEL BAGS OPTION) =====
const PurchaseScreen = ({ purchases, dispatches, opsP, varieties, gradings, coldStorages }) => {
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ lot_id: "", farmer_name: "", manual_bags: "", dagi_bags: 0, total_weight: "", rate_per_bag: "", variety_id: "", grading_id: "", cold_storage_id: "", date: today() });
  
  const totalBags = purchases.reduce((sum, p) => sum + (parseInt(p.manual_bags) || 0), 0);
  const totalRemaining = purchases.reduce((sum, p) => sum + getRemainingBags(p, dispatches), 0);

  const sortedPurchases = [...purchases].map(p => {
    const remaining = getRemainingBags(p, dispatches);
    const isClosed = remaining <= 0;
    const daysOld = p.date ? Math.floor((new Date() - new Date(p.date)) / (1000 * 60 * 60 * 24)) : 0;
    const isAging = !isClosed && daysOld > 15;
    return { ...p, _remaining: remaining, _isClosed: isClosed, _daysOld: daysOld, _isAging: isAging };
  }).sort((a, b) => {
    if (a._isAging !== b._isAging) return a._isAging ? -1 : 1;
    if (a._isClosed !== b._isClosed) return a._isClosed ? 1 : -1;
    return new Date(b.date) - new Date(a.date);
  });

  const save = async () => {
    if (!form.lot_id || !form.farmer_name || !form.manual_bags || !form.rate_per_bag) {
      return alert("❌ Fill all required fields!");
    }
    const totalBagsInput = parseFloat(form.manual_bags) || 0;
    const dagiInput = parseFloat(form.dagi_bags) || 0;
    const effectiveBags = totalBagsInput - dagiInput;

    // Dagi dalne par weight aur bill sirf effective bags (total - dagi) ke hisaab se banega
    let weightForLot;
    if (editItem) {
      const oldEff = (parseFloat(editItem.manual_bags) || 0) - (parseFloat(editItem.dagi_bags) || 0);
      const oldW = parseFloat(editItem.total_weight) || 0;
      const typedChanged = String(form.total_weight) !== String(editItem.total_weight);
      weightForLot = typedChanged
        ? (parseFloat(form.total_weight) || 0)
        : (oldW > 0 && oldEff > 0 ? (oldW / oldEff) * effectiveBags : effectiveBags * 52.5);
    } else {
      const w = parseFloat(form.total_weight) || 0;
      weightForLot = w > 0
        ? (totalBagsInput > 0 ? (w / totalBagsInput) * effectiveBags : w)
        : effectiveBags * 52.5;
    }

    const rateBag = parseFloat(form.rate_per_bag) || 0;
    const stdBags = weightForLot / 52.5;
    const currentTotalCost = stdBags * rateBag;

    const payload = {
      ...form,
      dagi_bags: dagiInput,
      total_weight: weightForLot.toFixed(2),
      std_bags: stdBags.toFixed(2),
      total_cost: currentTotalCost
    };

    if (editItem) {
      const success = await opsP.editItem(editItem.id, payload);
      if (success) { setShowForm(false); setEditItem(null); }
    } else {
      const result = await opsP.addItem({ id: uid(), ...payload });
      if (result) { setShowForm(false); }
    }
  };

  return (
    <div style={s.content}>
      <div style={{ ...s.card2, background: clr.card, display: "flex", justifyContent: "space-between", marginBottom: 12, padding: 10 }}>
        <div>Total Stock: <strong>{totalBags} Bags</strong></div>
        <div>Remaining Balance: <strong style={{ color: clr.green }}>{totalRemaining} Bags</strong></div>
      </div>

      <div style={{ ...s.rowBetween, marginBottom: 14 }}>
        <span style={{ fontWeight: 700, fontSize: 16 }}>Purchase Book</span>
        <button onClick={() => { setEditItem(null); setForm({ lot_id: "", farmer_name: "", manual_bags: "", dagi_bags: 0, total_weight: "", rate_per_bag: "", variety_id: "", grading_id: "", cold_storage_id: "", date: today() }); setShowForm(true); }} style={s.btn(clr.accent, "#000")}><Icon name="add" size={14} /> Add New</button>
      </div>

      {sortedPurchases.map(p => {
        const remaining = p._remaining;
        const isClosed = p._isClosed;
        const effectiveBags = (parseInt(p.manual_bags) || 0) - (parseInt(p.dagi_bags) || 0);

        return (
          <div key={p.id} style={{ ...s.card, borderLeft: `4px solid ${p._isAging ? clr.red : (isClosed ? clr.red : clr.green)}` }}>
            <div style={s.rowBetween}>
              <div style={s.row}>
                <Badge v={p.lot_id} color={isClosed ? clr.red : clr.accent} />
                <Badge v={isClosed ? "CLOSED" : "ACTIVE"} color={isClosed ? clr.red : clr.green} />
                {p._isAging && <Badge v={`⚠️ ${p._daysOld}d OLD STOCK`} color={clr.red} />}
              </div>
              <span style={{ fontSize: 12, color: clr.muted }}>{p.date}</span>
            </div>
            <div style={{ fontWeight: 700, fontSize: 15, marginTop: 6 }}>{p.farmer_name}</div>
            
            <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
              <span style={{ fontSize: 12, color: clr.accent }}>Var: {varieties.find(v => v.id === p.variety_id)?.name || "N/A"}</span>
              <span style={{ fontSize: 12, color: clr.purple }}>Grade: {gradings.find(g => g.id === p.grading_id)?.name || "N/A"}</span>
            </div>

            <div style={s.divider} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, fontSize: 13 }}>
              <div>Purchased Bags: <strong>{p.manual_bags}</strong></div>
              <div>Dagi/Cancel Bags: <strong style={{ color: clr.red }}>{p.dagi_bags || 0}</strong></div>
              <div>Effective Bags: <strong>{effectiveBags}</strong></div>
              <div>Remaining Bags: <strong style={{ color: remaining > 0 ? clr.green : clr.red }}>{remaining}</strong></div>
              <div>Rate/Bag (52.5kg): <strong>₹{p.rate_per_bag}</strong></div>
              <div>Total Value: <strong style={{ color: clr.green }}>₹{fmt(p.total_cost)}</strong></div>
            </div>
            <div style={{ ...s.row, marginTop: 10 }}>
              <button onClick={() => { setEditItem(p); setForm({ ...p }); setShowForm(true); }} style={{ ...s.btnSm(), flex: 1 }}><Icon name="edit" size={12} /> Edit</button>
              <button onClick={() => { if(window.confirm("🚨 Kya aap sach me ye Purchase entry delete karna chahte hain?")) opsP.deleteItem(p.id); }} style={{ ...s.btnSm(), flex: 1, color: clr.red }}><Icon name="trash" size={12} color={clr.red} /> Delete</button>
            </div>
          </div>
        );
      })}

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Purchase Entry Form">
        <Field label="Lot ID"><input style={s.input} value={form.lot_id} onChange={e => setForm({ ...form, lot_id: e.target.value })} disabled={!!editItem} /></Field>
        <Field label="Farmer Name"><input style={s.input} value={form.farmer_name} onChange={e => setForm({ ...form, farmer_name: e.target.value })} /></Field>
        <Field label="Variety"><select style={s.select} value={form.variety_id} onChange={e => setForm({ ...form, variety_id: e.target.value })}><option value="">Select Variety</option>{varieties.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}</select></Field>
        <Field label="Grading"><select style={s.select} value={form.grading_id} onChange={e => setForm({ ...form, grading_id: e.target.value })}><option value="">Select Grading</option>{gradings.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}</select></Field>
        <Field label="Total Weight (kg)"><input type="number" style={s.input} value={form.total_weight} onChange={e => setForm({ ...form, total_weight: e.target.value })} placeholder="Auto-calculated or enter manually" /></Field>
        <Field label="Manual Bags Count"><input type="number" style={s.input} value={form.manual_bags} onChange={e => setForm({ ...form, manual_bags: e.target.value })} /></Field>
        <Field label="Dagi / Cancel Bags Count"><input type="number" style={s.input} value={form.dagi_bags} onChange={e => setForm({ ...form, dagi_bags: e.target.value })} placeholder="Enter cancelled or spoiled bags count" /></Field>
        <Field label="Rate per Bag (₹)"><input type="number" style={s.input} value={form.rate_per_bag} onChange={e => setForm({ ...form, rate_per_bag: e.target.value })} /></Field>
        <Field label="Cold Storage Location"><select style={s.select} value={form.cold_storage_id} onChange={e => setForm({ ...form, cold_storage_id: e.target.value })}><option value="">Select Storage</option>{coldStorages.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
        <Field label="Date"><input type="date" style={s.input} value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></Field>
        <button onClick={save} style={s.btn()}>Save Purchase Entry</button>
      </Modal>
    </div>
  );
};

// ===== DISPATCH LOGISTICS (UPDATED WITH AUTO WEIGHT SYNC & 52.5 KG STD RATE LOGIC) =====
const DispatchScreen = ({ dispatches, purchases, opsD, opsP, parties, mandis, varieties, gradings }) => {
  const [showForm, setShowForm] = useState(false);
  const [showPopModal, setShowPopModal] = useState(false);
  const [popData, setPopData] = useState(null);
  const [editDispatch, setEditDispatch] = useState(null);
  const [form, setForm] = useState({ gatepass_id: "", vehicle_number: "", driver_name: "", lot_details: [], date: today(), destination_party_id: "", mandi_id: "", cold_storage_id: "", total_expenses: 0, total_purchase_amount: 0, total_dispatch_weight: 0 });
  const [itemForm, setItemForm] = useState({ lot_number: "", purchase_bags: "", manual_weight_kg: "" });

  // Remaining bags: is truck ke apne loaded bags (edit mode) aur queue me daale bags ko hisaab me leke
  const editingId = editDispatch ? editDispatch.id : null;
  const getAvailable = (p) => {
    const otherDispatches = dispatches.filter(d => d.id !== editingId);
    const queued = form.lot_details.filter(l => l.lot_number === p.lot_id).reduce((sum, l) => sum + (parseFloat(l.purchase_bags) || 0), 0);
    return getRemainingBags(p, otherDispatches) - queued;
  };
  const availableLots = purchases.filter(p => getAvailable(p) > 0);

  const selectedLotForItem = purchases.find(p => p.lot_id === itemForm.lot_number);
  const avgWeightPerBag = selectedLotForItem
    ? ((parseFloat(selectedLotForItem.total_weight) || 0) /
       (((parseFloat(selectedLotForItem.manual_bags) || 0) - (parseFloat(selectedLotForItem.dagi_bags) || 0)) || 1))
    : 0;
  const autoCalculatedWeight = itemForm.manual_weight_kg ? parseFloat(itemForm.manual_weight_kg) : (avgWeightPerBag * (parseInt(itemForm.purchase_bags) || 0));

  const addLotToTruck = () => {
    if (!itemForm.lot_number || !itemForm.purchase_bags) {
      return alert("❌ Please fill Lot and Bags!");
    }
    const matchedPurchase = purchases.find(p => p.lot_id === itemForm.lot_number);
    if (!matchedPurchase) return alert("❌ Lot Selection Missing!");
    
    const remaining = getAvailable(matchedPurchase);
    const bagsToLoad = parseInt(itemForm.purchase_bags) || 0; 

    if (bagsToLoad > remaining) return alert(`Only ${remaining} bags available in this lot!`);

    const loadedWeight = itemForm.manual_weight_kg ? parseFloat(itemForm.manual_weight_kg) : autoCalculatedWeight;
    
    // STD RATE FIXED TO 52.5 KG PER BAG
    const stdBagsCalculated = loadedWeight / 52.5; 
    const originalRatePerBag = parseFloat(matchedPurchase.rate_per_bag) || 0;
    const calculatedLotValue = stdBagsCalculated * originalRatePerBag; 
    const ratePerKg = originalRatePerBag / 52.5;

    // AUTO-SYNC LOGIC: Average weight per bag loaded = loadedWeight / bagsToLoad.
    // Sync this average weight across all effective bags of that lot in Purchase Register.
    if (opsP && matchedPurchase) {
      const avgLoadedWeightPerBag = loadedWeight / (bagsToLoad || 1);
      const effectiveTotalBags = (parseFloat(matchedPurchase.manual_bags) || 0) - (parseFloat(matchedPurchase.dagi_bags) || 0);
      const syncedTotalWeight = (avgLoadedWeightPerBag * effectiveTotalBags).toFixed(2);
      const syncedTotalCost = ((syncedTotalWeight / 52.5) * originalRatePerBag).toFixed(2);

      opsP.editItem(matchedPurchase.id, {
        total_weight: syncedTotalWeight,
        std_bags: (syncedTotalWeight / 52.5).toFixed(2),
        total_cost: syncedTotalCost
      });
    }

    const newLot = {
      lot_number: itemForm.lot_number,
      purchase_bags: bagsToLoad, 
      purchase_weight_kg: loadedWeight,
      purchase_rate_per_kg: ratePerKg,
      purchase_lot_value: calculatedLotValue,
      variety_name: varieties.find(v => v.id === matchedPurchase.variety_id)?.name || "N/A",
      grading_name: gradings.find(g => g.id === matchedPurchase.grading_id)?.name || "N/A"
    };

    setForm(p => {
      const updatedDetails = [...p.lot_details, newLot];
      return { 
        ...p, 
        lot_details: updatedDetails,
        total_purchase_amount: updatedDetails.reduce((s, item) => s + (parseFloat(item.purchase_lot_value) || 0), 0),
        total_dispatch_weight: updatedDetails.reduce((s, item) => s + (parseFloat(item.purchase_weight_kg) || 0), 0)
      };
    });
    setItemForm({ lot_number: "", purchase_bags: "", manual_weight_kg: "" });
  };

  const sumDetails = (details, key) => details.reduce((sum, item) => sum + (parseFloat(item[key]) || 0), 0);

  const removeLotFromTruck = (idx) => {
    setForm(p => {
      const updated = p.lot_details.filter((_, i) => i !== idx);
      return { ...p, lot_details: updated, total_purchase_amount: sumDetails(updated, "purchase_lot_value"), total_dispatch_weight: sumDetails(updated, "purchase_weight_kg") };
    });
  };

  const editLotInTruck = (idx) => {
    const l = form.lot_details[idx];
    setItemForm({ lot_number: l.lot_number, purchase_bags: String(l.purchase_bags), manual_weight_kg: String(l.purchase_weight_kg) });
    removeLotFromTruck(idx);
  };

  const openEditDispatch = (d) => {
    const details = [...(d.lot_details || [])];
    setEditDispatch(d);
    setItemForm({ lot_number: "", purchase_bags: "", manual_weight_kg: "" });
    setForm({ ...d, lot_details: details, total_purchase_amount: sumDetails(details, "purchase_lot_value"), total_dispatch_weight: sumDetails(details, "purchase_weight_kg") });
    setShowForm(true);
  };

  const triggerPopMsg = (dispatchObj) => { setPopData(dispatchObj); setShowPopModal(true); };

  const exportDispatchesCSV = () => {
    const headers = ["Gatepass ID", "Vehicle Number", "Destination Party", "Target Mandi", "Date", "Bags Loaded", "Weight (kg)", "Loaded Purchase Value", "Mandi Sale Amount", "Expenses"];
    const rows = dispatches.map(d => {
      const bags = (d.lot_details || []).reduce((s, i) => s + (parseInt(i.purchase_bags) || 0), 0);
      const weight = (d.lot_details || []).reduce((s, i) => s + (parseFloat(i.purchase_weight_kg) || 0), 0);
      const value = (d.lot_details || []).reduce((s, i) => s + (parseFloat(i.purchase_lot_value) || 0), 0);
      return [d.gatepass_id, d.vehicle_number, parties.find(p => p.id === d.destination_party_id)?.name || "", mandis.find(m => m.id === d.mandi_id)?.name || "", d.date, bags, weight.toFixed(2), value.toFixed(2), d.total_mandi_sale_amount || 0, d.total_expenses || 0];
    });
    downloadCSV(`Dispatches_${today()}.csv`, headers, rows);
  };

  const save = async () => {
    if (!form.gatepass_id || !form.destination_party_id || !form.mandi_id || form.lot_details.length === 0) {
      return alert("❌ Complete the form with at least 1 Lot!");
    }
    if (editDispatch) {
      const editPayload = {
        vehicle_number: form.vehicle_number,
        driver_name: form.driver_name || "",
        destination_party_id: form.destination_party_id,
        mandi_id: form.mandi_id,
        lot_details: form.lot_details
      };
      const ok = await opsD.editItem(editDispatch.id, editPayload);
      if (ok) { setShowForm(false); setEditDispatch(null); }
      return;
    }
    const { total_purchase_amount, total_dispatch_weight, ...cleanPayload } = form;
    const storedObj = { ...cleanPayload, id: uid() };
    const result = await opsD.addItem(storedObj);
    if (result) {
      setShowForm(false);
      triggerPopMsg({ ...storedObj, total_purchase_amount: form.total_purchase_amount, total_dispatch_weight: form.total_dispatch_weight });
    }
  };

  return (
    <div style={s.content}>
      <div style={{ ...s.rowBetween, marginBottom: 8 }}>
        <span style={{ fontWeight: 700, fontSize: 16 }}>Dispatches (Truck Dispatch)</span>
        <button onClick={() => { setForm({ gatepass_id: "", vehicle_number: "", driver_name: "", lot_details: [], date: today(), destination_party_id: "", mandi_id: "", cold_storage_id: "", total_expenses: 0, total_purchase_amount: 0, total_dispatch_weight: 0 }); setEditDispatch(null); setItemForm({ lot_number: "", purchase_bags: "", manual_weight_kg: "" }); setShowForm(true); }} style={s.btn()}><Icon name="add" size={14} /> New Truck</button>
      </div>
      <button onClick={exportDispatchesCSV} style={{ ...s.btnSm(), width: "100%", marginBottom: 14, justifyContent: "center" }}>⬇️ Export CSV (by GP / Vehicle Number)</button>

      {dispatches.map(d => {
        const totalBagsInTruck = (d.lot_details || []).reduce((acc, curr) => acc + (parseInt(curr.purchase_bags) || 0), 0);
        const totalWeightInTruck = (d.lot_details || []).reduce((acc, curr) => acc + (parseFloat(curr.purchase_weight_kg) || 0), 0);
        const totalValueInTruck = (d.lot_details || []).reduce((acc, curr) => acc + (parseFloat(curr.purchase_lot_value) || 0), 0);

        return (
          <div key={d.id} style={s.card}>
            <div style={s.rowBetween}><Badge v={`GP: ${d.gatepass_id}`} color={clr.blue} /><strong style={{color: clr.accent}}>{d.vehicle_number}</strong></div>
            <div style={{ fontSize: 13, marginTop: 6, color: clr.muted }}>
              To: <strong>{parties.find(p => p.id === d.destination_party_id)?.name || "N/A"}</strong> | Mandi: {mandis.find(m => m.id === d.mandi_id)?.name || "N/A"}
            </div>
            <div style={s.divider} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, fontSize: 13, background: clr.accent + "0b", padding: 10, borderRadius: 8, border: `1px dashed ${clr.border}` }}>
              <div>Loaded Bags: <strong>{totalBagsInTruck} Bags</strong></div>
              <div>Dispatch Wt: <strong>{totalWeightInTruck} kg</strong></div>
              <div style={{ gridColumn: "1 / span 2", marginTop: 4, borderTop: `1px solid ${clr.border}`, paddingTop: 4 }}>
                Loaded Cost Value: <strong style={{ color: clr.accent, fontSize: "14px" }}>₹{fmt(totalValueInTruck)}</strong>
              </div>
            </div>
            <div style={{ ...s.row, marginTop: 10 }}>
              <button onClick={() => triggerPopMsg({ ...d, total_purchase_amount: totalValueInTruck, total_dispatch_weight: totalWeightInTruck })} style={{ ...s.btnSm(clr.blue + "22", clr.blue), flex: 1 }}><Icon name="info" size={12} color={clr.blue} /> View Details Summary</button>
              <button onClick={() => openEditDispatch(d)} style={{ ...s.btnSm(), flex: 1 }}><Icon name="edit" size={12} /> Edit</button>
              <button onClick={() => { if(window.confirm("🚨 Kya aap sach me ye Dispatch Entry delete karna chahte hain?")) opsD.deleteItem(d.id); }} style={{ ...s.btnSm(), color: clr.red }}><Icon name="trash" size={12} color={clr.red} /></button>
            </div>
          </div>
        );
      })}

      <Modal open={showPopModal} onClose={() => setShowPopModal(false)} title="📦 Loaded Dispatch Details Summary">
        {popData && (
          <div style={{ fontSize: "14px", lineHeight: "1.6" }}>
            <div><strong>Gatepass ID:</strong> {popData.gatepass_id}</div>
            <div><strong>Vehicle Number:</strong> {popData.vehicle_number}</div>
            <div><strong>Party Destination:</strong> {parties.find(p => p.id === popData.destination_party_id)?.name || "N/A"}</div>
            <div><strong>Target Mandi:</strong> {mandis.find(m => m.id === popData.mandi_id)?.name || "N/A"}</div>
            <div style={{ background: clr.card2, padding: 8, borderRadius: 6, marginTop: 8, fontSize: "13px" }}>
              <div><strong>📦 Total Dispatch Weight:</strong> {popData.total_dispatch_weight || (popData.lot_details || []).reduce((s, item) => s + (parseFloat(item.purchase_weight_kg) || 0), 0)} kg</div>
              <div><strong>💰 Total Loaded Value:</strong> <span style={{ color: clr.accent, fontWeight: 700 }}>₹{fmt(popData.total_purchase_amount || (popData.lot_details || []).reduce((s, item) => s + (parseFloat(item.purchase_lot_value) || 0), 0))}</span></div>
            </div>
            <div style={s.divider} />
            <div style={{ fontWeight: 700, color: clr.accent, marginBottom: 6 }}>LOTS LOADED IN TRUCK:</div>
            {(popData.lot_details || []).map((l, i) => (
              <div key={i} style={{ background: clr.card2, padding: 8, borderRadius: 6, marginBottom: 6, fontSize: "13px" }}>
                <div>• <strong>Lot ID:</strong> {l.lot_number}</div>
                <div>• <strong>Variety:</strong> {l.variety_name || "N/A"} | <strong>Grading:</strong> {l.grading_name || "N/A"}</div>
                <div>• <strong>Bags Count:</strong> {l.purchase_bags} Bags</div>
                <div>• <strong>Weight/Value:</strong> {l.purchase_weight_kg} kg (~₹{fmt(l.purchase_lot_value)})</div>
              </div>
            ))}
            <div style={s.divider} />
            <button onClick={() => setShowPopModal(false)} style={s.btn(clr.green, "#fff")}>Acknowledge Close</button>
          </div>
        )}
      </Modal>

      <Modal open={showForm} onClose={() => setShowForm(false)} title={editDispatch ? "Edit Dispatch Entry" : "New Dispatch Entry"}>
        <Field label="Gatepass ID"><input style={s.input} value={form.gatepass_id} onChange={e => setForm({ ...form, gatepass_id: e.target.value })} disabled={!!editDispatch} /></Field>
        <Field label="Vehicle Number"><input style={s.input} value={form.vehicle_number} onChange={e => setForm({ ...form, vehicle_number: e.target.value })} /></Field>
        <Field label="Destination Party"><select style={s.select} value={form.destination_party_id} onChange={e => setForm({ ...form, destination_party_id: e.target.value })}><option value="">Select Party</option>{parties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
        <Field label="Target Mandi"><select style={s.select} value={form.mandi_id} onChange={e => setForm({ ...form, mandi_id: e.target.value })}><option value="">Select Mandi</option>{mandis.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select></Field>
        <div style={{ ...s.card2, background: clr.card, padding: 10, marginBottom: 12 }}>
          <div style={s.label}>🚚 Load Multiple Lots into Truck</div>
          <select style={{ ...s.select, marginBottom: 6 }} value={itemForm.lot_number} onChange={e => setItemForm({ ...itemForm, lot_number: e.target.value })}><option value="">Select Available Lot</option>{availableLots.map(l => <option key={l.id} value={l.lot_id}>{l.lot_id}</option>)}</select>
          <input type="number" style={{ ...s.input, marginBottom: 6 }} placeholder="Bags Count" value={itemForm.purchase_bags} onChange={e => setItemForm({ ...itemForm, purchase_bags: e.target.value })} />
          <input type="number" style={{ ...s.input, marginBottom: 6 }} placeholder="Actual Weight at Loading (kg)" value={itemForm.manual_weight_kg} onChange={e => setItemForm({ ...itemForm, manual_weight_kg: e.target.value })} />
          {itemForm.lot_number && itemForm.purchase_bags && (
            <div style={{ fontSize: 12, color: clr.muted, marginBottom: 6 }}>
              ⚖️ Calculated Dispatch Weight: <strong style={{ color: clr.accent }}>{autoCalculatedWeight.toFixed(2)} kg</strong>
            </div>
          )}
          <button onClick={addLotToTruck} style={{ ...s.btnSm(clr.accent, "#000"), width: "100%" }}>+ Add Lot & Sync Weight to Purchase</button>
        </div>
        {form.lot_details.length > 0 && (
          <div style={{ marginBottom: 10, fontSize: 13, background: clr.card2, padding: 10, borderRadius: 8 }}>
            <strong>Selected Lots Queue:</strong>
            {form.lot_details.map((l, i) => (
              <div key={i} style={{ ...s.rowBetween, color: clr.green, marginTop: 4 }}>
                <span>• Lot {l.lot_number} — {l.purchase_bags} Bags ({l.purchase_weight_kg} kg)</span>
                <span style={{ display: "flex", gap: 4 }}>
                  <button onClick={() => editLotInTruck(i)} style={{ ...s.btnSm(), padding: "2px 6px", fontSize: "11px" }}>✏️</button>
                  <button onClick={() => removeLotFromTruck(i)} style={{ ...s.btnSm(), padding: "2px 6px", fontSize: "11px", color: clr.red }}>🗑️</button>
                </span>
              </div>
            ))}
            <div style={{ borderTop: `1px dashed ${clr.border}`, marginTop: 6, paddingTop: 6, color: clr.accent }}>
              Current Running Load Value: <strong>₹{fmt(form.total_purchase_amount)}</strong>
            </div>
          </div>
        )}
        <button onClick={save} style={{ ...s.btn() }}>{editDispatch ? "Update Dispatch" : "Submit Dispatches"}</button>
      </Modal>
    </div>
  );
};

// ===== MANDI SALE SCREEN =====
const SaleScreen = ({ dispatches, opsD, parties, mandis }) => {
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedDispatchId, setSelectedDispatchId] = useState("");
  const [form, setForm] = useState({ id: "", gatepass_id: "", total_mandi_weight_received: "", total_mandi_sale_amount: "", total_expenses: 0, original_load_value: 0 });

  const partyLastActivity = {};
  dispatches.forEach(d => {
    partyLastActivity[d.destination_party_id] = Math.max(partyLastActivity[d.destination_party_id] || 0, dispatchTime(d));
  });

  const exportSalesCSV = () => {
    const headers = ["Gatepass ID", "Vehicle Number", "Destination Party", "Target Mandi", "Date", "Mandi Weight (kg)", "Sale Amount", "Expenses", "Loaded Purchase Value", "Net Margin"];
    const rows = dispatches.filter(d => (d.total_mandi_sale_amount || 0) > 0).map(d => {
      const loadedValue = (d.lot_details || []).reduce((s, item) => s + (parseFloat(item.purchase_lot_value) || 0), 0);
      const exp = parseFloat(d.total_expenses) || 0;
      const sale = parseFloat(d.total_mandi_sale_amount) || 0;
      const margin = sale - loadedValue - exp;
      return [d.gatepass_id, d.vehicle_number, parties?.find(p => p.id === d.destination_party_id)?.name || "", mandis?.find(m => m.id === d.mandi_id)?.name || "", d.date, d.total_mandi_weight_received || 0, sale.toFixed(2), exp.toFixed(2), loadedValue.toFixed(2), margin.toFixed(2)];
    });
    downloadCSV(`MandiSales_${today()}.csv`, headers, rows);
  };

  const loadDispatchData = (dispatchId) => {
    setSelectedDispatchId(dispatchId);
    const targetDispatch = dispatches.find(d => d.id === dispatchId);
    if (targetDispatch) {
      const dispatchWeight = targetDispatch.total_mandi_weight_received || (targetDispatch.lot_details || []).reduce((s, item) => s + (parseFloat(item.purchase_weight_kg) || 0), 0);
      const dispatchCostValue = (targetDispatch.lot_details || []).reduce((s, item) => s + (parseFloat(item.purchase_lot_value) || 0), 0);
      setForm({
        id: targetDispatch.id, 
        gatepass_id: targetDispatch.gatepass_id,
        total_mandi_weight_received: dispatchWeight, 
        total_mandi_sale_amount: targetDispatch.total_mandi_sale_amount || "", 
        total_expenses: targetDispatch.total_expenses || 0, 
        original_load_value: dispatchCostValue
      });
    }
  };

  const handleEditOpen = (dispatch) => {
    setEditMode(true);
    setSelectedDispatchId(dispatch.id);
    const dispatchCostValue = (dispatch.lot_details || []).reduce((s, item) => s + (parseFloat(item.purchase_lot_value) || 0), 0);
    setForm({
      id: dispatch.id,
      gatepass_id: dispatch.gatepass_id,
      total_mandi_weight_received: dispatch.total_mandi_weight_received || 0,
      total_mandi_sale_amount: dispatch.total_mandi_sale_amount || 0,
      total_expenses: dispatch.total_expenses || 0,
      original_load_value: dispatchCostValue
    });
    setShowForm(true);
  };

  const handleDeleteMandiSale = async (dispatchId, gpId) => {
    if (window.confirm(`🚨 Kya aap Gatepass (${gpId}) ki Mandi Sale entry delete/reset karna chahte hain?`)) {
      const resetPayload = {
        total_mandi_weight_received: 0,
        total_mandi_sale_amount: 0,
        total_expenses: 0
      };
      await opsD.editItem(dispatchId, resetPayload);
    }
  };

  const saveMandiInvoice = async () => {
    if (!form.gatepass_id || !form.total_mandi_sale_amount || !form.total_mandi_weight_received) {
      return alert("❌ Please fill Mandi Weight and Total Sale Amount!");
    }
    const finalPayload = {
      total_mandi_weight_received: parseFloat(form.total_mandi_weight_received) || 0,
      total_mandi_sale_amount: parseFloat(form.total_mandi_sale_amount) || 0,
      total_expenses: parseFloat(form.total_expenses) || 0
    };
    const success = await opsD.editItem(form.id, finalPayload);
    if (success) { setShowForm(false); setSelectedDispatchId(""); setEditMode(false); }
  };

  return (
    <div style={s.content}>
      <div style={{ ...s.rowBetween, marginBottom: 8 }}>
        <span style={{ fontWeight: 700, fontSize: 16 }}>Mandi Sales Book</span>
        <button onClick={() => { setEditMode(false); setSelectedDispatchId(""); setForm({ id: "", gatepass_id: "", total_mandi_weight_received: "", total_mandi_sale_amount: "", total_expenses: 0, original_load_value: 0 }); setShowForm(true); }} style={s.btn(clr.green, "#fff")}>New Mandi Sale Entry</button>
      </div>
      <button onClick={exportSalesCSV} style={{ ...s.btnSm(), width: "100%", marginBottom: 14, justifyContent: "center" }}>⬇️ Export CSV (by Party / Mandi / Vehicle)</button>

      {dispatches.filter(d => (d.total_mandi_sale_amount || 0) > 0)
        .sort((a, b) => ((partyLastActivity[b.destination_party_id] || 0) - (partyLastActivity[a.destination_party_id] || 0)) || (dispatchTime(b) - dispatchTime(a)))
        .map(sx => {
        const loadedValue = (sx.lot_details || []).reduce((s, item) => s + (parseFloat(item.purchase_lot_value) || 0), 0);
        const currentExp = parseFloat(sx.total_expenses) || 0;
        return (
          <div key={sx.id} style={s.card}>
            <div style={s.rowBetween}><Badge v={`GP Link: ${sx.gatepass_id}`} color={clr.green} /><strong>Sale: ₹{fmt(sx.total_mandi_sale_amount)}</strong></div>
            <div style={{ fontSize: 13, color: clr.muted, marginTop: 6, background: "#0001", padding: 8, borderRadius: 6 }}>
              <div>Mandi Wt Received: <strong>{sx.total_mandi_weight_received} kg</strong></div>
              <div>Expenses Registered: <strong style={{ color: clr.orange }}>₹{fmt(currentExp)}</strong></div>
              <div style={{ marginTop: 2, color: clr.accent }}>Original Truck Loaded Value: <strong>₹{fmt(loadedValue)}</strong></div>
            </div>
            
            <div style={{ ...s.row, marginTop: 10 }}>
              <button onClick={() => handleEditOpen(sx)} style={{ ...s.btnSm(), flex: 1 }}><Icon name="edit" size={12} /> Edit Sale</button>
              <button onClick={() => handleDeleteMandiSale(sx.id, sx.gatepass_id)} style={{ ...s.btnSm(), flex: 1, color: clr.red }}><Icon name="trash" size={12} color={clr.red} /> Delete Sale</button>
            </div>
          </div>
        );
      })}

      <Modal open={showForm} onClose={() => setShowForm(false)} title={editMode ? "Edit Mandi Sale Entry" : "Record Simple Mandi Sale"}>
        {!editMode && (
          <select style={s.select} value={selectedDispatchId} onChange={e => loadDispatchData(e.target.value)}>
            <option value="">Select Dispatched GP</option>
            {dispatches.filter(d => !d.total_mandi_sale_amount || d.total_mandi_sale_amount === 0).map(d => (
              <option key={d.id} value={d.id}>{d.gatepass_id} ({d.vehicle_number})</option>
            ))}
          </select>
        )}

        {form.gatepass_id && (
          <>
            <div style={{ background: clr.card2, padding: 10, borderRadius: 8, margin: "12px 0", fontSize: "13px", borderLeft: `3px solid ${clr.accent}` }}>
              ⚠️ **Truck History Monitor:** GP ({form.gatepass_id}) - Loaded Cost Value **₹{fmt(form.original_load_value)}**.
            </div>
            <Field label="Total Mandi Received Weight (kg)">
              <input type="number" style={s.input} value={form.total_mandi_weight_received} onChange={e => setForm({ ...form, total_mandi_weight_received: e.target.value })} />
            </Field>
            <Field label="Total Sale Amount (₹)">
              <input type="number" style={s.input} value={form.total_mandi_sale_amount} onChange={e => setForm({ ...form, total_mandi_sale_amount: e.target.value })} />
            </Field>
            <Field label="All Expenses (₹)">
              <input type="number" style={s.input} placeholder="Enter Mandi Expenses / Freight..." value={form.total_expenses} onChange={e => setForm({ ...form, total_expenses: e.target.value })} />
            </Field>
            <button onClick={saveMandiInvoice} style={{ ...s.btn(clr.green, "#fff"), marginTop: 12 }}>{editMode ? "Update Mandi Sale" : "Save Mandi Sale"}</button>
          </>
        )}
      </Modal>
    </div>
  );
};

// ===== FINANCIAL PAYMENTS =====
const PaymentScreen = ({ dispatches, payments, opsPayment, parties }) => {
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ gatepass_id: "", amount: "", payment_mode: "cash", date: today(), notes: "" });

  const save = async () => {
    if (!form.gatepass_id || !form.amount) return alert("❌ Fill values fields!");
    
    if (editItem) {
      const success = await opsPayment.editItem(editItem.id, form);
      if (success) { setShowForm(false); setEditItem(null); }
    } else {
      await opsPayment.addItem({ id: uid(), ...form });
      setShowForm(false);
    }
  };

  const triggerDelete = async (id) => {
    const isConfirmed = window.confirm("🚨 Kya aap sach me ye party payment receipt permanent delete karna chahte hain?");
    if (isConfirmed) {
      await opsPayment.deleteItem(id);
    }
  };

  const exportPaymentsCSV = () => {
    const headers = ["Party", "Gatepass ID", "Vehicle", "Amount", "Payment Mode", "Date"];
    const rows = payments.map(pay => {
      const d = dispatches.find(dd => dd.gatepass_id === pay.gatepass_id);
      const partyName = d ? (parties.find(p => p.id === d.destination_party_id)?.name || "") : "";
      return [partyName, pay.gatepass_id, d?.vehicle_number || "", pay.amount, pay.payment_mode, pay.date];
    });
    downloadCSV(`PartyPayments_${today()}.csv`, headers, rows);
  };

  const activePartiesSummary = parties.map(p => {
    const dispatchesToParty = dispatches.filter(d => d.destination_party_id === p.id).sort((a, b) => dispatchTime(b) - dispatchTime(a));
    const lastActivity = Math.max(0, ...dispatchesToParty.map(dispatchTime));
    const totalSale = dispatchesToParty.reduce((sum, d) => sum + (parseFloat(d.total_mandi_sale_amount) || 0), 0);
    const gpsToParty = dispatchesToParty.map(d => d.gatepass_id);
    
    const gpBreakdown = dispatchesToParty.map(d => {
      const gpSale = parseFloat(d.total_mandi_sale_amount) || 0;
      const gpPaidLogs = payments.filter(py => py.gatepass_id === d.gatepass_id);
      const gpPaid = gpPaidLogs.reduce((sum, py) => sum + (parseFloat(py.amount) || 0), 0);
      return { gatepass_id: d.gatepass_id, vehicle: d.vehicle_number, sale: gpSale, paid: gpPaid, due: gpSale - gpPaid, logs: gpPaidLogs, date: d.date };
    });

    const totalPaidAmount = payments.filter(py => gpsToParty.includes(py.gatepass_id)).reduce((sum, py) => sum + (parseFloat(py.amount) || 0), 0);
    const due = totalSale - totalPaidAmount;

    const pendingGps = gpBreakdown.filter(gp => gp.due > 0 && gp.date);
    const oldestPendingDate = pendingGps.length > 0 ? pendingGps.reduce((min, gp) => new Date(gp.date) < new Date(min) ? gp.date : min, pendingGps[0].date) : null;
    const delayDays = oldestPendingDate ? Math.floor((new Date() - new Date(oldestPendingDate)) / (1000 * 60 * 60 * 24)) : 0;
    const isDelayed = due > 0 && delayDays > 7;

    return { id: p.id, name: p.name, totalSale, paidAmount: totalPaidAmount, due, gpBreakdown, delayDays, isDelayed, lastActivity };
  }).filter(p => p.gpBreakdown.length > 0 || p.due !== 0)
    .sort((a, b) => b.lastActivity - a.lastActivity);

  return (
    <div style={s.content}>
      <div style={{ ...s.rowBetween, marginBottom: 8 }}>
        <span style={{ fontWeight: 700, fontSize: 16 }}>Party Ledgers (Active)</span>
        <button onClick={() => { setEditItem(null); setForm({ gatepass_id: "", amount: "", payment_mode: "cash", date: today(), notes: "" }); setShowForm(true); }} style={s.btn(clr.orange, "#000")}>+ Record Cash Receipts</button>
      </div>
      <button onClick={exportPaymentsCSV} style={{ ...s.btnSm(), width: "100%", marginBottom: 14, justifyContent: "center" }}>⬇️ Export CSV (by Party / Vehicle / GP)</button>

      {activePartiesSummary.length === 0 ? (
        <div style={{ ...s.card, color: clr.muted, textAlign: "center", padding: 20 }}>Koi active party ya history transaction nahi mila.</div>
      ) : (
        activePartiesSummary.map(p => (
          <div key={p.id} style={{ ...s.card, marginBottom: 14, borderLeft: p.isDelayed ? `4px solid ${clr.red}` : undefined }}>
            <div style={s.rowBetween}>
              <span style={{ fontWeight: 800, fontSize: 16, color: clr.accent }}>{p.name}</span>
              <strong style={{ color: p.due > 0 ? clr.red : clr.green }}>Net Due: ₹{fmt(p.due)}</strong>
            </div>
            {p.isDelayed && (
              <div style={{ marginTop: 6 }}><Badge v={`🔴 Payment Delayed ${p.delayDays} Days`} color={clr.red} /></div>
            )}
            
            <div style={{ marginTop: 10, background: clr.card2, borderRadius: 8, padding: 10 }}>
              <div style={{ ...s.label, fontSize: "11px", color: clr.muted, marginBottom: 6 }}>Gatepass Payment History</div>
              {p.gpBreakdown.map((gp, idx) => (
                <div key={idx} style={{ fontSize: 13, borderBottom: idx !== p.gpBreakdown.length - 1 ? `1px solid ${clr.border}` : "none", padding: "6px 0" }}>
                  <div style={s.rowBetween}>
                    <span><strong>GP: {gp.gatepass_id}</strong> ({gp.vehicle})</span>
                    <span style={{ fontSize: 12, color: clr.muted }}>Sale: ₹{fmt(gp.sale)}</span>
                  </div>
                  
                  {gp.logs.map((l, lIdx) => (
                    <div key={lIdx} style={{ ...s.rowBetween, marginTop: 4, background: "#0002", padding: "4px 8px", borderRadius: 4 }}>
                      <span style={{ fontSize: 12, color: clr.green }}>Received: ₹{fmt(l.amount)} ({l.payment_mode})</span>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button 
                          onClick={() => { setEditItem(l); setForm({ ...l }); setShowForm(true); }} 
                          style={{ ...s.btnSm(), padding: "2px 6px", fontSize: "11px" }}>
                          ✏️ Edit
                        </button>
                        <button 
                          onClick={() => triggerDelete(l.id)} 
                          style={{ ...s.btnSm(), padding: "2px 6px", fontSize: "11px", color: clr.red, borderColor: clr.red + "55" }}>
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  ))}

                  <div style={{ ...s.rowBetween, marginTop: 4, fontSize: 12, borderTop: `1px dashed ${clr.border}`, paddingTop: 2 }}>
                    <span>Total Paid: ₹{fmt(gp.paid)}</span>
                    <span style={{ color: gp.due > 0 ? clr.red : clr.green, fontWeight: 600 }}>Remaining: ₹{fmt(gp.due)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title={editItem ? "Edit Payment Receipt" : "Record Payment Receipt"}>
        <Field label="Link Gatepass Code">
          <select style={s.select} value={form.gatepass_id} onChange={e => setForm({ ...form, gatepass_id: e.target.value })} disabled={!!editItem}>
            <option value="">Select GP Track</option>
            {dispatches.filter(d => {
              const saleAmt = parseFloat(d.total_mandi_sale_amount) || 0;
              if (saleAmt <= 0) return false;
              if (editItem && editItem.gatepass_id === d.gatepass_id) return true;
              const paidAmt = payments.filter(py => py.gatepass_id === d.gatepass_id).reduce((sum, py) => sum + (parseFloat(py.amount) || 0), 0);
              return saleAmt - paidAmt > 0.5;
            }).map(ds => <option key={ds.id} value={ds.gatepass_id}>{ds.gatepass_id} ({ds.vehicle_number})</option>)}
          </select>
        </Field>
        <Field label="Amount Received (₹)"><input type="number" style={s.input} value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} /></Field>
        <Field label="Payment Mode">
          <select style={s.select} value={form.payment_mode} onChange={e => setForm({ ...form, payment_mode: e.target.value })}>
            <option value="cash">Cash</option>
            <option value="IMPS">IMPS / NetBanking</option>
            <option value="UPI">UPI</option>
          </select>
        </Field>
        <Field label="Date"><input type="date" style={s.input} value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></Field>
        <button onClick={save} style={s.btn(clr.orange, "#000")}>{editItem ? "Update Receipt Log" : "Log Payment Receipt"}</button>
      </Modal>
    </div>
  );
};

// ===== COLD STORAGE DUE & HISTORY =====
const ColdStorageDueScreen = ({ purchases, dispatches, coldStorages, coldPayments, opsColdPayment }) => {
  const [showPayForm, setShowPayForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [payForm, setPayForm] = useState({ cold_storage_id: "", amount: "", payment_mode: "cash", date: today() });

  const saveColdPayment = async () => {
    if (!payForm.cold_storage_id || !payForm.amount) return alert("❌ Please fill Cold Storage and Amount!");
    
    if (editItem) {
      const success = await opsColdPayment.editItem(editItem.id, payForm);
      if (success) { setShowPayForm(false); setEditItem(null); }
    } else {
      await opsColdPayment.addItem({ id: uid(), ...payForm });
      setShowPayForm(false);
    }
    setPayForm({ cold_storage_id: "", amount: "", payment_mode: "cash", date: today() });
  };

  const triggerColdDelete = async (id) => {
    if (window.confirm("🚨 Kya aap sach me ye Cold Storage payment entry delete karna chahte hain?")) {
      await opsColdPayment.deleteItem(id);
    }
  };

  const exportColdPaymentsCSV = () => {
    const headers = ["Cold Storage", "Amount", "Payment Mode", "Date"];
    const rows = coldPayments.map(cp => [coldStorages.find(c => c.id === cp.cold_storage_id)?.name || "", cp.amount, cp.payment_mode, cp.date]);
    downloadCSV(`ColdPayments_${today()}.csv`, headers, rows);
  };

  const activeColdSummary = coldStorages.map(cs => {
    let totalColdDispatchValue = 0;
    let rawGPs = [];

    dispatches.forEach(d => {
      let gpColdValue = 0;

      (d.lot_details || []).forEach(l => {
        const matchedPurchase = purchases.find(p => p.lot_id === l.lot_number);
        if (matchedPurchase && matchedPurchase.cold_storage_id === cs.id) {
          const val = parseFloat(l.purchase_lot_value) || 0;
          gpColdValue += val;
          totalColdDispatchValue += val;
        }
      });

      if (gpColdValue > 0) rawGPs.push({ date: d.date, gp_loaded_value: gpColdValue });
    });

    const totalPaidToCold = coldPayments.filter(cp => cp.cold_storage_id === cs.id).reduce((sum, cp) => sum + (parseFloat(cp.amount) || 0), 0);
    const historyLogs = coldPayments.filter(cp => cp.cold_storage_id === cs.id).sort((a,b) => new Date(b.date) - new Date(a.date));
    const remainingDue = totalColdDispatchValue - totalPaidToCold;

    const sortedGPs = [...rawGPs].sort((a, b) => new Date(a.date) - new Date(b.date));
    let remainingPaid = totalPaidToCold;
    let oldestPendingDate = null;
    for (const gp of sortedGPs) {
      const allocated = Math.max(0, Math.min(remainingPaid, gp.gp_loaded_value));
      remainingPaid -= allocated;
      if (gp.gp_loaded_value - allocated > 0 && !oldestPendingDate) oldestPendingDate = gp.date;
    }
    const delayDays = oldestPendingDate ? Math.floor((new Date() - new Date(oldestPendingDate)) / (1000 * 60 * 60 * 24)) : 0;
    const isUrgent = remainingDue > 300000 || delayDays > 20;

    return { id: cs.id, name: cs.name, totalColdDispatchValue, totalPaidToCold, remainingDue, historyLogs, delayDays, isUrgent };
  }).filter(c => c.totalColdDispatchValue > 0 || c.historyLogs.length > 0 || c.remainingDue !== 0)
    .sort((a, b) => {
      if (a.isUrgent !== b.isUrgent) return a.isUrgent ? -1 : 1;
      return b.remainingDue - a.remainingDue;
    });

  return (
    <div style={s.content}>
      <div style={{ ...s.rowBetween, marginBottom: 8 }}>
        <span style={{ fontWeight: 700, fontSize: 16 }}>❄️ Cold Outstandings (Active)</span>
        <button onClick={() => { setEditItem(null); setPayForm({ cold_storage_id: "", amount: "", payment_mode: "cash", date: today() }); setShowPayForm(true); }} style={s.btnSm(clr.orange + "22", clr.orange)}>+ Record Paid to Cold</button>
      </div>
      <button onClick={exportColdPaymentsCSV} style={{ ...s.btnSm(), width: "100%", marginBottom: 14, justifyContent: "center" }}>⬇️ Export CSV (Cold Payments)</button>

      {activeColdSummary.length === 0 ? (
        <div style={{ ...s.card, color: clr.muted, textAlign: "center", padding: 20 }}>Koi active cold storage records ya stock nahi mila.</div>
      ) : (
        activeColdSummary.map(cs => (
          <div key={cs.id} style={{ ...s.card, marginBottom: 12, borderLeft: cs.isUrgent ? `4px solid ${clr.red}` : undefined }}>
            <div style={s.rowBetween}>
              <span style={{ fontWeight: 800, fontSize: 15 }}>{cs.name}</span>
              <strong style={{ color: cs.remainingDue > 0 ? clr.orange : clr.green, fontSize: 16 }}>
                {cs.remainingDue >= 0 ? `Due: ₹${fmt(cs.remainingDue)}` : `Advance: ₹${fmt(Math.abs(cs.remainingDue))}`}
              </strong>
            </div>
            {cs.isUrgent && (
              <div style={{ marginTop: 6 }}><Badge v={`🔴 Urgent${cs.delayDays > 20 ? ` — ${cs.delayDays}d Delayed` : ""}`} color={clr.red} /></div>
            )}
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, fontSize: 12, color: clr.muted, marginTop: 8 }}>
              <div>Dispatched (GP) Value: <strong style={{ color: clr.orange }}>₹{fmt(cs.totalColdDispatchValue)}</strong></div>
              <div>Total Paid: <strong style={{ color: clr.green }}>₹{fmt(cs.totalPaidToCold)}</strong></div>
            </div>

            <div style={{ marginTop: 8, background: clr.card2, borderRadius: 8, padding: 8 }}>
              <div style={{ ...s.label, fontSize: "11px", color: clr.muted, marginBottom: 4 }}>Payment Ledger History</div>
              {cs.historyLogs.length === 0 ? (
                <div style={{ fontSize: 12, color: clr.muted }}>No past payments recorded.</div>
              ) : (
                cs.historyLogs.map((log, idx) => (
                  <div key={idx} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12, padding: "6px 0", borderBottom: idx !== cs.historyLogs.length - 1 ? `1px solid ${clr.border}` : "none" }}>
                    <span>📅 {log.date} — Paid <strong style={{ color: clr.green }}>₹{fmt(log.amount)}</strong> ({log.payment_mode})</span>
                    <div style={{ display: "flex", gap: "4px" }}>
                      <button 
                        onClick={() => { setEditItem(log); setPayForm({ ...log }); setShowPayForm(true); }} 
                        style={{ ...s.btnSm(), padding: "2px 6px", fontSize: "11px" }}>
                        ✏️
                      </button>
                      <button 
                        onClick={() => triggerColdDelete(log.id)} 
                        style={{ ...s.btnSm(), padding: "2px 6px", fontSize: "11px", color: clr.red }}>
                        🗑️
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ))
      )}

      <Modal open={showPayForm} onClose={() => setShowPayForm(false)} title={editItem ? "Edit Cold Storage Payment" : "Record Cold Storage Payment"}>
        <Field label="Select Cold Storage">
          <select style={s.select} value={payForm.cold_storage_id} onChange={e => setPayForm({ ...payForm, cold_storage_id: e.target.value })} disabled={!!editItem}>
            <option value="">Choose Storage Location</option>
            {coldStorages.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
        <Field label="Amount Paid (₹)"><input type="number" style={s.input} value={payForm.amount} onChange={e => setPayForm({ ...payForm, amount: e.target.value })} /></Field>
        <Field label="Payment Method">
          <select style={s.select} value={payForm.payment_mode} onChange={e => setPayForm({ ...payForm, payment_mode: e.target.value })}>
            <option value="cash">Cash</option>
            <option value="IMPS">IMPS / NetBanking</option>
            <option value="UPI">UPI</option>
            <option value="Cheque">Cheque</option>
          </select>
        </Field>
        <Field label="Payment Date"><input type="date" style={s.input} value={payForm.date} onChange={e => setPayForm({ ...payForm, date: e.target.value })} /></Field>
        <button onClick={saveColdPayment} style={s.btn(clr.orange, "#000")}>{editItem ? "Update Storage Entry" : "Log Cold Payment Entry"}</button>
      </Modal>
    </div>
  );
};

// ===== PROFIT REALIZATION REPORT =====
const PnLScreen = ({ dispatches, parties, mandis }) => {
  return (
    <div style={s.content}>
      <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 10 }}>Realized Profit & Loss Statements</div>
      {dispatches.filter(d => (d.total_mandi_sale_amount || 0) > 0).map(sale => {
        const partyName = parties.find(p => p.id === sale.destination_party_id)?.name || "Unknown";
        const mandiName = mandis.find(m => m.id === sale.mandi_id)?.name || "Unknown";
        const totalPurchaseCost = (sale.lot_details || []).reduce((s, item) => s + (parseFloat(item.purchase_lot_value) || 0), 0);
        const currentExp = parseFloat(sale.total_expenses) || 0;
        const netMargin = sale.total_mandi_sale_amount - totalPurchaseCost - currentExp;

        return (
          <div key={sale.id} style={{ ...s.card, borderLeft: `4px solid ${clr.blue}` }}>
            <div style={s.rowBetween}><Badge v={`GP: ${sale.gatepass_id}`} color={clr.blue} /><strong style={{ color: clr.green, fontSize: 14 }}>{mandiName}</strong></div>
            <div style={{ fontSize: 13, color: clr.muted, marginTop: 4 }}>Party Reference: <strong>{partyName}</strong></div>
            <div style={s.divider} />
            <div style={{ fontSize: 13, background: clr.card2, padding: 8, borderRadius: 8 }}>
              <div>Stock Purchase Cost: <strong>₹{fmt(totalPurchaseCost)}</strong></div>
              <div>Gross Sale Revenue: <strong style={{ color: clr.green }}>₹{fmt(sale.total_mandi_sale_amount)}</strong></div>
              <div>Mandi Expenses Registered: <strong style={{ color: clr.orange }}>₹{fmt(currentExp)}</strong></div>
              <div style={{ borderTop: `1px solid ${clr.border}`, paddingTop: 6, marginTop: 6 }}>
                Net Net GP Margin: <strong style={{ fontSize: 15, color: netMargin >= 0 ? clr.green : clr.red }}>₹{fmt(netMargin)}</strong>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ===== ADMINISTRATIVE SETUP MASTER =====
const MasterSection = ({ title, items, fields, ops }) => {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({});

  const save = async () => {
    if (!form[fields[0].key]?.trim()) return alert("Fill value");
    await ops.addItem({ id: uid(), ...form });
    setShowForm(false);
    setForm({});
  };

  const triggerMasterDelete = async (id) => {
    if (window.confirm(`🚨 Kya aap sach me ye registry item delete karna chahte hain?`)) {
      await ops.deleteItem(id);
    }
  };

  return (
    <div style={{ marginBottom: 18 }}>
      <div style={s.rowBetween}><span style={{ fontWeight: 700, fontSize: 15 }}>{title} Registry</span><button onClick={() => setShowForm(true)} style={s.btnSm()}>+ Add</button></div>
      {items.map(item => (
        <div key={item.id} style={{ ...s.card2, margin: "6px 0", fontSize: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>{item[fields[0].key]}</span>
          <button onClick={() => triggerMasterDelete(item.id)} style={{ background: "none", border: "none", color: clr.red, cursor: "pointer", fontSize: "12px" }}>🗑️</button>
        </div>
      ))}
      <Modal open={showForm} onClose={() => setShowForm(false)} title={`Configure ${title}`}>
        {fields.map(f => <Field key={f.key} label={f.label}><input style={s.input} value={form[f.key] || ""} onChange={e => setForm({ ...form, [f.key]: e.target.value })} /></Field>)}
        <button onClick={save} style={s.btn()}>Submit Master Setup</button>
      </Modal>
    </div>
  );
};

const monthLabel = (d) => d ? new Date(d + "T00:00:00").toLocaleDateString("en-IN", { month: "short", year: "numeric" }) : "";

const SessionSection = ({ sessionList, activeSessionId, onSelect, onCreate }) => {
  const [showForm, setShowForm] = useState(false);
  const [month, setMonth] = useState(today().slice(0, 7));
  const [name, setName] = useState("");

  const defaultName = () => { const y = parseInt(month.slice(0, 4)) || new Date().getFullYear(); return `${y}-${String(y + 1).slice(2)}`; };

  const create = async () => {
    if (!month) return alert("❌ Start month select karo!");
    const finalName = name.trim() || defaultName();
    if (!window.confirm(`Naya session "${finalName}" ${monthLabel(month + "-01")} se shuru hoga. Purana session safe rahega aur kabhi bhi Open karke edit kar sakte ho. Aage badhein?`)) return;
    await onCreate(finalName, month + "-01");
    setShowForm(false);
    setName("");
  };

  return (
    <div style={{ marginBottom: 18 }}>
      <div style={s.rowBetween}><span style={{ fontWeight: 700, fontSize: 15 }}>Sessions Registry</span><button onClick={() => setShowForm(true)} style={s.btnSm()}>+ New Session</button></div>
      {[...sessionList].reverse().map(x => (
        <div key={x.id} style={{ ...s.card2, margin: "6px 0", fontSize: 14, display: "flex", justifyContent: "space-between", alignItems: "center", borderLeft: x.id === activeSessionId ? `4px solid ${clr.accent}` : undefined }}>
          <div>
            <div style={{ fontWeight: 700 }}>{x.name}</div>
            <div style={{ fontSize: 11, color: clr.muted }}>{x.start_date ? monthLabel(x.start_date) : "Shuruaat"} → {x.end_date ? monthLabel(x.end_date) : "Chalu"}</div>
          </div>
          {x.id === activeSessionId ? <Badge v="OPEN" color={clr.green} /> : <button onClick={() => onSelect(x.id)} style={s.btnSm()}>Open</button>}
        </div>
      ))}
      <Modal open={showForm} onClose={() => setShowForm(false)} title="Start New Session">
        <Field label="Session Name"><input style={s.input} value={name} placeholder={defaultName()} onChange={e => setName(e.target.value)} /></Field>
        <Field label="Start Month"><input type="month" style={s.input} value={month} onChange={e => setMonth(e.target.value)} /></Field>
        <div style={{ fontSize: 12, color: clr.muted, marginBottom: 12 }}>Purana session ka data delete nahi hoga. Naya session khali shuru hoga, aur purane session ko "Open" karke dekh ya edit kar sakte ho.</div>
        <button onClick={create} style={s.btn()}>Start Session</button>
      </Modal>
    </div>
  );
};

const MasterScreen = ({ sessionList, activeSessionId, onSelectSession, onCreateSession, varieties, gradings, coldStorages, mandis, parties, opsV, opsG, opsCS, opsM, opsPA }) => (
  <div style={s.content}>
    <SessionSection sessionList={sessionList} activeSessionId={activeSessionId} onSelect={onSelectSession} onCreate={onCreateSession} />
    <MasterSection title="Potato Varieties" items={varieties} fields={[{ key: "name", label: "Variety Name" }]} ops={opsV} />
    <MasterSection title="Gradings Category" items={gradings} fields={[{ key: "name", label: "Grading Name" }]} ops={opsG} />
    <MasterSection title="Cold Storages Facility" items={coldStorages} fields={[{ key: "name", label: "Facility Name" }]} ops={opsCS} />
    <MasterSection title="Mandi Locations" items={mandis} fields={[{ key: "name", label: "Mandi Location" }]} ops={opsM} />
    <MasterSection title="Trading Parties" items={parties} fields={[{ key: "name", label: "Party Corporate Name" }]} ops={opsPA} />
  </div>
);

// ===== CORE APP ARCHITECTURE =====
export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [activeSessionId, setActiveSessionId] = useState(() => { try { return localStorage.getItem("aloo_active_session") || ""; } catch (e) { return ""; } });
  const varieties = useSupabaseTable("varieties");
  const gradings = useSupabaseTable("gradings");
  const coldStorages = useSupabaseTable("cold_storages");
  const mandis = useSupabaseTable("mandis");
  const parties = useSupabaseTable("parties");
  const rawPurchases = useSupabaseTable("purchases");
  const rawDispatches = useSupabaseTable("dispatches");
  const rawPayments = useSupabaseTable("payments");
  const rawColdPayments = useSupabaseTable("cold_payments");
  const sessions = useSupabaseTable("sessions");

  const isGlobalLoading = 
    varieties.loading || gradings.loading || coldStorages.loading || 
    mandis.loading || parties.loading || rawPurchases.loading || 
    rawDispatches.loading || rawPayments.loading || rawColdPayments.loading || sessions.loading;

  // ===== SESSION LOGIC (purane records bina session_id wale "s0" me gine jate hain) =====
  const dayBefore = (dateStr) => new Date(new Date(dateStr).getTime() - 86400000).toISOString().slice(0, 10);
  const realSessions = [...sessions.data].sort((a, b) => String(a.start_date).localeCompare(String(b.start_date)));
  const sessionList = [
    { id: "s0", name: "Purana Data (Session 1)", start_date: null, end_date: realSessions[0] ? dayBefore(realSessions[0].start_date) : null },
    ...realSessions
  ];
  const currentSessionId = sessionList.find(x => x.id === activeSessionId) ? activeSessionId : sessionList[sessionList.length - 1].id;

  const selectSession = (id) => {
    setActiveSessionId(id);
    try { localStorage.setItem("aloo_active_session", id); } catch (e) {}
  };

  const createSession = async (name, startDate) => {
    const prev = sessionList[sessionList.length - 1];
    const created = await sessions.addItem({ id: uid(), name, start_date: startDate, end_date: null });
    if (created) {
      if (prev && prev.id !== "s0") await sessions.editItem(prev.id, { end_date: dayBefore(startDate) });
      selectSession(created.id);
    }
  };

  const inSession = (x) => (x.session_id || "s0") === currentSessionId;
  const scopedOps = (ops) => ({ ...ops, data: ops.data.filter(inSession), addItem: (item) => ops.addItem({ ...item, session_id: currentSessionId }) });
  const purchases = scopedOps(rawPurchases);
  const dispatches = scopedOps(rawDispatches);
  const payments = scopedOps(rawPayments);
  const coldPayments = scopedOps(rawColdPayments);

  if (isGlobalLoading) {
    return (
      <div style={{ ...s.screen, display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", flexDirection: "column", gap: "12px" }}>
        <div style={{ fontSize: "24px" }}>🥔</div>
        <span style={{ color: clr.accent, fontWeight: 700, fontSize: "16px" }}>Loading AlooTrader Database...</span>
        <span style={{ color: clr.muted, fontSize: "13px" }}>Please wait while sync stabilizes.</span>
      </div>
    );
  }

  return (
    <div style={s.screen}>
      <div style={s.header}>
        <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.15 }}>
          <span style={{ fontWeight: 900, fontSize: 18, color: clr.accent, letterSpacing: 0.5 }}>🥔 JSN FARM</span>
          <span style={{ fontSize: 10, color: clr.muted, fontWeight: 600 }}>AlooTrader v5.8</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <select
            value={currentSessionId}
            onChange={e => selectSession(e.target.value)}
            style={{ background: clr.card2, color: clr.accent, border: `1px solid ${clr.border}`, borderRadius: 6, padding: "4px 6px", fontSize: 12, fontWeight: 700, maxWidth: 110, outline: "none" }}
          >
            {sessionList.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}
          </select>
          <Badge v={activeTab.toUpperCase()} color={clr.blue} />
        </div>
      </div>

      {activeTab === "dashboard" && <DashboardScreen purchases={purchases.data} dispatches={dispatches.data} payments={payments.data} mandis={mandis.data} parties={parties.data} varieties={varieties.data} gradings={gradings.data} coldStorages={coldStorages.data} coldPayments={coldPayments.data} />}
      {activeTab === "analytics" && <DispatchAnalyticsScreen dispatches={dispatches.data} parties={parties.data} coldStorages={coldStorages.data} purchases={purchases.data} payments={payments.data} coldPayments={coldPayments.data} mandis={mandis.data} />}
      {activeTab === "purchase" && <PurchaseScreen purchases={purchases.data} dispatches={dispatches.data} opsP={purchases} varieties={varieties.data} gradings={gradings.data} coldStorages={coldStorages.data} />}
      {activeTab === "dispatch" && <DispatchScreen dispatches={dispatches.data} purchases={purchases.data} opsD={dispatches} opsP={purchases} parties={parties.data} mandis={mandis.data} varieties={varieties.data} gradings={gradings.data} 
{activeTab === "sale" && <SaleScreen dispatches={dispatches.data} opsD={dispatches} parties={parties.data} mandis={mandis.data} />}
      {activeTab === "payment" && <PaymentScreen dispatches={dispatches.data} purchases={purchases.data} payments={payments.data} opsPayment={payments} parties={parties.data} />}
      {activeTab === "colddue" && <ColdStorageDueScreen purchases={purchases.data} dispatches={dispatches.data} coldStorages={coldStorages.data} coldPayments={coldPayments.data} opsColdPayment={coldPayments} />}
      {activeTab === "pnl" && <PnLScreen dispatches={dispatches.data} parties={parties.data} mandis={mandis.data} />}
      {activeTab === "master" && <MasterScreen sessionList={sessionList} activeSessionId={currentSessionId} onSelectSession={selectSession} onCreateSession={createSession} varieties={varieties.data} gradings={gradings.data} coldStorages={coldStorages.data} mandis={mandis.data} parties={parties.data} opsV={varieties} opsG={gradings} opsCS={coldStorages} opsM={mandis} opsPA={parties} />}

      <div style={s.navBar}>
        <button onClick={() => setActiveTab("dashboard")} style={s.navItem(activeTab === "dashboard")}>📊</button>
        <button onClick={() => setActiveTab("analytics")} style={s.navItem(activeTab === "analytics")}>🚚</button>
        <button onClick={() => setActiveTab("purchase")} style={s.navItem(activeTab === "purchase")}>📥</button>
        <button onClick={() => setActiveTab("dispatch")} style={s.navItem(activeTab === "dispatch")}>📤</button>
        <button onClick={() => setActiveTab("sale")} style={s.navItem(activeTab === "sale")}>💰</button>
        <button onClick={() => setActiveTab("payment")} style={s.navItem(activeTab === "payment")}>💳</button>
        <button onClick={() => setActiveTab("colddue")} style={s.navItem(activeTab === "colddue")}>❄️</button>
        <button onClick={() => setActiveTab("pnl")} style={s.navItem(activeTab === "pnl")}>📈</button>
        <button onClick={() => setActiveTab("master")} style={s.navItem(activeTab === "master")}>⚙️</button>
      </div>
    </div>
  );
}
