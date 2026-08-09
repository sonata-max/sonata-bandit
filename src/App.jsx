import React, { useState, useEffect, useMemo } from "react";
import {
  Menu, X, Star, Check, ChevronLeft, ChevronRight, MessageCircle,
  MapPin, Phone, Mail, AtSign, ShieldCheck, Gauge, Users, Clock,
} from "lucide-react";

/* ---------------------------------------------------------
   DESIGN TOKENS
   Palette: warm paper white + near-black ink + a single
   route-marker amber accent. Type: Anton (display / signage),
   Inter (body), JetBrains Mono (prices, dates, plate codes).
--------------------------------------------------------- */
const TOKENS = `
@import url('https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap');

.sb-root {
  --bg: #FAFAF6;
  --ink: #15150F;
  --ink-soft: #56564C;
  --accent: #E8A324;
  --accent-ink: #4A3106;
  --line: #E2E0D4;
  --panel: #F1EFE4;
  --panel-dark: #1B1B14;
  font-family: 'Inter', sans-serif;
  background: var(--bg);
  color: var(--ink);
}
.sb-display { font-family: 'Anton', sans-serif; letter-spacing: 0.01em; text-transform: uppercase; }
.sb-mono { font-family: 'JetBrains Mono', monospace; }
.sb-route-line {
  height: 1px;
  width: 100%;
  background-image: repeating-linear-gradient(90deg, var(--ink) 0px, var(--ink) 10px, transparent 10px, transparent 18px);
  opacity: 0.25;
}
.sb-btn-primary {
  background: var(--ink); color: var(--bg); font-family: 'Inter', sans-serif; font-weight: 600;
  padding: 0.85rem 1.6rem; border-radius: 2px; transition: transform .15s ease, background .15s ease;
  display: inline-flex; align-items: center; gap: 0.5rem;
}
.sb-btn-primary:hover { background: var(--accent); color: var(--accent-ink); transform: translateY(-1px); }
.sb-btn-secondary {
  background: transparent; color: var(--ink); font-weight: 600; padding: 0.85rem 1.6rem;
  border: 1.5px solid var(--ink); border-radius: 2px; transition: all .15s ease;
  display: inline-flex; align-items: center; gap: 0.5rem;
}
.sb-btn-secondary:hover { background: var(--ink); color: var(--bg); }
.sb-card { background: var(--panel); border: 1px solid var(--line); }
.sb-fade-up { animation: sbFadeUp .6s ease both; }
@keyframes sbFadeUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
.sb-dash-anim { stroke-dasharray: 6 6; animation: sbDash 30s linear infinite; }
@keyframes sbDash { to { stroke-dashoffset: -400; } }
@media (prefers-reduced-motion: reduce) { .sb-dash-anim { animation: none; } .sb-fade-up { animation: none; } }
`;

/* ---------------------------------------------------------
   DATA
--------------------------------------------------------- */
const FLEET = [
  {
    id: "trail-250",
    name: "Trail Adventure 250",
    tagline: "Buat medan menanjak & jalur tanah",
    cc: "250cc",
    transmisi: "Manual",
    kapasitas: "2 orang",
    price: 150000,
    stock: 3,
    tag: "Off-road",
  },
  {
    id: "matic-155",
    name: "Matic Touring 155",
    tagline: "Nyaman & gampang buat pemula",
    cc: "155cc",
    transmisi: "Otomatis",
    kapasitas: "2 orang",
    price: 90000,
    stock: 9,
    tag: "Favorit turis",
  },
  {
    id: "sport-150",
    name: "Sport Tourer 150",
    tagline: "Lincah di tikungan jalan gunung",
    cc: "150cc",
    transmisi: "Manual",
    kapasitas: "2 orang",
    price: 110000,
    stock: 5,
    tag: "Jalan aspal",
  },
  {
    id: "trail-150",
    name: "Trail Adventure 150",
    tagline: "Versi hemat buat harian",
    cc: "150cc",
    transmisi: "Manual",
    kapasitas: "2 orang",
    price: 120000,
    stock: 2,
    tag: "Sisa terbatas",
  },
];

