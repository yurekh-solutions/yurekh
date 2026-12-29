import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Clock, User, Building, Target,
  MessageSquare, CheckCircle, ArrowLeft, ArrowRight, Layers,
  TrendingUp, Bot, Shield, ChevronRight, ChevronLeft,
  Video, Check, Pencil, Globe, Mail
} from 'lucide-react';
import SEOHead from "@/components/SEOHead";
import { captureLead } from "@/lib/leadCapture";
import yurekhLogo from "../assets/yurekhlog.webp";

const poppins = { fontFamily: "Poppins, sans-serif" };

// One consultation closes the whole day for that date. Booked days are kept
// in this browser so the picker reopens on the next free day instead of
// offering slots on a day that is already taken.
const BOOKED_KEY = "yurekh_consultation_booked_days";
const dateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const loadBookedDays = (): string[] => {
  try {
    if (typeof window === "undefined") return [];
    const raw = window.localStorage.getItem(BOOKED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    const all = Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
    // Past bookings drop out of the picker — only today and upcoming days matter.
    const current = all.filter(k => k >= dateKey(new Date()));
    if (current.length !== all.length) window.localStorage.setItem(BOOKED_KEY, JSON.stringify(current));
    return current;
  } catch {
    return [];
  }
};
const morningSlots = ['08:00 AM', '08:30 AM', '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM', '01:00 PM'];
const eveningSlots = ['05:00 PM', '05:30 PM', '06:00 PM', '06:30 PM', '07:00 PM', '07:30 PM', '08:00 PM', '08:30 PM', '09:00 PM', '09:30 PM', '10:00 PM'];
const allSlots = [...morningSlots, ...eveningSlots];
// Minutes since midnight for a slot label like "06:30 PM".
const slotMinutes = (t: string): number => {
  const [time, period] = t.split(' ');
  const [hh, mm] = time.split(':').map(Number);
  const h = (hh % 12) + (period === 'PM' ? 12 : 0);
  return h * 60 + mm;
};
// Slots that are still ahead of `now` on the given day.
const availableSlotsOn = (date: Date, now: Date): string[] => {
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  return allSlots.filter(t => {
    const diffDays = Math.round((date.getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 86400000);
    if (diffDays < 0) return false;
    if (diffDays === 0) return slotMinutes(t) > nowMinutes;
    return true;
  });
};
// A day is open when it is not booked and still has at least one slot ahead.
const nextAvailableDay = (from: Date, booked: string[], now: Date): Date => {
  const d = new Date(from);
  for (let i = 0; i < 90; i++) {
    if (!booked.includes(dateKey(d)) && availableSlotsOn(d, now).length > 0) return d;
    d.setDate(d.getDate() + 1);
  }
  return d;
};
// Monday-first grid of days for the month that contains `month`.
const monthGrid = (month: Date): (Date | null)[] => {
  const year = month.getFullYear();
  const m = month.getMonth();
  const lead = (new Date(year, m, 1).getDay() + 6) % 7;
  const total = new Date(year, m + 1, 0).getDate();
  const cells: (Date | null)[] = Array.from({ length: lead }, () => null);
  for (let d = 1; d <= total; d++) cells.push(new Date(year, m, d));
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
};

const BookingForm = () => {
  const today = (() => { const t = new Date(); t.setHours(0, 0, 0, 0); return t; })();

  const [bookedDays, setBookedDays] = useState<string[]>(() => loadBookedDays());
  // selectedDate + selectedTime = the slot the visitor is holding.
  // viewDate = the day currently open in the picker (it advances once a slot is held).
  const [selectedDate, setSelectedDate] = useState<Date>(() => nextAvailableDay(today, loadBookedDays(), new Date()));
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [viewDate, setViewDate] = useState<Date>(() => nextAvailableDay(today, loadBookedDays(), new Date()));
  const [pickedDays, setPickedDays] = useState<string[]>([]);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState<Date>(() => {
    const d = nextAvailableDay(today, loadBookedDays(), new Date());
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [timeOpen, setTimeOpen] = useState(false);
  const calendarRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef<HTMLDivElement>(null);
  const [formData, setFormData] = useState({
    firstName: '', phone: '', email: '', companyName: '', website: '',
    industry: '', businessSize: '', goals: [] as string[],
    otherGoal: '', currentProcess: '', painPoints: '', agreement: false,
  });
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [booked, setBooked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // A booking made in another tab of this browser closes the day here too —
  // the picker then jumps to the next free day.
  useEffect(() => {
    if (booked || step !== 1) return;
    const sync = () => {
      const latest = loadBookedDays();
      setBookedDays(latest);
      if (latest.includes(dateKey(viewDate))) {
        const next = nextAvailableDay(viewDate, latest, new Date());
        setViewDate(next);
      }
    };
    window.addEventListener('storage', sync);
    window.addEventListener('focus', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('focus', sync);
    };
  }, [booked, step, viewDate, today]);

  // Close the date and time pickers on an outside click or Escape.
  useEffect(() => {
    if (!calendarOpen && !timeOpen) return;
    const onPointer = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (calendarRef.current && !calendarRef.current.contains(target)) setCalendarOpen(false);
      if (timeRef.current && !timeRef.current.contains(target)) setTimeOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setCalendarOpen(false);
      setTimeOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('touchstart', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('touchstart', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [calendarOpen, timeOpen]);

  const now = new Date();
  const slotsLeft = availableSlotsOn(viewDate, now);
  const morningLeft = morningSlots.filter(t => slotsLeft.includes(t));
  const eveningLeft = eveningSlots.filter(t => slotsLeft.includes(t));
  // Days that can't be picked: submitted bookings plus the day held by the current pick.
  const closedDays = pickedDays.length ? Array.from(new Set([...bookedDays, ...pickedDays])) : bookedDays;
  const heldKey = selectedTime ? dateKey(selectedDate) : '';
  const shownTime = heldKey && heldKey === dateKey(viewDate) ? selectedTime : '';

  // Holding a slot closes that whole day and moves the picker to the next open day.
  const pickSlot = (time: string) => {
    const key = dateKey(viewDate);
    setPickedDays(prev => Array.from(new Set([...prev.filter(k => k !== heldKey), key])));
    setSelectedDate(new Date(viewDate));
    setSelectedTime(time);
    setTimeOpen(false);
    const next = nextAvailableDay(new Date(viewDate.getTime() + 86400000), [...bookedDays, key], new Date());
    setViewDate(next);
    setCalendarMonth(new Date(next.getFullYear(), next.getMonth(), 1));
  };

  // Releasing the hold so the same day can be re-picked from.
  const changeSlot = () => {
    if (!selectedTime) return;
    const back = new Date(selectedDate);
    setPickedDays(prev => prev.filter(k => k !== dateKey(back)));
    setViewDate(back);
    setCalendarMonth(new Date(back.getFullYear(), back.getMonth(), 1));
    setTimeOpen(true);
  };

  const industries = ['Healthcare', 'E-commerce', 'Real Estate', 'Professional Services', 'Technology', 'Education', 'Manufacturing', 'Retail', 'Finance', 'Food & Beverage', 'Fitness & Wellness', 'Other'];
  const businessSizes = ['Solo Entrepreneur', '2-10 Employees', '11-50 Employees', '51-200 Employees', '200+ Employees'];
  const goalOptions = [
    'Improve online visibility & brand credibility',
    'Streamline operations & reduce manual work',
    'Reduce missed calls — never lose a customer',
    'Scale my business — strategy & execution support',
    'Reduce admin workload for high-value tasks',
    'Increase leads & conversions for real revenue',
    'Other',
  ];

  const handleGoalChange = (goal: string, checked: boolean) => {
    setFormData(prev => ({ ...prev, goals: checked ? [...prev.goals, goal] : prev.goals.filter(g => g !== goal) }));
  };

  const getEffectiveGoals = () => {
    return formData.goals.map(g => g === 'Other' && formData.otherGoal.trim() ? formData.otherGoal.trim() : g);
  };

  const generatePlainSummary = () => {
    const dateStr = selectedDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const goalsText = getEffectiveGoals().length > 0 ? getEffectiveGoals().map(g => `  - ${g}`).join('\n') : '  Not specified';
    return (
      `========================================\n  CONSULTATION REQUEST — Yurekh Solutions\n========================================\n\nREQUESTED DATE & TIME:\n  ${dateStr} at ${selectedTime}\n\nSTATUS: PENDING CONFIRMATION\n  Our team will confirm this slot within 24 hours\n  and share the Google Meet link by email.\n\n----------------------------------------\nCONTACT\n----------------------------------------\n  Name:    ${formData.firstName}\n  Phone:   ${formData.phone}\n  Email:   ${formData.email}\n  Company: ${formData.companyName || '—'}\n  Website: ${formData.website || '—'}\n\n----------------------------------------\nBUSINESS\n----------------------------------------\n  Industry: ${formData.industry || '—'}\n  Size:     ${formData.businessSize || '—'}\n\n----------------------------------------\nGOALS\n----------------------------------------\n${goalsText}\n\n----------------------------------------\nCURRENT PROCESS: ${formData.currentProcess || '—'}\nPAIN POINTS:     ${formData.painPoints || '—'}\n\nCONSULTATION: COMPLIMENTARY\n========================================`
    );
  };

  const generateGoogleCalendarLink = () => {
    const startDate = new Date(selectedDate);
    const [timeStr, period] = selectedTime.split(' ');
    const [hours, minutes] = timeStr.split(':').map(Number);
    let h = hours;
    if (period === 'PM' && h !== 12) h += 12;
    if (period === 'AM' && h === 12) h = 0;
    startDate.setHours(h, minutes, 0, 0);
    const endDate = new Date(startDate.getTime() + 30 * 60 * 1000);
    const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const details = encodeURIComponent(`Consultation request — Yurekh Solutions (pending confirmation)\nOur team will confirm within 24 hours and share the Google Meet link by email.`);
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Consultation Request — Yurekh Solutions (pending confirmation)')}&dates=${fmt(startDate)}/${fmt(endDate)}&details=${details}&location=${encodeURIComponent('Online — Meet link follows confirmation')}&sf=true`;
  };

  const markDayBooked = (date: Date) => {
    const next = Array.from(new Set([...bookedDays, dateKey(date)]));
    setBookedDays(next);
    try {
      window.localStorage.setItem(BOOKED_KEY, JSON.stringify(next));
    } catch {
      // storage blocked — the day still closes for this visit
    }
  };

  const handleSubmit = async () => {
    if (!formData.firstName || !formData.phone || !formData.email || !selectedTime || !formData.agreement) {
      alert('Please fill in all required fields and accept the agreement.');
      return;
    }
    if (submitting) return; // block duplicate submissions
    setSubmitting(true);
    setSubmitError(null);
    // Email delivery — routed to connect@yurekh.com (Web3Forms destination inbox).
    // Only show success after the service confirms delivery.
    const result = await captureLead('New consultation request — yurekh.com', {
      Date: selectedDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
      Time: `${selectedTime} IST`,
      Name: formData.firstName,
      Phone: formData.phone,
      Email: formData.email,
      Company: formData.companyName || '—',
      Website: formData.website || '—',
      Industry: formData.industry || '—',
      'Business size': formData.businessSize || '—',
      Goals: getEffectiveGoals().join('; ') || '—',
      'Current process': formData.currentProcess || '—',
      'Pain points': formData.painPoints || '—',
    });
    setSubmitting(false);
    if (!result.ok) {
      // Delivery failed — keep all entered data and show a recoverable error.
      console.error('[lead] consultation request delivery failed:', result.error);
      setSubmitError(result.error || 'Delivery failed');
      return;
    }
    // This date is now taken — the whole day closes and the picker moves on.
    markDayBooked(selectedDate);
    setPickedDays([]);
    // Open Google Calendar so the visitor can add the requested slot to their calendar
    window.open(generateGoogleCalendarLink(), '_blank');
    setBooked(true);
    // Always bring the confirmation into view — visitors returning from the
    // Google Calendar tab must land on the success message, not the page bottom.
    document.getElementById('booking-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const detailsValid = formData.firstName && formData.phone && formData.email;

  const goTo = (s: 1 | 2 | 3) => {
    setStep(s);
    // Every step transition starts at the top of the card on all screen sizes.
    document.getElementById('booking-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const inputCls = "w-full px-4 py-3.5 rounded-xl bg-white/[0.04] border border-white/10 text-white/90 text-[14px] placeholder:text-white/25 focus:outline-none focus:border-[#1BE1D3]/50 focus:ring-1 focus:ring-[#1BE1D3]/25 focus:bg-white/[0.06] transition-all duration-200";
  const labelCls = "block text-[12px] text-white/60 mb-2 font-medium";

  const primaryBtn = "inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-4 rounded-full text-black font-semibold transition-all duration-300 hover:shadow-[0_0_30px_rgba(27,225,211,0.4)] disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:shadow-none";
  const primaryStyle = { ...poppins, fontSize: "15px", backgroundColor: "#1BE1D3" };
  const ghostBtn = "inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full transition-all duration-300 hover:bg-[rgba(27,225,211,0.15)] hover:border-[rgba(27,225,211,0.5)]";
  const ghostStyle: React.CSSProperties = {
    ...poppins, fontWeight: 600, fontSize: "15px",
    background: "rgba(27,225,211,0.08)", color: "#1BE1D3",
    border: "1px solid rgba(27,225,211,0.25)",
  };

  const stepMeta = [
    { n: 1, title: 'Choose your slot', sub: 'Pick a day and morning or evening time (IST)' },
    { n: 2, title: 'Your details', sub: 'Tell us about you and your business' },
        { n: 3, title: 'Review & submit', sub: 'Review your consultation request' },
  ];

  const benefits = [
    { icon: Target, title: 'Business strategy session', desc: 'A focused discussion on your goals, challenges, and growth opportunities.' },
    { icon: TrendingUp, title: 'Revenue growth plan', desc: 'A roadmap to more leads, conversions, and sustainable business growth.' },
    { icon: Layers, title: 'End-to-end solutions overview', desc: 'How strategy, technology, branding & marketing work together for your business.' },
    { icon: Shield, title: 'No-obligation consultation', desc: 'Get expert advice with no pressure to proceed — your business, your call.' }
  ];

  const stats = [
    { value: '96%', label: 'Client Retention' },
    { value: '3.2x', label: 'Average ROI' },
  ];

  return (
    <div
      className="min-h-screen relative overflow-hidden"
      style={{ background: "linear-gradient(135deg, #000000 0%, #0a1a1a 40%, #0b1f1f 70%, #000000 100%)" }}
    >
      <SEOHead
        title="Book a Consultation | Schedule Your Strategy Session | Yurekh Solutions"
        description="Schedule a consultation with Yurekh Solutions. Discuss your business vision, get expert advice on strategy, technology, branding, and go-to-market. Call +91 91362 42706."
        keywords="book consultation, schedule meeting, consultation, business strategy session, Yurekh Solutions booking"
        canonical="https://yurekh.com/bookingform"
        breadcrumbs={[{ name: "Book Consultation", url: "https://yurekh.com/bookingform" }]}
      />

      {/* Ambient glows */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(27,225,211,0.07),transparent_50%)] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[480px] h-[480px] bg-[#1BE1D3]/[0.04] rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-32 md:pt-36 pb-16 sm:pb-24 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] gap-10 lg:gap-14 items-start">

          {/* ═══════════ LEFT — Pitch panel ═══════════ */}
          <motion.div
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}
            className="lg:sticky lg:top-28 text-center lg:text-left"
          >
            <div className=" mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#1BE1D3]/30 bg-[#1BE1D3]/5 mb-6">
              <img src={yurekhLogo} alt="" width={16} height={16} className="w-4 h-4 flex-shrink-0 object-contain" />
              <span className="text-[#1BE1D3] text-sm font-medium">End-to-End Business Solutions</span>
            </div>
            <h1 className="text-white text-[30px] sm:text-[36px] lg:text-[40px] font-semibold mb-5 leading-[1.2]">
              Transform Your Business with <span className="text-[#1BE1D3]">Yurekh Solutions</span>
            </h1>
            <p className="text-white/70 text-[15px] leading-[1.7] mb-8 max-w-md mx-auto lg:mx-0" style={poppins}>
              From strategy and go-to-market planning to technology, branding, and operations — we deliver integrated business solutions that drive real, measurable growth.
            </p>

            {/* Meeting chips */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-2.5 mb-10" style={poppins}>
              {[
                { icon: Video, text: 'Google Meet' },
                { icon: Clock, text: '30 minutes' },
                { icon: MessageSquare, text: 'client Inquiries' },
                { icon: Globe, text: 'English · Hindi' },
              ].map((c, i) => (
                <span key={i} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/10 bg-white/[0.03] text-white/60 text-[12px]">
                  <c.icon className="w-3.5 h-3.5 text-[#1BE1D3]" /> {c.text}
                </span>
              ))}
            </div>

            {/* Benefits — desktop only (mobile version below the card) */}
            <div className="hidden lg:block space-y-5 mb-10">
              {benefits.map((b, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 + i * 0.1 }}
                  className="flex items-start gap-4"
                >
                  {b.icon && (
                    <div className="w-10 h-10 rounded-xl bg-[#1BE1D3]/10 border border-[#1BE1D3]/25 flex items-center justify-center flex-shrink-0">
                      <b.icon className="w-[18px] h-[18px] text-[#1BE1D3]" />
                    </div>
                  )}
                  <div>
                    <p className="text-white text-[14px] font-semibold">{b.title}</p>
                    <p className="text-white/55 text-[13px] leading-[1.6] mt-0.5" style={poppins}>{b.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Stats — desktop only */}
            <div className="hidden lg:flex items-center gap-8 border-t border-white/10 pt-7">
              {stats.map((s, i) => (
                <div key={i}>
                  <p className="text-[#1BE1D3] text-[24px] font-semibold leading-none">{s.value}</p>
                  <p className="text-white/45 text-[12px] mt-1.5" style={poppins}>{s.label}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* ═══════════ RIGHT — Booking card ═══════════ */}
          <motion.div
            id="booking-card"
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.15 }}
            className="rounded-[28px] p-[1px] bg-gradient-to-b from-[#1BE1D3]/40 via-white/10 to-transparent scroll-mt-28"
          >
            <div className="rounded-[27px] bg-[#0a1414]/95 overflow-hidden">

              {/* Card header */}
              <div className="px-5 sm:px-8 pt-6 sm:pt-7 pb-5 border-b border-white/[0.06]">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div>
                    <AnimatePresence mode="wait">
                      <motion.div key={booked ? 'done' : step} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
                        <h2 className="text-white text-[18px] sm:text-[20px] font-semibold leading-tight">
                          {booked ? 'Booking confirmed' : stepMeta[step - 1].title}
                        </h2>
                        <p className="text-white/50 text-[12px] mt-1" style={poppins}>{booked ? 'Add the session to your Google Calendar below' : stepMeta[step - 1].sub}</p>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                  <span className="flex-shrink-0 px-3.5 py-1.5 rounded-full border border-[#1BE1D3]/25 bg-[#1BE1D3]/[0.06] text-[#1BE1D3] text-[12px] font-semibold" style={poppins}>
                    {booked ? '✓ Done' : `${step} / 3`}
                  </span>
                </div>
                {/* Progress bar */}
                <div className="h-1 rounded-full bg-white/[0.06] overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-[#1BE1D3]/60 to-[#1BE1D3] shadow-[0_0_12px_rgba(27,225,211,0.5)]"
                    animate={{ width: booked ? '100%' : `${(step / 3) * 100}%` }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                  />
                </div>
              </div>

              {/* Card body */}
              <div className="p-5 sm:p-8">
                <AnimatePresence mode="wait">

                  {/* ─── SUCCESS · Booking sent ─── */}
                  {booked && (
                    <motion.div key="done"
                      initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.35 }}
                      className="text-center py-4 sm:py-6"
                    >
                      <div className="w-16 h-16 mx-auto rounded-full bg-[#1BE1D3]/10 border border-[#1BE1D3]/30 flex items-center justify-center mb-5">
                        <CheckCircle className="w-8 h-8 text-[#1BE1D3]" />
                      </div>
                      <h3 className="text-white text-[20px] sm:text-[22px] font-semibold mb-2">Request received!</h3>
                      <p className="text-white/55 text-[13px] sm:text-[14px] leading-[1.7] max-w-md mx-auto mb-6" style={poppins}>
                        Your consultation request is with our team — we'll confirm this slot within 24 hours and email you the Google Meet link. Add the requested time to your calendar as a reminder.
                      </p>

                      <div className="inline-flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 rounded-2xl border border-[#1BE1D3]/25 bg-[#1BE1D3]/[0.05] px-5 py-4 mb-7">
                        <span className="flex items-center gap-2 text-white text-[14px] font-semibold">
                          <Calendar className="w-4 h-4 text-[#1BE1D3]" />
                          {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                        </span>
                        <span className="flex items-center gap-2 text-white text-[14px] font-semibold">
                          <Clock className="w-4 h-4 text-[#1BE1D3]" /> {selectedTime} IST
                        </span>
                        <span className="flex items-center gap-2 text-white/60 text-[13px]" style={poppins}>
                          <Video className="w-4 h-4 text-[#1BE1D3]" /> Google Meet · 30 mins
                        </span>
                      </div>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5">
                        <a
                          href={generateGoogleCalendarLink()}
                          target="_blank" rel="noopener noreferrer"
                          className={`${primaryBtn} w-full sm:w-auto`} style={primaryStyle}
                        >
                          <Calendar className="h-4 w-4 flex-shrink-0" /> Add to Google Calendar
                        </a>
                        <a
                          href={`mailto:connect@yurekh.com?subject=${encodeURIComponent('Consultation Request — ' + formData.firstName)}&body=${encodeURIComponent(generatePlainSummary())}`}
                          className={`${ghostBtn} w-full sm:w-auto`} style={ghostStyle}
                        >
                          <Mail className="h-4 w-4 flex-shrink-0" /> Send via Email
                        </a>
                      </div>

                      <button
                        onClick={() => {
                          const next = nextAvailableDay(new Date(selectedDate.getTime() + 86400000), bookedDays, new Date());
                          setSelectedDate(next);
                          setViewDate(next);
                          setCalendarMonth(new Date(next.getFullYear(), next.getMonth(), 1));
                          setSelectedTime('');
                          setPickedDays([]);
                          setBooked(false);
                          goTo(1);
                        }}
                        className="mt-6 text-white/40 text-[13px] hover:text-[#1BE1D3] transition-colors duration-200 underline underline-offset-4"
                        style={poppins}
                      >
                        Book another slot
                      </button>
                    </motion.div>
                  )}

                  {/* ─── STEP 1 · When ─── */}
                  {!booked && step === 1 && (
                    <motion.div key="s1"
                      initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.3 }}
                    >
                      {/* Date field — opens a full month calendar inline */}
                      <div ref={calendarRef} className="mb-6">
                        <button
                          type="button"
                          onClick={() => {
                            setCalendarMonth(new Date(viewDate.getFullYear(), viewDate.getMonth(), 1));
                            setCalendarOpen(o => !o);
                            setTimeOpen(false);
                          }}
                          aria-haspopup="dialog"
                          aria-expanded={calendarOpen}
                          aria-label="Choose a date"
                          className="w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-4 rounded-2xl border border-white/10 bg-white/[0.02] hover:border-[#1BE1D3]/40 hover:bg-[#1BE1D3]/[0.04] transition-all duration-200 text-left"
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            <span className="w-10 h-10 rounded-xl bg-[#1BE1D3]/10 border border-[#1BE1D3]/25 flex items-center justify-center flex-shrink-0">
                              <Calendar className="w-4 h-4 text-[#1BE1D3]" />
                            </span>
                            <span className="min-w-0">
                              <span className="block text-white/40 text-[10px] font-semibold uppercase tracking-[0.22em]" style={poppins}>
                                Pick a date
                              </span>
                              <span className="block text-white text-[14px] sm:text-[15px] font-semibold truncate" style={poppins}>
                                {viewDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                              </span>
                            </span>
                          </span>
                          <span className="flex items-center gap-1 text-[#1BE1D3] text-[12px] font-semibold flex-shrink-0" style={poppins}>
                            {calendarOpen ? 'Close' : 'Change date'}
                            <ChevronRight className={`w-4 h-4 transition-transform duration-200 ${calendarOpen ? 'rotate-90' : ''}`} />
                          </span>
                        </button>

                        {calendarOpen && (
                          <div
                            role="dialog"
                            aria-label="Choose a date"
                            className="mt-2 w-full rounded-2xl border border-[#1BE1D3]/20 bg-[#04110f] p-4 xs:p-5"
                          >
                            {/* Month navigation */}
                            <div className="flex items-center justify-between mb-4">
                              <button
                                type="button"
                                onClick={() => setCalendarMonth(m => new Date(m.getFullYear(), m.getMonth() - 1, 1))}
                                disabled={calendarMonth.getFullYear() === today.getFullYear() && calendarMonth.getMonth() === today.getMonth()}
                                aria-label="Previous month"
                                className="w-10 h-10 rounded-full border border-white/10 bg-white/[0.03] flex items-center justify-center text-white/60 hover:text-[#1BE1D3] hover:border-[#1BE1D3]/40 disabled:opacity-25 disabled:cursor-not-allowed transition-all duration-200"
                              >
                                <ChevronLeft className="w-4 h-4" />
                              </button>
                              <span className="text-[#1BE1D3] font-semibold text-[13px] sm:text-[14px] tracking-[0.25em] uppercase" style={poppins}>
                                {calendarMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                              </span>
                              <button
                                type="button"
                                onClick={() => setCalendarMonth(m => new Date(m.getFullYear(), m.getMonth() + 1, 1))}
                                aria-label="Next month"
                                className="w-10 h-10 rounded-full border border-white/10 bg-white/[0.03] flex items-center justify-center text-white/60 hover:text-[#1BE1D3] hover:border-[#1BE1D3]/40 transition-all duration-200"
                              >
                                <ChevronRight className="w-4 h-4" />
                              </button>
                            </div>

                            {/* Weekday labels */}
                            <div className="grid grid-cols-7 gap-1.5 sm:gap-2 mb-2">
                              {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(w => (
                                <span key={w} className="text-center text-white/35 text-[11px] font-semibold uppercase tracking-[0.08em] py-1" style={poppins}>
                                  {w}
                                </span>
                              ))}
                            </div>

                            {/* Month grid */}
                            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                              {monthGrid(calendarMonth).map((d, i) => {
                                if (!d) return <span key={`empty-${i}`} />;
                                // Previous dates are never shown — only today and upcoming days appear.
                                if (d.getTime() < today.getTime()) return <span key={`past-${dateKey(d)}`} aria-hidden="true" />;
                                const dateLabel = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
                                const isBooked = closedDays.includes(dateKey(d));
                                // Today whose slots have all passed also reads as full.
                                const isDayOver = availableSlotsOn(d, now).length === 0;
                                const isFull = isBooked || isDayOver;
                                const isSelected = viewDate.toDateString() === d.toDateString();
                                const isToday = d.toDateString() === today.toDateString();
                                return (
                                  <button
                                    key={dateKey(d)}
                                    type="button"
                                    disabled={isFull}
                                    aria-pressed={isSelected}
                                    aria-label={isFull
                                      ? `${dateLabel} — ${isBooked ? 'fully booked' : 'no slots left today'}`
                                      : dateLabel}
                                    title={isFull ? (isBooked ? 'Fully booked' : 'No slots left today') : undefined}
                                    onClick={() => {
                                      // Browsing to another day releases the day held by an unpicked slot.
                                      setViewDate(d);
                                      setPickedDays(prev => prev.filter(k => k !== heldKey));
                                      setSelectedTime('');
                                      setCalendarOpen(false);
                                    }}
                                    className={`relative flex flex-col items-center justify-center gap-0.5 h-11 sm:h-12 rounded-xl border text-[14px] transition-all duration-150
                                      ${isFull
                                        ? 'border-white/[0.04] bg-white/[0.01] text-white/20 cursor-not-allowed'
                                        : isSelected
                                          ? 'bg-[#1BE1D3] border-[#1BE1D3] text-black font-semibold shadow-[0_6px_18px_rgba(27,225,211,0.3)]'
                                          : 'border-white/[0.06] bg-white/[0.02] text-white/80 hover:border-[#1BE1D3]/40 hover:text-[#1BE1D3] hover:bg-[#1BE1D3]/[0.06]'}`}
                                    style={poppins}
                                  >
                                    <span className="leading-none">{d.getDate()}</span>
                                    {isFull ? (
                                      <span className={`text-[8px] font-semibold uppercase tracking-[0.06em] leading-none ${isSelected ? 'text-black/60' : 'text-[#1BE1D3]/50'}`}>
                                        Full
                                      </span>
                                    ) : isToday && !isSelected ? (
                                      <span className="w-1 h-1 rounded-full bg-[#1BE1D3] leading-none" />
                                    ) : null}
                                  </button>
                                );
                              })}
                            </div>

                           
                          </div>
                        )}
                      </div>

                      {/* Time field — opens the time picker inline */}
                      <div ref={timeRef} className="relative mb-8">
                        <button
                          type="button"
                          onClick={() => {
                            setTimeOpen(o => !o);
                            setCalendarOpen(false);
                          }}
                          aria-haspopup="true"
                          aria-expanded={timeOpen}
                          aria-label="Choose a time"
                          className="w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-4 rounded-2xl border border-white/10 bg-white/[0.02] hover:border-[#1BE1D3]/40 hover:bg-[#1BE1D3]/[0.04] transition-all duration-200 text-left"
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            <span className="w-10 h-10 rounded-xl bg-[#1BE1D3]/10 border border-[#1BE1D3]/25 flex items-center justify-center flex-shrink-0">
                              <Clock className="w-4 h-4 text-[#1BE1D3]" />
                            </span>
                            <span className="min-w-0">
                              <span className="block text-white/40 text-[10px] font-semibold uppercase tracking-[0.22em]" style={poppins}>
                                Pick a time
                              </span>
                              <span className={`block text-[14px] sm:text-[15px] font-semibold truncate ${shownTime ? 'text-white' : 'text-white/45'}`} style={poppins}>
                                {shownTime ? `${shownTime} IST` : 'Choose a time slot'}
                              </span>
                            </span>
                          </span>
                          <span className="flex items-center gap-1 text-[#1BE1D3] text-[12px] font-semibold flex-shrink-0" style={poppins}>
                            {timeOpen ? 'Close' : 'Change time'}
                            <ChevronRight className={`w-4 h-4 transition-transform duration-200 ${timeOpen ? 'rotate-90' : ''}`} />
                          </span>
                        </button>

                        {timeOpen && (
                          <div className="mt-2 rounded-2xl border border-[#1BE1D3]/20 bg-[#04110f] p-3 xs:p-4">
                            {morningLeft.length === 0 && eveningLeft.length === 0 ? (
                              <p className="text-white/60 text-[12.5px] leading-relaxed py-1.5" style={poppins}>
                                No slots are left for this day. Please pick another date.
                              </p>
                            ) : (
                              <>
                                {/* Morning slots */}
                                {morningLeft.length > 0 && (
                                  <>
                                    <div className="flex items-center justify-between mb-3">
                                      <span className="text-[#1BE1D3] font-semibold text-[11px] tracking-[0.25em] uppercase" style={poppins}>
                                        Morning slots
                                      </span>
                                      <span className="flex items-center gap-1.5 text-white/40 text-[11px]" style={poppins}>
                                        <Clock className="w-3.5 h-3.5 text-[#1BE1D3]/60" /> IST (GMT+5:30)
                                      </span>
                                    </div>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5 mb-5">
                                      {morningLeft.map(t => {
                                        const isSelected = shownTime === t;
                                        return (
                                          <button
                                            key={t}
                                            type="button"
                                            aria-pressed={isSelected}
                                            onClick={() => pickSlot(t)}
                                            className={`flex items-center justify-center gap-1.5 py-3 rounded-xl text-[13px] transition-all duration-200 ${isSelected
                                              ? 'bg-[#1BE1D3] text-black font-semibold shadow-[0_6px_22px_rgba(27,225,211,0.3)]'
                                              : 'border border-white/10 bg-white/[0.02] text-white/60 hover:border-[#1BE1D3]/40 hover:text-[#1BE1D3] hover:bg-[#1BE1D3]/[0.05]'}`}
                                            style={poppins}
                                          >
                                            {isSelected && <Check className="w-3.5 h-3.5" />}
                                            {t}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </>
                                )}

                                {/* Evening slots */}
                                {eveningLeft.length > 0 && (
                                  <>
                                    <div className="flex items-center justify-between mb-3">
                                      <span className="text-[#1BE1D3] font-semibold text-[11px] tracking-[0.25em] uppercase" style={poppins}>
                                        Evening slots
                                      </span>
                                    </div>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
                                      {eveningLeft.map(t => {
                                        const isSelected = shownTime === t;
                                        return (
                                          <button
                                            key={t}
                                            type="button"
                                            aria-pressed={isSelected}
                                            onClick={() => pickSlot(t)}
                                            className={`flex items-center justify-center gap-1.5 py-3 rounded-xl text-[13px] transition-all duration-200 ${isSelected
                                              ? 'bg-[#1BE1D3] text-black font-semibold shadow-[0_6px_22px_rgba(27,225,211,0.3)]'
                                              : 'border border-white/10 bg-white/[0.02] text-white/60 hover:border-[#1BE1D3]/40 hover:text-[#1BE1D3] hover:bg-[#1BE1D3]/[0.05]'}`}
                                            style={poppins}
                                          >
                                            {isSelected && <Check className="w-3.5 h-3.5" />}
                                            {t}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </>
                                )}
                              </>
                            )}

                            <p className="mt-3 text-white/35 text-[10.5px] leading-relaxed" style={poppins}>
                              {viewDate.toDateString() === today.toDateString()
                                ? "Today's earlier times have passed — only slots still ahead are shown."
                                : 'Picking a slot holds that whole day for you.'}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Footer summary + CTA */}
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4 border-t border-white/[0.06] pt-6">
                        <div className="flex-1 min-w-0">
                          {selectedTime ? (
                            <>
                              <p className="text-white/40 text-[10px] font-semibold uppercase tracking-[0.22em] mb-1" style={poppins}>
                                Your slot
                              </p>
                              <p className="text-white text-[14px] font-semibold truncate">
                                {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                              </p>
                              <p className="text-[12px] mt-0.5 text-[#1BE1D3]" style={poppins}>
                                {selectedTime} IST · 30 mins · Google Meet
                              </p>
                              <button
                                type="button"
                                onClick={changeSlot}
                                className="mt-1.5 text-white/45 text-[12px] underline underline-offset-4 hover:text-[#1BE1D3] transition-colors duration-200"
                                style={poppins}
                              >
                                Change slot
                              </button>
                            </>
                          ) : (
                            <>
                              <p className="text-white text-[14px] font-semibold truncate">
                                {viewDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                              </p>
                              <p className="text-[12px] mt-0.5 text-white/40" style={poppins}>
                                Pick a time slot to hold this day
                              </p>
                            </>
                          )}
                        </div>
                        <button
                          onClick={() => goTo(2)}
                          disabled={!selectedTime}
                          className={`${primaryBtn} w-full sm:w-auto sm:min-w-[180px] flex-shrink-0`}
                          style={primaryStyle}
                        >
                          Continue <ArrowRight className="h-4 w-4 flex-shrink-0" />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* ─── STEP 2 · Details ─── */}
                  {!booked && step === 2 && (
                    <motion.div key="s2"
                      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <form className="space-y-8" onSubmit={(e) => { e.preventDefault(); if (detailsValid) goTo(3); }}>
                        {/* Contact */}
                        <div>
                          <h3 className="text-white text-[15px] font-semibold mb-4 flex items-center gap-2.5">
                            <User className="w-4 h-4 text-[#1BE1D3]" /> Contact Information
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className={labelCls} style={poppins}>Full Name <span className="text-[#1BE1D3]">*</span></label>
                              <input className={inputCls} style={poppins} value={formData.firstName} onChange={e => setFormData(p => ({ ...p, firstName: e.target.value }))} placeholder="John Doe" required />
                            </div>
                            <div>
                              <label className={labelCls} style={poppins}>Phone <span className="text-[#1BE1D3]">*</span></label>
                              <input className={inputCls} style={poppins} value={formData.phone} onChange={e => setFormData(p => ({ ...p, phone: e.target.value }))} placeholder="+91 98765 43210" required />
                            </div>
                            <div>
                              <label className={labelCls} style={poppins}>Email <span className="text-[#1BE1D3]">*</span></label>
                              <input type="email" className={inputCls} style={poppins} value={formData.email} onChange={e => setFormData(p => ({ ...p, email: e.target.value }))} placeholder="john@company.com" required />
                            </div>
                            <div>
                              <label className={labelCls} style={poppins}>Company</label>
                              <input className={inputCls} style={poppins} value={formData.companyName} onChange={e => setFormData(p => ({ ...p, companyName: e.target.value }))} placeholder="Your company name" />
                            </div>
                            <div className="sm:col-span-2">
                              <label className={labelCls} style={poppins}>Website</label>
                              <input className={inputCls} style={poppins} value={formData.website} onChange={e => setFormData(p => ({ ...p, website: e.target.value }))} placeholder="https://yourcompany.com" />
                            </div>
                          </div>
                        </div>

                        {/* Business */}
                        <div>
                          <h3 className="text-white text-[15px] font-semibold mb-4 flex items-center gap-2.5">
                            <Building className="w-4 h-4 text-[#1BE1D3]" /> Business Details
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className={labelCls} style={poppins}>Industry</label>
                              <select value={formData.industry} onChange={e => setFormData(p => ({ ...p, industry: e.target.value }))} className={inputCls} style={poppins}>
                                <option value="" className="bg-[#0a1414]">Select industry</option>
                                {industries.map(i => <option key={i} value={i} className="bg-[#0a1414]">{i}</option>)}
                              </select>
                            </div>
                            <div>
                              <label className={labelCls} style={poppins}>Business Size</label>
                              <select value={formData.businessSize} onChange={e => setFormData(p => ({ ...p, businessSize: e.target.value }))} className={inputCls} style={poppins}>
                                <option value="" className="bg-[#0a1414]">Select size</option>
                                {businessSizes.map(s => <option key={s} value={s} className="bg-[#0a1414]">{s}</option>)}
                              </select>
                            </div>
                          </div>
                        </div>

                        {/* Goals */}
                        <div>
                          <h3 className="text-white text-[15px] font-semibold mb-4 flex items-center gap-2.5">
                            <Target className="w-4 h-4 text-[#1BE1D3]" /> What would you like to achieve?
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {goalOptions.map((goal, i) => {
                              const checked = formData.goals.includes(goal);
                              const isOther = goal === 'Other';
                              return (
                                <div key={i} className={isOther ? 'sm:col-span-2' : ''}>
                                  <label className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all duration-200 ${checked ? 'border-[#1BE1D3]/40 bg-[#1BE1D3]/[0.06]' : 'border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]'}`}>
                                    <span className={`w-4 h-4 mt-0.5 rounded-[5px] border flex-shrink-0 flex items-center justify-center transition-all duration-200 ${checked ? 'bg-[#1BE1D3] border-[#1BE1D3]' : 'border-white/25'}`}>
                                      {checked && <Check className="w-3 h-3 text-black" />}
                                    </span>
                                    <input type="checkbox" checked={checked} onChange={e => handleGoalChange(goal, e.target.checked)} className="sr-only" />
                                    <span className="text-white/70 text-[13px] leading-[1.7]" style={poppins}>{goal}</span>
                                  </label>
                                  {isOther && checked && (
                                    <input
                                      className={`${inputCls} mt-3`}
                                      style={poppins}
                                      value={formData.otherGoal}
                                      onChange={e => setFormData(p => ({ ...p, otherGoal: e.target.value }))}
                                      placeholder="Describe your goal..."
                                    />
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Context */}
                        <div>
                          <h3 className="text-white text-[15px] font-semibold mb-4 flex items-center gap-2.5">
                            <MessageSquare className="w-4 h-4 text-[#1BE1D3]" /> Additional Context <span className="text-white/40 text-[12px] font-normal" style={poppins}>(optional)</span>
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className={labelCls} style={poppins}>Current process for appointments & reviews</label>
                              <textarea className={`${inputCls} resize-none`} style={poppins} rows={3} value={formData.currentProcess} onChange={e => setFormData(p => ({ ...p, currentProcess: e.target.value }))} placeholder="How do you currently manage this?" />
                            </div>
                            <div>
                              <label className={labelCls} style={poppins}>Pain points to focus on</label>
                              <textarea className={`${inputCls} resize-none`} style={poppins} rows={3} value={formData.painPoints} onChange={e => setFormData(p => ({ ...p, painPoints: e.target.value }))} placeholder="What challenges should we address?" />
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center border-t border-white/[0.06] pt-6">
                          <button type="button" onClick={() => goTo(1)} className={`${ghostBtn} w-full sm:w-auto sm:min-w-[140px]`} style={ghostStyle}>
                            <ArrowLeft className="h-4 w-4 flex-shrink-0" /> Back
                          </button>
                          <button type="submit" disabled={!detailsValid} className={`${primaryBtn} w-full sm:flex-1 sm:max-w-[320px]`} style={primaryStyle}>
                            Review Booking <ArrowRight className="h-4 w-4 flex-shrink-0" />
                          </button>
                        </div>
                      </form>
                    </motion.div>
                  )}

                  {/* ─── STEP 3 · Confirm ─── */}
                  {!booked && step === 3 && (
                    <motion.div key="s3"
                      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="space-y-4 mb-8">
                        {/* Meeting recap */}
                        <div className="rounded-2xl border border-[#1BE1D3]/25 bg-[#1BE1D3]/[0.05] p-5">
                          <div className="flex items-center justify-between gap-3 mb-3">
                            <span className="text-[#1BE1D3] font-semibold text-[11px] tracking-[0.3em] uppercase">YOUR SESSION</span>
                            <button onClick={() => goTo(1)} className="flex items-center gap-1.5 text-[#1BE1D3] text-[12px] font-semibold hover:underline" style={poppins}>
                              <Pencil className="w-3 h-3" /> Edit
                            </button>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
                            <span className="flex items-center gap-2 text-white text-[14px] font-semibold">
                              <Calendar className="w-4 h-4 text-[#1BE1D3]" />
                              {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                            </span>
                            <span className="flex items-center gap-2 text-white text-[14px] font-semibold">
                              <Clock className="w-4 h-4 text-[#1BE1D3]" /> {selectedTime} IST
                            </span>
                            <span className="flex items-center gap-2 text-white/60 text-[13px]" style={poppins}>
                              <Video className="w-4 h-4 text-[#1BE1D3]" /> Google Meet · 30 mins
                            </span>
                          </div>
                        </div>

                        {/* Contact recap */}
                        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
                          <div className="flex items-center justify-between gap-3 mb-4">
                            <span className="text-[#1BE1D3] font-semibold text-[11px] tracking-[0.3em] uppercase">YOUR DETAILS</span>
                            <button onClick={() => goTo(2)} className="flex items-center gap-1.5 text-[#1BE1D3] text-[12px] font-semibold hover:underline" style={poppins}>
                              <Pencil className="w-3 h-3" /> Edit
                            </button>
                          </div>
                          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-[13px]" style={poppins}>
                            <div className="flex gap-2"><dt className="text-white/40 min-w-[72px]">Name</dt><dd className="text-white/80 break-all">{formData.firstName}</dd></div>
                            <div className="flex gap-2"><dt className="text-white/40 min-w-[72px]">Phone</dt><dd className="text-white/80 break-all">{formData.phone}</dd></div>
                            <div className="flex gap-2"><dt className="text-white/40 min-w-[72px]">Email</dt><dd className="text-white/80 break-all">{formData.email}</dd></div>
                            <div className="flex gap-2"><dt className="text-white/40 min-w-[72px]">Company</dt><dd className="text-white/80 break-all">{formData.companyName || '—'}</dd></div>
                            <div className="flex gap-2"><dt className="text-white/40 min-w-[72px]">Industry</dt><dd className="text-white/80">{formData.industry || '—'}</dd></div>
                            <div className="flex gap-2"><dt className="text-white/40 min-w-[72px]">Size</dt><dd className="text-white/80">{formData.businessSize || '—'}</dd></div>
                          </dl>
                          {formData.goals.length > 0 && (
                            <div className="mt-4 pt-4 border-t border-white/[0.06] space-y-2">
                              {formData.goals.map((g, i) => (
                                <div key={i} className="flex items-start gap-2.5">
                                  <CheckCircle className="w-3.5 h-3.5 text-[#1BE1D3] flex-shrink-0 mt-0.5" />
                                  <span className="text-white/70 text-[13px] leading-[1.7]" style={poppins}>{g}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Agreement */}
                      <label className="flex items-start gap-3 cursor-pointer mb-6">
                        <span className={`w-4 h-4 mt-0.5 rounded-[5px] border flex-shrink-0 flex items-center justify-center transition-all duration-200 ${formData.agreement ? 'bg-[#1BE1D3] border-[#1BE1D3]' : 'border-white/25'}`}>
                          {formData.agreement && <Check className="w-3 h-3 text-black" />}
                        </span>
                        <input type="checkbox" checked={formData.agreement} onChange={e => setFormData(p => ({ ...p, agreement: e.target.checked }))} className="sr-only" />
                        <span className="text-white/60 text-[13px] leading-[1.7]" style={poppins}>
                          I consent to being contacted by Yurekh Solutions for this consultation and related communication. Your information is handled in accordance with our{' '}
                          <Link to="/privacy" className="text-[#1BE1D3] underline underline-offset-2 hover:text-[#1BE1D3]/80 transition-colors" target="_blank" rel="noopener noreferrer">Privacy Policy</Link>
                          {' '}and{' '}
                          <Link to="/terms" className="text-[#1BE1D3] underline underline-offset-2 hover:text-[#1BE1D3]/80 transition-colors" target="_blank" rel="noopener noreferrer">Terms & Conditions</Link>.
                        </span>
                      </label>

                      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center border-t border-white/[0.06] pt-6">
                        <button onClick={() => goTo(2)} className={`${ghostBtn} w-full sm:w-auto sm:min-w-[140px]`} style={ghostStyle}>
                          <ArrowLeft className="h-4 w-4 flex-shrink-0" /> Back
                        </button>
                        <button onClick={handleSubmit} disabled={!formData.agreement || submitting} className={`${primaryBtn} w-full sm:flex-1 sm:max-w-[360px]`} style={primaryStyle}>
                          <Calendar className="h-4 w-4 flex-shrink-0" /> {submitting ? 'Sending…' : 'Request Consultation'}
                        </button>
                      </div>
                      {submitError && (
                        <div className="mt-4 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3">
                          <p className="text-red-300 text-[13px] leading-[1.6]" style={poppins}>
                            We couldn't send your request automatically ({submitError}). Your details are saved — please press "Request Consultation" again.
                          </p>
                        </div>
                      )}
                      <p className="text-white/40 text-[12px] mt-4" style={poppins}>
                        Complimentary consultation · Team confirms within 24 hours · Calendar reminder available
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>

        {/* ═══════════ Mobile benefits (below card) ═══════════ */}
        <div className="lg:hidden mt-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {benefits.map((b, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-5"
              >
                {b.icon && (
                  <div className="w-10 h-10 rounded-xl bg-[#1BE1D3]/10 border border-[#1BE1D3]/25 flex items-center justify-center flex-shrink-0">
                    <b.icon className="w-[18px] h-[18px] text-[#1BE1D3]" />
                  </div>
                )}
                <div>
                  <p className="text-white text-[14px] font-semibold">{b.title}</p>
                  <p className="text-white/55 text-[13px] leading-[1.6] mt-0.5" style={poppins}>{b.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="flex items-center justify-center gap-10 border-t border-white/10 mt-8 pt-7">
            {stats.map((s, i) => (
              <div key={i} className="text-center">
                <p className="text-[#1BE1D3] text-[22px] font-semibold leading-none">{s.value}</p>
                <p className="text-white/45 text-[12px] mt-1.5" style={poppins}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Guarantee strip */}
        <motion.div
          initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.8 }}
          className="mt-10 sm:mt-14 max-w-2xl mx-auto rounded-3xl border border-[#1BE1D3]/25 bg-[#1BE1D3]/[0.05] p-5 flex items-center justify-center gap-4"
        >
          <div className="w-11 h-11 rounded-2xl bg-[#1BE1D3]/10 border border-[#1BE1D3]/25 flex items-center justify-center flex-shrink-0">
            <Shield className="w-5 h-5 text-[#1BE1D3]" />
          </div>
          <div>
            <p className="text-[#1BE1D3] text-[13px] font-semibold">One-on-One Strategy Session</p>
            <p className="text-white/55 text-[12px] mt-0.5 leading-[1.6]" style={poppins}>A focused 30-minute consultation with actionable insights — no obligation, no follow-up pressure.</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default BookingForm;
