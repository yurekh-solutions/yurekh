import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ArrowUpRight, Check, CheckCircle, MessageCircle } from "lucide-react";
import studioVisual from "@/assets/hero-bg.jpg";
import logo from "@/assets/loo.webp";
import { captureLead } from "@/lib/leadCapture";
import { getWhatsAppLink, trackLead } from "@/lib/analytics";

const Contact = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    category: "",
    message: "",
  });
  // Inquiry is withheld until the visitor ticks the consent box.
  const [agreed, setAgreed] = useState(false);
  const [consentError, setConsentError] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) {
      setConsentError(true);
      document.getElementById("privacy-consent")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    // Silent backup — the inquiry reaches our inbox even if WhatsApp is never sent
    captureLead('New inquiry — yurekh.com contact form', {
      Name: `${formData.firstName} ${formData.lastName}`.trim(),
      Email: formData.email,
      Phone: formData.phone,
      Category: formData.category || '—',
      Message: formData.message || '—',
    });
    const message = encodeURIComponent(
      `NEW INQUIRY — Yurekh Solutions\n\nName: ${formData.firstName} ${formData.lastName}\nEmail: ${formData.email}\nPhone: ${formData.phone}\nCategory: ${formData.category || '—'}\n\nProject Needs:\n${formData.message || '—'}`
    );
    window.open(`https://wa.me/919136242706?text=${message}`, "_blank");
  };

  const categories = [
    "Development Services",
    "Premium Digital Branding",
    "Product Launch & Development Services",
    "Social Media Marketing",
    "Elevated Branding Services",
    "Print Media & Advertising",
    "Tailored Digital Work",
    "Public Relations (PR)",
    "Business Consulting",
    "AI & Machine Learning",
  ];

  const montserrat = { fontFamily: "Montserrat, sans-serif" };
  const poppins = { fontFamily: "Poppins, sans-serif", fontWeight: 400 };
  const labelCls =
    "block text-white/50 text-[10px] xs:text-[11px] font-semibold uppercase tracking-[0.16em] mb-1.5";
  const lineCls =
    "w-full bg-transparent border-0 border-b border-white/15 rounded-none px-0 py-2.5 sm:py-3 text-[14px] sm:text-[15px] text-white placeholder:text-white/25 focus-visible:ring-0 focus-visible:border-[#1BE1D3]/60 focus-visible:ring-offset-0 transition-colors duration-300";

  const assurances = [
    "We respond to you within 12 hours",
    "We'll sign an NDA if requested",
    "Access to dedicated consultant specialists",
  ];

  const deskRows = [
    {
      key: "A",
      label: "A",
      value:
        "01 Ram Raj Building, Vakola Bridge, Datta Mandir Road, Santacruz East, Mumbai – 400055, Maharashtra, India",
    },
    { key: "E", label: "E", value: "connect@yurekh.com", href: "mailto:connect@yurekh.com" },
    { key: "P", label: "P", value: "+91 91362 42706", href: "tel:+919136242706" },
    { key: "H", label: "H", value: "Monday – Friday, 9:00 AM – 7:00 PM IST  ·  Saturday, 10:00 AM – 5:00 PM IST" },
  ];

  return (
    <section
      id="contact"
      className="relative py-12 xs:py-16 sm:py-20 md:py-24 lg:py-28 overflow-hidden"
      style={{ background: "linear-gradient(135deg, #000000 0%, #0a1a1a 40%, #0b1f1f 70%, #000000 100%)" }}
    >
      {/* Teal gradient glows */}
      <div className="absolute top-1/4 left-0 w-[200px] xs:w-[300px] sm:w-[500px] h-[200px] xs:h-[300px] sm:h-[500px] bg-[#1BE1D3]/5 rounded-full blur-[80px] xs:blur-[100px] sm:blur-[120px]" />
      <div className="absolute bottom-0 right-0 w-[180px] xs:w-[250px] sm:w-[400px] h-[180px] xs:h-[250px] sm:h-[400px] bg-[#1BE1D3]/3 rounded-full blur-[60px] xs:blur-[80px] sm:blur-[100px]" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 xs:px-5 sm:px-6 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] gap-10 sm:gap-12 lg:gap-14 xl:gap-20 items-start">
          {/* LEFT — identity, assurance and studio details */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="order-2 lg:order-1"
          >
            {/* Eyebrow with hairline */}
            <div className="flex items-center gap-3 xs:gap-4 mb-7 xs:mb-8">
              <span
                className="text-[#1BE1D3] text-[10px] xs:text-[11px] font-semibold uppercase tracking-[0.24em] flex-shrink-0"
                style={{ ...montserrat, fontWeight: 600 }}
              >
                Get in touch
              </span>
              <span className="h-px flex-1 min-w-0" style={{ background: "linear-gradient(90deg, rgba(27,225,211,0.45), rgba(27,225,211,0))" }} />
            </div>

            {/* Round mark, overlapping the card below */}
            <div
              className="relative z-10 -mb-6 ml-1 xs:ml-2 w-16 h-16 xs:w-[74px] xs:h-[74px] rounded-full overflow-hidden border border-[#1BE1D3]/25"
              style={{ background: "linear-gradient(135deg, rgba(10,26,26,0.95) 0%, rgba(5,15,15,1) 100%)" }}
            >
              <img src={logo} alt="Yurekh Solutions" width={74} height={74} fetchPriority="high" className="w-full h-full object-contain p-2.5 xs:p-3" />
            </div>

            {/* Floating contact card */}
            <div
              className="rounded-2xl border border-[#1BE1D3]/18 p-4 xs:p-5"
              style={{
                background: "linear-gradient(135deg, rgba(10,26,26,0.85) 0%, rgba(5,15,15,0.96) 100%)",
                boxShadow: "0 18px 45px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.04)",
              }}
            >
              <div className="flex items-center gap-3 xs:gap-4">
                <div className="relative w-[84px] h-[84px] xs:w-[96px] xs:h-[96px] rounded-xl overflow-hidden border border-[#1BE1D3]/20 flex-shrink-0">
                  <img src={studioVisual} alt="Yurekh Solutions studio" width={96} height={96} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                  <span
                    className="absolute top-1 left-1 rounded bg-[#1BE1D3] px-1.5 py-0.5 text-[8px] xs:text-[9px] font-semibold uppercase tracking-[0.12em] text-black"
                    style={{ ...montserrat, fontWeight: 600 }}
                  >
                    Mumbai
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-white/45 text-[9px] xs:text-[10px] uppercase tracking-[0.2em] mb-1" style={poppins}>
                    Partner principal
                  </p>
                  <p className="text-white text-[14px] xs:text-[15px] leading-[1.35] mb-3 break-words" style={{ ...montserrat, fontWeight: 600 }}>
                    One senior lead, from first call to final handover
                  </p>
                  <a
                    href={getWhatsAppLink('Contact Card')}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackLead('Contact Card WhatsApp Click')}
                    className="inline-flex items-center gap-2.5 group"
                  >
                    <span className="w-7 h-7 xs:w-8 xs:h-8 rounded-full bg-[#1BE1D3] text-black flex items-center justify-center flex-shrink-0 group-hover:bg-white transition-colors duration-300">
                      <ArrowUpRight className="w-3.5 h-3.5 xs:w-4 xs:h-4" />
                    </span>
                    <span
                      className="text-white/80 text-[10px] xs:text-[11px] uppercase tracking-[0.18em] group-hover:text-[#1BE1D3] transition-colors duration-300"
                      style={{ ...montserrat, fontWeight: 600 }}
                    >
                      Let's talk
                    </span>
                  </a>
                </div>
              </div>
            </div>

            {/* Assurance points */}
            <ul className="mt-7 xs:mt-8 space-y-2.5 xs:space-y-3">
              {assurances.map((item) => (
                <li key={item} className="flex items-start gap-2.5 xs:gap-3">
                  <span className="flex h-5 w-5 xs:h-6 xs:w-6 items-center justify-center rounded-full bg-[#1BE1D3]/12 border border-[#1BE1D3]/22 flex-shrink-0 mt-0.5">
                    <CheckCircle className="h-2.5 w-2.5 xs:h-3 xs:w-3 text-[#1BE1D3]" strokeWidth={2.5} />
                  </span>
                  <span className="text-white/70 text-[12px] xs:text-[13px] leading-[1.55]" style={poppins}>
                    {item}
                  </span>
                </li>
              ))}
            </ul>

            {/* Studio address block */}
            <div className="mt-8 xs:mt-10">
              <h3 className="text-white text-[15px] xs:text-[16px] mb-4 xs:mb-5" style={{ ...montserrat, fontWeight: 600 }}>
                Studio Address
              </h3>
              <div className="grid grid-cols-[16px_minmax(0,1fr)] gap-x-3 gap-y-3">
                {deskRows.map((row) => (
                  <div key={row.key} className="contents">
                    <span className="text-[#1BE1D3]/70 text-[11px] xs:text-[12px] pt-0.5" style={{ ...poppins, fontWeight: 500 }}>
                      {row.label}:
                    </span>
                    {row.href ? (
                      <a
                        href={row.href}
                        onClick={() => trackLead(`Contact ${row.label} Click`)}
                        className="text-white/65 text-[12px] xs:text-[13px] leading-[1.65] break-words hover:text-[#1BE1D3] transition-colors duration-300"
                        style={poppins}
                      >
                        {row.value}
                      </a>
                    ) : (
                      <span className="text-white/65 text-[12px] xs:text-[13px] leading-[1.65] break-words" style={poppins}>
                        {row.value}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* RIGHT — statement and enquiry form */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="order-1 lg:order-2"
          >
            <h2
              className="text-white text-[24px] xs:text-[28px] sm:text-[34px] lg:text-[38px] xl:text-[42px] leading-[1.15] mb-4 xs:mb-5"
              style={{ ...montserrat, fontWeight: 600 }}
            >
              Tell us about your project —{" "}
              <span className="text-[#1BE1D3]">a partner principal reads it</span> before anyone replies.
            </h2>
            <p className="text-white/55 text-[13px] xs:text-[14px] leading-[1.7] mb-8 xs:mb-10 sm:mb-12 max-w-xl" style={poppins}>
              Six details are enough for us to tell you honestly whether Yurekh Solutions is the right team for it.
            </p>

            <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8">
              {/* Name fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-7">
                <div className="min-w-0">
                  <Label htmlFor="firstName" className={labelCls} style={{ ...montserrat, fontWeight: 600 }}>
                    Your name <span className="text-[#1BE1D3]">*</span>
                  </Label>
                  <Input
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    required
                    placeholder="First name"
                    className={lineCls}
                  />
                </div>
                <div className="min-w-0">
                  <Label htmlFor="lastName" className={labelCls} style={{ ...montserrat, fontWeight: 600 }}>
                    Last name <span className="text-[#1BE1D3]">*</span>
                  </Label>
                  <Input
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    required
                    placeholder="Last name"
                    className={lineCls}
                  />
                </div>
              </div>

              {/* Email */}
              <div className="min-w-0">
                <Label htmlFor="email" className={labelCls} style={{ ...montserrat, fontWeight: 600 }}>
                  Business email <span className="text-[#1BE1D3]">*</span>
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="you@company.com"
                  className={lineCls}
                />
              </div>

              {/* Phone */}
              <div className="min-w-0">
                <Label htmlFor="phone" className={labelCls} style={{ ...montserrat, fontWeight: 600 }}>
                  Phone <span className="text-[#1BE1D3]">*</span>
                </Label>
                <div className="flex gap-3 min-w-0">
                  <select
                    aria-label="Country code"
                    className="bg-transparent border-0 border-b border-white/15 rounded-none px-0 py-2.5 sm:py-3 text-white/70 text-[12px] xs:text-[13px] sm:text-[14px] focus:outline-none focus:border-[#1BE1D3]/60 cursor-pointer appearance-none w-[104px] xs:w-[120px] sm:w-[136px] flex-shrink-0 transition-colors duration-300"
                  >
                    <option value="+91">India (+91)</option>
                    <option value="+1">+1</option>
                    <option value="+44">+44</option>
                    <option value="+971">+971</option>
                    <option value="+61">+61</option>
                    <option value="+49">+49</option>
                  </select>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    placeholder="Enter phone number"
                    className={lineCls}
                  />
                </div>
              </div>

              {/* Category */}
              <div className="min-w-0">
                <Label htmlFor="category" className={labelCls} style={{ ...montserrat, fontWeight: 600 }}>
                  Select a category
                </Label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full bg-transparent border-0 border-b border-white/15 rounded-none px-0 py-2.5 sm:py-3 text-white/70 text-[13px] sm:text-[14px] focus:outline-none focus:border-[#1BE1D3]/60 cursor-pointer appearance-none transition-colors duration-300"
                >
                  <option value="">Choose a service...</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Message */}
              <div className="min-w-0">
                <Label htmlFor="message" className={labelCls} style={{ ...montserrat, fontWeight: 600 }}>
                  Message
                </Label>
                <Textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows={4}
                  placeholder="What are you building, and what is in the way?"
                  className={`${lineCls} resize-none`}
                />
              </div>

              {/* Consent — required before the inquiry can be sent */}
              <div id="privacy-consent">
                <label htmlFor="privacy-agree" className="flex items-start gap-3 xs:gap-3.5 cursor-pointer group">
                  <input
                    id="privacy-agree"
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => {
                      setAgreed(e.target.checked);
                      if (e.target.checked) setConsentError(false);
                    }}
                    aria-invalid={consentError && !agreed}
                    className="sr-only peer"
                  />
                  <span
                    className={`mt-0.5 w-5 h-5 xs:w-[22px] xs:h-[22px] flex-shrink-0 rounded-md border flex items-center justify-center transition-all duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-[#1BE1D3]/50 peer-focus-visible:ring-offset-0 ${
                      agreed
                        ? "bg-[#1BE1D3] border-[#1BE1D3]"
                        : consentError
                          ? "border-[#1BE1D3]/70 bg-[#1BE1D3]/5"
                          : "border-white/25 bg-transparent group-hover:border-white/50"
                    }`}
                  >
                    {agreed && <Check className="w-3.5 h-3.5 text-black" strokeWidth={3} />}
                  </span>
                  <span className="text-white/60 text-[12px] xs:text-[13px] leading-[1.6]" style={poppins}>
                    I agree to the{" "}
                    <a
                      href="/privacy"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); navigate("/privacy"); }}
                      className="text-[#1BE1D3] underline hover:no-underline"
                    >
                      Privacy Policy
                    </a>{" "}
                    and consent to Yurekh Solutions contacting me about this enquiry. <span className="text-[#1BE1D3]">*</span>
                  </span>
                </label>
                {consentError && !agreed && (
                  <p role="alert" className="mt-2.5 ml-8 xs:ml-[38px] text-[#1BE1D3] text-[11px] xs:text-[12px]" style={poppins}>
                    Please tick the box before sending your inquiry.
                  </p>
                )}
              </div>

              {/* Submit — circular mark + label, as one control */}
              <div className="pt-1 flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-8">
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center gap-3 xs:gap-4 group self-start cursor-pointer"
                >
                  <span
                    className={`w-11 h-11 xs:w-12 xs:h-12 rounded-full text-black flex items-center justify-center flex-shrink-0 transition-all duration-300 group-hover:shadow-[0_0_28px_rgba(27,225,211,0.45)] ${
                      agreed ? "bg-[#1BE1D3]" : "bg-[#1BE1D3]/40"
                    }`}
                  >
                    <ArrowUpRight className="w-5 h-5" strokeWidth={2.2} />
                  </span>
                  <span
                    className={`text-[12px] xs:text-[13px] uppercase tracking-[0.2em] ${agreed ? "text-white" : "text-white/55"}`}
                    style={{ ...montserrat, fontWeight: 600 }}
                  >
                    Send inquiry
                  </span>
                </motion.button>

                <a
                  href={getWhatsAppLink('Contact Form Below')}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackLead('Contact WhatsApp Click')}
                  className="inline-flex items-center gap-2 text-white/50 hover:text-[#1BE1D3] transition-colors duration-300"
                >
                  <MessageCircle className="w-4 h-4 flex-shrink-0" />
                  <span className="text-[12px] xs:text-[13px]" style={poppins}>
                    Rather talk it through? Message us on WhatsApp
                  </span>
                </a>
              </div>

              <style>{`
                #contact select option {
                  background: #0a1a1a;
                  color: white;
                }
              `}</style>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