const STEPS = [
  { n: "01", title: "Pilih motor & tanggal", desc: "Cek armada yang tersedia, tentukan tanggal ambil dan kembali." },
  { n: "02", title: "Isi data diri", desc: "Nama, nomor WhatsApp, dan titik jemput / lokasi ambil motor." },
  { n: "03", title: "Bayar online", desc: "Transfer bank atau QRIS, konfirmasi otomatis lewat email & WA." },
  { n: "04", title: "Ambil motor & jalan", desc: "Datang sesuai jadwal, cek kondisi motor, langsung berangkat." },
];

const TESTIMONIALS = [
  { name: "Dimas P.", route: "Kintamani – Batur", quote: "Motor trail-nya kuat banget dipakai tanjakan, servis juga cepat waktu booking mendadak.", rating: 5 },
  { name: "Sarah K.", route: "Bedugul – Munduk", quote: "Prosesnya simpel, tinggal pilih tanggal dan bayar, sampai lokasi motor udah siap.", rating: 5 },
  { name: "Andre W.", route: "Ijen – Kawah Wurung", quote: "Harga jelas dari awal, nggak ada biaya tambahan mendadak. Bakal sewa lagi.", rating: 4 },
];

const WA_NUMBER = "6281234567890";

/* ---------------------------------------------------------
   HELPERS
--------------------------------------------------------- */
const rupiah = (n) => "Rp " + n.toLocaleString("id-ID");
const pad2 = (n) => String(n).padStart(2, "0");
const toKey = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const genCode = () => "SB-" + Math.random().toString(36).slice(2, 8).toUpperCase();

function RouteMountain() {
  return (
    <svg viewBox="0 0 560 380" className="w-full h-auto" role="img" aria-label="Ilustrasi rute jalan pegunungan">
      <polygon points="0,380 90,180 170,300 240,120 340,300 400,160 480,300 560,220 560,380" fill="var(--panel)" stroke="var(--line)" strokeWidth="1" />
      <polygon points="60,380 150,240 230,340 310,190 400,340 480,260 560,340 560,380 60,380" fill="var(--ink)" opacity="0.06" />
      <path d="M20,360 C120,300 140,340 200,260 C260,180 300,240 340,190 C390,130 430,180 520,60"
        fill="none" stroke="var(--accent)" strokeWidth="3" className="sb-dash-anim" strokeLinecap="round" />
      <circle cx="520" cy="60" r="7" fill="var(--accent)" />
      <circle cx="520" cy="60" r="12" fill="none" stroke="var(--accent)" strokeWidth="1.5" opacity="0.5" />
    </svg>
  );
}

function BikeIcon({ tint = "var(--ink)" }) {
  return (
    <svg viewBox="0 0 100 60" width="56" height="34" aria-hidden="true">
      <circle cx="20" cy="46" r="11" fill="none" stroke={tint} strokeWidth="3" />
      <circle cx="80" cy="46" r="11" fill="none" stroke={tint} strokeWidth="3" />
      <path d="M20,46 L40,26 L58,26 L50,46 M40,26 L34,14 M58,26 L80,46 M58,26 L64,20 L74,20"
        fill="none" stroke={tint} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M27,16 h14" stroke={tint} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/* ---------------------------------------------------------
   CALENDAR (custom, no external lib)
--------------------------------------------------------- */
function MiniCalendar({ range, setRange }) {
  const today = useMemo(() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }, []);
  const [view, setView] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const firstDay = new Date(view.getFullYear(), view.getMonth(), 1);
  const startOffset = (firstDay.getDay() + 6) % 7; // Monday-first
  const daysInMonth = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(view.getFullYear(), view.getMonth(), d));

  const monthLabel = view.toLocaleDateString("id-ID", { month: "long", year: "numeric" });

  const handleClick = (day) => {
    if (!day || day < today) return;
    if (!range.start || (range.start && range.end)) {
      setRange({ start: day, end: null });
    } else if (day < range.start) {
      setRange({ start: day, end: null });
    } else {
      setRange({ start: range.start, end: day });
    }
  };

  const inRange = (day) => {
    if (!day || !range.start) return false;
    if (!range.end) return toKey(day) === toKey(range.start);
    return day >= range.start && day <= range.end;
  };
  const isEdge = (day) => day && range.start && (toKey(day) === toKey(range.start) || (range.end && toKey(day) === toKey(range.end)));

  return (
    <div className="sb-card p-4" style={{ borderRadius: 4 }}>
      <div className="flex items-center justify-between mb-3">
        <button aria-label="Bulan sebelumnya" onClick={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))}
          className="p-1 hover:opacity-60"><ChevronLeft size={18} /></button>
        <span className="sb-mono text-sm font-medium capitalize">{monthLabel}</span>
        <button aria-label="Bulan berikutnya" onClick={() => setView(new Date(view.getFullYear(), view.getMonth() + 1, 1))}
          className="p-1 hover:opacity-60"><ChevronRight size={18} /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center mb-1">
        {["S", "S", "R", "K", "J", "S", "M"].map((d, i) => (
          <span key={i} className="text-[11px] sb-mono" style={{ color: "var(--ink-soft)" }}>{d}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          const past = day && day < today;
          return (
            <button
              key={i}
              disabled={!day || past}
              onClick={() => handleClick(day)}
              className="text-xs sb-mono aspect-square flex items-center justify-center"
              style={{
                borderRadius: 2,
                color: !day ? "transparent" : past ? "var(--line)" : isEdge(day) ? "var(--bg)" : "var(--ink)",
                background: isEdge(day) ? "var(--ink)" : inRange(day) ? "var(--panel-dark)" : "transparent",
                opacity: isEdge(day) ? 1 : inRange(day) ? 0.15 : 1,
                cursor: !day || past ? "default" : "pointer",
              }}
            >
              {day ? day.getDate() : ""}
            </button>
          );
        })}
      </div>
      <p className="text-[11px] mt-3" style={{ color: "var(--ink-soft)" }}>
        {range.start && !range.end && "Pilih tanggal kembali motor."}
        {range.start && range.end && `${range.start.toLocaleDateString("id-ID")} — ${range.end.toLocaleDateString("id-ID")}`}
        {!range.start && "Pilih tanggal ambil motor."}
      </p>
    </div>
  );
}

/* ---------------------------------------------------------
   BOOKING WIZARD
--------------------------------------------------------- */
function BookingWizard({ motor, onClose }) {
  const [step, setStep] = useState(1);
  const [range, setRange] = useState({ start: null, end: null });
  const [form, setForm] = useState({ name: "", phone: "", location: "" });
  const [payment, setPayment] = useState("qris");
  const [confirmed, setConfirmed] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const days = range.start && range.end
    ? Math.round((range.end - range.start) / 86400000) + 1
    : range.start ? 1 : 0;
  const total = days * motor.price;

  const canNext =
    (step === 1 && range.start) ||
    (step === 2 && form.name.trim() && form.phone.trim().length >= 8) ||
    step === 3;

  const submitBooking = async () => {
    setSaving(true);
    setSaveError("");
    const code = genCode();
    const booking = {
      code,
      motorId: motor.id,
      motorName: motor.name,
      start: range.start ? toKey(range.start) : null,
      end: range.end ? toKey(range.end) : range.start ? toKey(range.start) : null,
      days,
      total,
      payment,
      name: form.name,
      phone: form.phone,
      location: form.location,
      createdAt: new Date().toISOString(),
    };
    try {
      if (window.storage) {
        await window.storage.set(`booking:${code}`, JSON.stringify(booking));
      }
      setConfirmed(booking);
    } catch (e) {
      setSaveError("Gagal menyimpan booking. Coba lagi ya.");
    } finally {
      setSaving(false);
    }
  };

  const waLink = confirmed
    ? `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
        `Halo Sonata Bandit, saya sudah booking ${confirmed.motorName} (${confirmed.code}) untuk ${confirmed.start} s/d ${confirmed.end}. Mohon konfirmasi ya.`
      )}`
    : "#";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(21,21,15,0.6)" }}>
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto" style={{ background: "var(--bg)", borderRadius: 4 }}>
        <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: "var(--line)" }}>
          <div>
            <p className="text-[11px] sb-mono uppercase" style={{ color: "var(--ink-soft)" }}>Booking</p>
            <p className="sb-display text-lg">{motor.name}</p>
          </div>
          <button onClick={onClose} aria-label="Tutup" className="p-1 hover:opacity-60"><X size={20} /></button>
        </div>

        {confirmed ? (
          <div className="p-6 sb-fade-up">
            <div className="flex items-center gap-2 mb-4">
              <ShieldCheck size={22} color="var(--accent)" />
              <p className="sb-display text-xl">Booking terkonfirmasi</p>
            </div>
            <div className="sb-card p-4 mb-4" style={{ borderRadius: 4 }}>
              <p className="sb-mono text-xs mb-1" style={{ color: "var(--ink-soft)" }}>Kode booking</p>
              <p className="sb-mono text-2xl mb-3" style={{ color: "var(--accent-ink)" }}>{confirmed.code}</p>
              <div className="text-sm space-y-1">
                <p>Motor: <span className="font-medium">{confirmed.motorName}</span></p>
                <p>Tanggal: <span className="font-medium">{confirmed.start} — {confirmed.end}</span></p>
                <p>Total: <span className="font-medium sb-mono">{rupiah(confirmed.total)}</span></p>
                <p>Metode bayar: <span className="font-medium capitalize">{confirmed.payment}</span></p>
              </div>
            </div>
            <p className="text-sm mb-4" style={{ color: "var(--ink-soft)" }}>
              Kirim kode booking ke admin lewat WhatsApp untuk verifikasi pembayaran dan atur titik jemput.
            </p>
            <a href={waLink} target="_blank" rel="noopener noreferrer" className="sb-btn-primary w-full justify-center">
              <MessageCircle size={18} /> Konfirmasi via WhatsApp
            </a>
          </div>
        ) : (
          <div className="p-6">
            <div className="flex gap-2 mb-6">
              {[1, 2, 3].map((s) => (
                <div key={s} className="h-1 flex-1" style={{ background: s <= step ? "var(--accent)" : "var(--line)" }} />
              ))}
            </div>

            {step === 1 && (
              <div className="sb-fade-up">
                <p className="text-sm font-medium mb-3">Pilih tanggal sewa</p>
                <MiniCalendar range={range} setRange={setRange} />
                {days > 0 && (
                  <p className="text-sm mt-3 sb-mono">
                    {days} hari &times; {rupiah(motor.price)} = <span className="font-semibold">{rupiah(total)}</span>
                  </p>
                )}
              </div>
            )}

            {step === 2 && (
              <div className="sb-fade-up space-y-3">
                <p className="text-sm font-medium mb-1">Data diri</p>
                <div>
                  <label className="text-xs" style={{ color: "var(--ink-soft)" }}>Nama lengkap</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Nama sesuai KTP"
                    className="w-full mt-1 p-3 text-sm" style={{ border: "1px solid var(--line)", borderRadius: 2, background: "var(--bg)" }} />
                </div>
                <div>
                  <label className="text-xs" style={{ color: "var(--ink-soft)" }}>Nomor WhatsApp</label>
                  <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="08xxxxxxxxxx"
                    className="w-full mt-1 p-3 text-sm sb-mono" style={{ border: "1px solid var(--line)", borderRadius: 2, background: "var(--bg)" }} />
                </div>
                <div>
                  <label className="text-xs" style={{ color: "var(--ink-soft)" }}>Lokasi ambil motor (opsional)</label>
                  <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="Contoh: Hotel / alamat di Kintamani"
                    className="w-full mt-1 p-3 text-sm" style={{ border: "1px solid var(--line)", borderRadius: 2, background: "var(--bg)" }} />
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="sb-fade-up">
                <p className="text-sm font-medium mb-3">Ringkasan & pembayaran</p>
                <div className="sb-card p-4 mb-4 text-sm space-y-1" style={{ borderRadius: 4 }}>
                  <p>Motor: <span className="font-medium">{motor.name}</span></p>
                  <p>Tanggal: <span className="font-medium">{range.start?.toLocaleDateString("id-ID")} — {range.end?.toLocaleDateString("id-ID") || range.start?.toLocaleDateString("id-ID")}</span></p>
                  <p>Durasi: <span className="font-medium">{days} hari</span></p>
                  <p className="pt-1 border-t" style={{ borderColor: "var(--line)" }}>Total: <span className="font-semibold sb-mono">{rupiah(total)}</span></p>
                </div>
                <p className="text-xs font-medium mb-2" style={{ color: "var(--ink-soft)" }}>Metode pembayaran</p>
                <div className="flex gap-2 mb-2">
                  {["qris", "transfer"].map((m) => (
                    <button key={m} onClick={() => setPayment(m)}
                      className="flex-1 p-3 text-sm capitalize"
                      style={{
                        border: `1.5px solid ${payment === m ? "var(--ink)" : "var(--line)"}`,
                        borderRadius: 2,
                        background: payment === m ? "var(--panel)" : "transparent",
                      }}>
                      {m === "qris" ? "QRIS" : "Transfer bank"}
                    </button>
                  ))}
                </div>
                {saveError && <p className="text-xs" style={{ color: "#B23" }}>{saveError}</p>}
              </div>
            )}

            <div className="flex justify-between mt-6">
              <button
                onClick={() => (step === 1 ? onClose() : setStep(step - 1))}
                className="sb-btn-secondary text-sm py-2 px-4"
              >
                {step === 1 ? "Batal" : "Kembali"}
              </button>
              {step < 3 ? (
                <button disabled={!canNext} onClick={() => setStep(step + 1)}
                  className="sb-btn-primary text-sm py-2 px-4" style={{ opacity: canNext ? 1 : 0.4 }}>
                  Lanjut
                </button>
              ) : (
                <button disabled={saving} onClick={submitBooking} className="sb-btn-primary text-sm py-2 px-4">
                  {saving ? "Menyimpan..." : "Konfirmasi booking"}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   MAIN APP
--------------------------------------------------------- */
export default function SonataBanditSite() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [bookingMotor, setBookingMotor] = useState(null);
  const [myBookings, setMyBookings] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    async function loadBookings() {
      try {
        if (!window.storage) return;
        const list = await window.storage.list("booking:");
        if (!list || !list.keys) return;
        const results = [];
        for (const k of list.keys) {
          try {
            const r = await window.storage.get(k);
            if (r) results.push(JSON.parse(r.value));
          } catch (_) {}
        }
        results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setMyBookings(results);
      } catch (_) {}
    }
    loadBookings();
  }, [bookingMotor]);

  const navLinks = [
    { label: "Armada", href: "#armada" },
    { label: "Cara sewa", href: "#cara-sewa" },
    { label: "Testimoni", href: "#testimoni" },
    { label: "Kontak", href: "#kontak" },
  ];

  return (
    <div className="sb-root min-h-screen">
      <style>{TOKENS}</style>

      {/* NAV */}
      <header className="sticky top-0 z-40" style={{ background: "var(--bg)", borderBottom: "1px solid var(--line)" }}>
        <div className="max-w-6xl mx-auto flex items-center justify-between px-5 py-4">
          <a href="#top" className="sb-display text-lg tracking-wide">Sonata Bandit</a>
          <nav className="hidden md:flex items-center gap-7">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} className="text-sm font-medium hover:opacity-60">{l.label}</a>
            ))}
            <button onClick={() => setShowHistory(true)} className="text-sm font-medium hover:opacity-60">
              Booking saya
            </button>
            <a href="#armada" className="sb-btn-primary text-sm py-2 px-4">Booking sekarang</a>
          </nav>
          <button className="md:hidden p-2" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {menuOpen && (
          <div className="md:hidden flex flex-col gap-1 px-5 pb-4" style={{ borderTop: "1px solid var(--line)" }}>
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="py-2 text-sm font-medium">{l.label}</a>
            ))}
            <button onClick={() => { setShowHistory(true); setMenuOpen(false); }} className="py-2 text-sm font-medium text-left">Booking saya</button>
          </div>
        )}
      </header>

      {/* HERO */}
      <section id="top" className="max-w-6xl mx-auto px-5 pt-14 pb-16 grid md:grid-cols-2 gap-10 items-center">
        <div className="sb-fade-up">
          <p className="sb-mono text-xs mb-4 tracking-wider" style={{ color: "var(--accent-ink)" }}>RENTAL MOTOR · KAWASAN GUNUNG</p>
          <h1 className="sb-display leading-[0.95] mb-5" style={{ fontSize: "clamp(2.6rem, 6vw, 4.2rem)" }}>
            Jalan ke gunung, tinggal gas.
          </h1>
          <p className="text-base mb-8 max-w-md" style={{ color: "var(--ink-soft)" }}>
            Sonata Bandit menyewakan motor matic, sport, dan trail untuk rute pegunungan.
            Booking online, motor siap, ambil dan langsung berangkat.
          </p>
          <div className="flex flex-wrap gap-3 mb-10">
            <a href="#armada" className="sb-btn-primary">Lihat armada</a>
            <a href="#cara-sewa" className="sb-btn-secondary">Cara sewa</a>
          </div>
          <div className="sb-route-line mb-6" />
          <div className="flex gap-8 sb-mono">
            <div>
              <p className="text-2xl font-medium" style={{ color: "var(--accent-ink)" }}>19</p>
              <p className="text-[11px]" style={{ color: "var(--ink-soft)" }}>Unit motor</p>
            </div>
            <div>
              <p className="text-2xl font-medium" style={{ color: "var(--accent-ink)" }}>12</p>
              <p className="text-[11px]" style={{ color: "var(--ink-soft)" }}>Rute favorit</p>
            </div>
            <div>
              <p className="text-2xl font-medium" style={{ color: "var(--accent-ink)" }}>4.9</p>
              <p className="text-[11px]" style={{ color: "var(--ink-soft)" }}>Rating rata-rata</p>
            </div>
          </div>
        </div>
        <div className="sb-fade-up"><RouteMountain /></div>
      </section>

      <div className="max-w-6xl mx-auto px-5"><div className="sb-route-line" /></div>

      {/* ARMADA */}
      <section id="armada" className="max-w-6xl mx-auto px-5 py-16">
        <div className="flex items-end justify-between mb-8 flex-wrap gap-3">
          <div>
            <p className="sb-mono text-xs mb-2" style={{ color: "var(--accent-ink)" }}>ARMADA</p>
            <h2 className="sb-display text-3xl">Pilih motor sesuai medan</h2>
          </div>
          <p className="text-sm max-w-xs" style={{ color: "var(--ink-soft)" }}>
            Semua motor dicek rutin sebelum diberangkatkan: rem, ban, oli, dan surat lengkap.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 gap-5">
          {FLEET.map((m) => (
            <div key={m.id} className="sb-card p-5 flex flex-col" style={{ borderRadius: 4 }}>
              <div className="flex items-start justify-between mb-3">
                <BikeIcon />
                <span className="text-[10px] sb-mono px-2 py-1" style={{ background: "var(--bg)", border: "1px solid var(--line)", color: "var(--ink-soft)" }}>
                  {m.tag}
                </span>
              </div>
              <p className="sb-display text-xl mb-1">{m.name}</p>
              <p className="text-sm mb-4" style={{ color: "var(--ink-soft)" }}>{m.tagline}</p>
              <div className="grid grid-cols-3 gap-2 text-[11px] sb-mono mb-4" style={{ color: "var(--ink-soft)" }}>
                <div><Gauge size={14} className="mb-1" /><br />{m.cc}</div>
                <div>{m.transmisi}</div>
                <div><Users size={12} className="mb-1" /><br />{m.kapasitas}</div>
              </div>
              <div className="flex items-center justify-between mt-auto pt-3" style={{ borderTop: "1px solid var(--line)" }}>
                <div>
                  <p className="sb-mono text-lg font-semibold" style={{ color: "var(--accent-ink)" }}>{rupiah(m.price)}</p>
                  <p className="text-[11px]" style={{ color: "var(--ink-soft)" }}>per hari · sisa {m.stock} unit</p>
                </div>
                <button onClick={() => setBookingMotor(m)} className="sb-btn-primary text-sm py-2 px-4">Booking</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-5"><div className="sb-route-line" /></div>

      {/* CARA SEWA */}
      <section id="cara-sewa" className="max-w-6xl mx-auto px-5 py-16">
        <p className="sb-mono text-xs mb-2" style={{ color: "var(--accent-ink)" }}>CARA SEWA</p>
        <h2 className="sb-display text-3xl mb-10">Empat langkah, motor siap jalan</h2>
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6">
          {STEPS.map((s, i) => (
            <div key={s.n}>
              <p className="sb-mono text-3xl mb-3" style={{ color: "var(--line)" }}>{s.n}</p>
              <p className="font-semibold mb-2">{s.title}</p>
              <p className="text-sm" style={{ color: "var(--ink-soft)" }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-5"><div className="sb-route-line" /></div>

      {/* TESTIMONI */}
      <section id="testimoni" className="max-w-6xl mx-auto px-5 py-16">
        <p className="sb-mono text-xs mb-2" style={{ color: "var(--accent-ink)" }}>TESTIMONI</p>
        <h2 className="sb-display text-3xl mb-10">Kata mereka yang sudah touring</h2>
        <div className="grid md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="sb-card p-5" style={{ borderRadius: 4 }}>
              <div className="flex gap-1 mb-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={14} fill={i < t.rating ? "var(--accent)" : "none"} color={i < t.rating ? "var(--accent)" : "var(--line)"} />
                ))}
              </div>
              <p className="text-sm mb-4">"{t.quote}"</p>
              <p className="text-sm font-semibold">{t.name}</p>
              <p className="text-[11px] sb-mono" style={{ color: "var(--ink-soft)" }}>{t.route}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 pb-16">
        <div className="max-w-6xl mx-auto sb-card p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6" style={{ borderRadius: 4 }}>
          <div>
            <h3 className="sb-display text-2xl mb-2">Siap ke gunung minggu ini?</h3>
            <p className="text-sm" style={{ color: "var(--ink-soft)" }}>Booking sekarang, motor dijamin bersih dan siap jalan.</p>
          </div>
          <a href="#armada" className="sb-btn-primary whitespace-nowrap">Lihat armada</a>
        </div>
      </section>

      {/* FOOTER */}
      <footer id="kontak" style={{ background: "var(--panel-dark)", color: "var(--bg)" }}>
        <div className="max-w-6xl mx-auto px-5 py-14 grid md:grid-cols-3 gap-10">
          <div>
            <p className="sb-display text-xl mb-3">Sonata Bandit</p>
            <p className="text-sm opacity-70 mb-4">Rental motor untuk rute pegunungan. Matic, sport, dan trail — booking online, ambil di lokasi.</p>
            <a href={`https://wa.me/${WA_NUMBER}`} target="_blank" rel="noopener noreferrer" className="sb-btn-primary text-sm py-2 px-4" style={{ background: "var(--accent)", color: "var(--accent-ink)" }}>
              <MessageCircle size={16} /> Chat WhatsApp
            </a>
          </div>
          <div className="text-sm space-y-3 opacity-90">
            <p className="sb-mono text-xs opacity-60 uppercase mb-2">Kontak</p>
            <p className="flex items-center gap-2"><MapPin size={15} /> Jl. Raya Kalisem, buleleng, Bali</p>
            <p className="flex items-center gap-2"><Phone size={15} /> +62 813-6755-0108</p>
            <p className="flex items-center gap-2"><Mail size={15} /> halo@sonatabandit.id</p>
            <p className="flex items-center gap-2"><AtSign size={15} /> @sonatabandit.rental</p>
          </div>
          <div className="text-sm space-y-3 opacity-90">
            <p className="sb-mono text-xs opacity-60 uppercase mb-2">Jam operasional</p>
            <p className="flex items-center gap-2"><Clock size={15} /> Setiap hari, 07.00 – 20.00 WITA</p>
            <p className="opacity-70">Pengambilan di luar jam operasional bisa diatur lewat WhatsApp.</p>
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-5 py-5 text-xs opacity-50" style={{ borderTop: "1px solid rgba(250,250,246,0.15)" }}>
          © {new Date().getFullYear()} Sonata Bandit Rental Motor. Semua hak dilindungi.
        </div>
      </footer>

      {bookingMotor && <BookingWizard motor={bookingMotor} onClose={() => setBookingMotor(null)} />}

      {showHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(21,21,15,0.6)" }}>
          <div className="w-full max-w-md max-h-[80vh] overflow-y-auto" style={{ background: "var(--bg)", borderRadius: 4 }}>
            <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: "var(--line)" }}>
              <p className="sb-display text-lg">Booking saya</p>
              <button onClick={() => setShowHistory(false)} aria-label="Tutup"><X size={20} /></button>
            </div>
            <div className="p-5">
              {myBookings.length === 0 ? (
                <p className="text-sm" style={{ color: "var(--ink-soft)" }}>Belum ada booking. Yuk pilih motor dulu di bagian Armada.</p>
              ) : (
                <div className="space-y-3">
                  {myBookings.map((b) => (
                    <div key={b.code} className="sb-card p-4" style={{ borderRadius: 4 }}>
                      <div className="flex justify-between mb-1">
                        <p className="font-semibold text-sm">{b.motorName}</p>
                        <span className="sb-mono text-xs" style={{ color: "var(--accent-ink)" }}>{b.code}</span>
                      </div>
                      <p className="text-xs" style={{ color: "var(--ink-soft)" }}>{b.start} — {b.end} · {rupiah(b.total)}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}