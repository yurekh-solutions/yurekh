import { useEffect } from "react";
import { motion } from "framer-motion";
import Contact from "@/components/Contact";
import SEOHead from "@/components/SEOHead";
import yurekhLogo from "../assets/yurekhlog.webp";
import { Mail, Phone, MapPin, Clock, MessageCircle, Calendar, CheckCircle, Globe, Building2, Users } from "lucide-react";
import { getWhatsAppLink, trackLead } from "@/lib/analytics";

const ContactPage = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <SEOHead
        title="Contact Yurekh Solutions | Get in Touch for Business Consulting"
        description="Contact Yurekh Solutions for business consulting, AI solutions, branding, and digital transformation. Call +91 91362 42706 or email connect@yurekh.com."
        keywords="contact yurekh, business consulting contact, AI solutions contact, branding agency contact, digital transformation contact, yurekh solutions contact"
        canonical="https://yurekh.com/contact"
        breadcrumbs={[{ name: "Contact", url: "https://yurekh.com/contact" }]}
      />

      {/* Hero Section */}
      <section
        className="relative pt-24 xs:pt-28 sm:pt-32 md:pt-36 pb-10 sm:pb-16 md:pb-20 overflow-hidden"
        style={{ background: "linear-gradient(135deg, #000000 0%, #0a1a1a 40%, #0b1f1f 70%, #000000 100%)" }}
      >
        {/* Grid Pattern Overlay */}
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)`,
            backgroundSize: "40px 40px",
          }}
        />
        {/* Teal Radial Gradient Glows */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute top-1/3 left-1/4 w-[300px] h-[300px] sm:w-[500px] sm:h-[500px] rounded-full blur-3xl opacity-20"
            style={{ background: "radial-gradient(circle, rgba(27,225,211,0.5), transparent 70%)" }}
          />
          <div
            className="absolute bottom-1/4 right-1/4 w-[200px] h-[200px] sm:w-[350px] sm:h-[350px] rounded-full blur-3xl opacity-15"
            style={{ background: "radial-gradient(circle, rgba(27,225,211,0.4), transparent 70%)" }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 md:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-3 xs:px-4 py-1.5 xs:py-2 rounded-full border border-[#1BE1D3]/30 bg-[#1BE1D3]/5 mt-5 xs:mt-6 mb-4 xs:mb-6">
              <img src={yurekhLogo} alt="" width={16} height={16} className="w-3.5 h-3.5 xs:w-4 xs:h-4 flex-shrink-0 object-contain" />
              <span className="text-[#1BE1D3] text-[12px] xs:text-sm font-medium">Contact Us</span>
            </div>
            <h1
              className="text-[26px] xs:text-[30px] sm:text-[36px] lg:text-[44px] font-semibold text-white leading-[1.2] mb-3 xs:mb-4 sm:mb-6"
            >
              Get in Touch
            </h1>
            <p
              className="text-white/70 text-[13px] xs:text-[14px] sm:text-[15px] max-w-2xl mx-auto leading-[1.7] px-2"
              style={{ fontFamily: "Poppins, sans-serif", fontWeight: 400 }}
            >
              Ready to transform your business? Let's discuss how we can help you achieve your goals.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Contact Form Section */}
      <Contact />

      {/* Multiple Contact Methods */}
      <section
        className="relative py-10 xs:py-12 sm:py-16 md:py-20 overflow-hidden"
        style={{ background: "linear-gradient(135deg, #000000 0%, #0a1a1a 40%, #0b1f1f 70%, #000000 100%)" }}
      >
        <div className="relative z-10 max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 md:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-8 xs:mb-10 sm:mb-12"
          >
            <h2
              className="text-[24px] xs:text-[28px] sm:text-[30px] font-semibold text-white leading-[1.2] mb-3 xs:mb-4"
            >
              Multiple Ways to Reach Us
            </h2>
            <p
              className="text-white/70 text-[13px] xs:text-[14px] sm:text-[15px] leading-[1.7] max-w-2xl mx-auto px-2"
              style={{ fontFamily: "Poppins, sans-serif", fontWeight: 400 }}
            >
              Choose the contact method that works best for you
            </p>
          </motion.div>

          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4 xs:gap-6 sm:gap-8">
            {/* Phone */}
            <motion.a
              href="tel:+919136242706"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="group relative p-4 xs:p-6 sm:p-8 rounded-2xl border border-[#1BE1D3]/20 hover:border-[#1BE1D3]/40 transition-all duration-300"
              style={{ background: "linear-gradient(135deg, rgba(10,26,26,0.8) 0%, rgba(5,15,15,0.95) 100%)" }}
            >
              <div className="w-12 h-12 xs:w-14 xs:h-14 rounded-xl bg-[#1BE1D3]/10 border border-[#1BE1D3]/20 flex items-center justify-center mb-3 xs:mb-4 group-hover:scale-110 transition-transform">
                <Phone className="w-6 h-6 xs:w-7 xs:h-7 text-[#1BE1D3]" />
              </div>
              <h3 className="text-white text-[15px] xs:text-[16px] font-semibold mb-1.5 xs:mb-2">
                Call Us
              </h3>
              <p className="text-white/60 text-[12px] xs:text-[13px] mb-2 xs:mb-3" style={{ fontFamily: "Poppins, sans-serif" }}>
                Direct line to our team
              </p>
              <p className="text-[#1BE1D3] font-semibold text-[12px] xs:text-[13px]" style={{ fontFamily: "Poppins, sans-serif" }}>
                +91 91362 42706
              </p>
            </motion.a>

            {/* WhatsApp */}
            <motion.a
              href={getWhatsAppLink('Contact Page')}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackLead('Contact WhatsApp Click')}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="group relative p-4 xs:p-6 sm:p-8 rounded-2xl border border-[#1BE1D3]/20 hover:border-[#1BE1D3]/40 transition-all duration-300"
              style={{ background: "linear-gradient(135deg, rgba(10,26,26,0.8) 0%, rgba(5,15,15,0.95) 100%)" }}
            >
              <div className="w-12 h-12 xs:w-14 xs:h-14 rounded-xl bg-[#1BE1D3]/10 border border-[#1BE1D3]/20 flex items-center justify-center mb-3 xs:mb-4 group-hover:scale-110 transition-transform">
                <MessageCircle className="w-6 h-6 xs:w-7 xs:h-7 text-[#1BE1D3]" />
              </div>
              <h3 className="text-white text-[15px] xs:text-[16px] font-semibold mb-1.5 xs:mb-2">
                WhatsApp
              </h3>
              <p className="text-white/60 text-[12px] xs:text-[13px] mb-2 xs:mb-3" style={{ fontFamily: "Poppins, sans-serif" }}>
                Quick chat with us
              </p>
              <p className="text-[#1BE1D3] font-semibold text-[12px] xs:text-[13px]" style={{ fontFamily: "Poppins, sans-serif" }}>
                Message Now
              </p>
            </motion.a>

            {/* Email */}
            <motion.a
              href="mailto:connect@yurekh.com"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="group relative p-4 xs:p-6 sm:p-8 rounded-2xl border border-[#1BE1D3]/20 hover:border-[#1BE1D3]/40 transition-all duration-300"
              style={{ background: "linear-gradient(135deg, rgba(10,26,26,0.8) 0%, rgba(5,15,15,0.95) 100%)" }}
            >
              <div className="w-12 h-12 xs:w-14 xs:h-14 rounded-xl bg-[#1BE1D3]/10 border border-[#1BE1D3]/20 flex items-center justify-center mb-3 xs:mb-4 group-hover:scale-110 transition-transform">
                <Mail className="w-6 h-6 xs:w-7 xs:h-7 text-[#1BE1D3]" />
              </div>
              <h3 className="text-white text-[15px] xs:text-[16px] font-semibold mb-1.5 xs:mb-2">
                Email Us
              </h3>
              <p className="text-white/60 text-[12px] xs:text-[13px] mb-2 xs:mb-3" style={{ fontFamily: "Poppins, sans-serif" }}>
                We respond within 12 hours
              </p>
              <p className="text-[#1BE1D3] font-semibold text-[12px] xs:text-[13px] break-all" style={{ fontFamily: "Poppins, sans-serif" }}>
                connect@yurekh.com
              </p>
            </motion.a>

            {/* Book a Call */}
            <motion.a
              href="/bookingform"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="group relative p-4 xs:p-6 sm:p-8 rounded-2xl border border-[#1BE1D3]/20 hover:border-[#1BE1D3]/40 transition-all duration-300"
              style={{ background: "linear-gradient(135deg, rgba(10,26,26,0.8) 0%, rgba(5,15,15,0.95) 100%)" }}
            >
              <div className="w-12 h-12 xs:w-14 xs:h-14 rounded-xl bg-[#1BE1D3]/10 border border-[#1BE1D3]/20 flex items-center justify-center mb-3 xs:mb-4 group-hover:scale-110 transition-transform">
                <Calendar className="w-6 h-6 xs:w-7 xs:h-7 text-[#1BE1D3]" />
              </div>
              <h3 className="text-white text-[15px] xs:text-[16px] font-semibold mb-1.5 xs:mb-2">
                Book a Call
              </h3>
              <p className="text-white/60 text-[12px] xs:text-[13px] mb-2 xs:mb-3" style={{ fontFamily: "Poppins, sans-serif" }}>
                30-minute strategy session
              </p>
              <p className="text-[#1BE1D3] font-semibold text-[12px] xs:text-[13px]" style={{ fontFamily: "Poppins, sans-serif" }}>
                Schedule Now
              </p>
            </motion.a>
          </div>
        </div>
      </section>

      {/* Direct Mailboxes by Need */}
      <section
        className="relative py-10 xs:py-12 sm:py-16 overflow-hidden"
        style={{ background: "linear-gradient(135deg, #000000 0%, #0a1a1a 40%, #0b1f1f 70%, #000000 100%)" }}
      >
        <div className="relative z-10 max-w-5xl mx-auto px-3 xs:px-4 sm:px-6 md:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="text-center mb-6 xs:mb-8 sm:mb-10"
          >
            <h2
              className="text-[22px] xs:text-[26px] sm:text-[28px] font-semibold text-white leading-[1.2] mb-2 xs:mb-3"
            >
              Email the Right Desk
            </h2>
            <p
              className="text-white/70 text-[13px] xs:text-[14px] sm:text-[15px] leading-[1.7] max-w-2xl mx-auto px-2"
              style={{ fontFamily: "Poppins, sans-serif", fontWeight: 400 }}
            >
              Every message reaches the team that handles it — no forwarding, no waiting
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                label: "New Projects & Partnerships",
                email: "connect@yurekh.com",
                note: "Tell us what you're building. First reply within 12 hours.",
              },
              {
                label: "Company Information",
                email: "info@yurekh.com",
                note: "Registrations, proposals, invoices, compliance and press.",
              },
              {
                label: "Existing Clients",
                email: "support@yurekh.com",
                note: "Live engagements, technical help and post-launch support.",
              },
            ].map((desk, idx) => (
              <motion.a
                key={desk.email}
                href={`mailto:${desk.email}`}
                onClick={() => trackLead(`Contact Desk Email: ${desk.label}`)}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className="group p-4 xs:p-5 rounded-2xl border border-[#1BE1D3]/20 hover:border-[#1BE1D3]/40 transition-all duration-300"
                style={{ background: "linear-gradient(135deg, rgba(10,26,26,0.8) 0%, rgba(5,15,15,0.95) 100%)" }}
              >
                <div className="w-10 h-10 rounded-xl bg-[#1BE1D3]/10 border border-[#1BE1D3]/20 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <Mail className="w-5 h-5 text-[#1BE1D3]" />
                </div>
                <h3 className="text-white text-[14px] xs:text-[15px] font-semibold mb-1">
                  {desk.label}
                </h3>
                <p className="text-[#1BE1D3] font-semibold text-[12px] xs:text-[13px] break-all mb-1.5 group-hover:underline" style={{ fontFamily: "Poppins, sans-serif" }}>
                  {desk.email}
                </p>
                <p className="text-white/60 text-[11px] xs:text-[12px] leading-[1.6]" style={{ fontFamily: "Poppins, sans-serif" }}>
                  {desk.note}
                </p>
              </motion.a>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section
        className="relative py-10 xs:py-12 sm:py-16 md:py-20 overflow-hidden"
        style={{ background: "linear-gradient(135deg, #000000 0%, #0a1a1a 40%, #0b1f1f 70%, #000000 100%)" }}
      >
        <div className="absolute top-1/4 right-0 w-[200px] xs:w-[300px] sm:w-[500px] h-[200px] xs:h-[300px] sm:h-[500px] bg-[#1BE1D3]/5 rounded-full blur-[80px] xs:blur-[100px] sm:blur-[120px]" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 md:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-8 xs:mb-10 sm:mb-12"
          >
            <h2
              className="text-[24px] xs:text-[28px] sm:text-[30px] font-semibold text-white leading-[1.2] mb-3 xs:mb-4"
            >
              Why Work With Yurekh?
            </h2>
            <p
              className="text-white/70 text-[13px] xs:text-[14px] sm:text-[15px] leading-[1.7] max-w-2xl mx-auto px-2"
              style={{ fontFamily: "Poppins, sans-serif", fontWeight: 400 }}
            >
              We're not just consultants — we're your growth partners
            </p>
          </motion.div>

          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-4 xs:gap-6 sm:gap-8">
            {[
              {
                icon: CheckCircle,
                title: "12-Hour Response Guarantee",
                description: "We respond to every inquiry within 12 hours. No ghosting, no delays — just prompt, professional communication."
              },
              {
                icon: Users,
                title: "Dedicated Consultant",
                description: "Get a dedicated consultant who understands your business inside and out. One point of contact, complete accountability."
              },
              {
                icon: Building2,
                title: "End-to-End Execution",
                description: "From strategy to implementation, we handle everything. No need to juggle multiple vendors — we're your single partner."
              },
              {
                icon: Globe,
                title: "Global Reach, Local Expertise",
                description: "Serving clients across India, UAE, USA, UK, Singapore, and Australia with deep local market knowledge."
              },
              {
                icon: Clock,
                title: "Flexible Engagement Models",
                description: "Project-based, retainer, or hourly — choose the engagement model that fits your needs and budget."
              },
              {
                icon: CheckCircle,
                title: "NDA & Confidentiality",
                description: "Your business ideas and data are safe with us. We sign NDAs and maintain strict confidentiality protocols."
              }
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className="p-4 xs:p-6 sm:p-8 rounded-2xl border border-[#1BE1D3]/20"
                style={{ background: "linear-gradient(135deg, rgba(10,26,26,0.8) 0%, rgba(5,15,15,0.95) 100%)" }}
              >
                <div className="w-10 h-10 xs:w-12 xs:h-12 rounded-xl bg-[#1BE1D3]/10 border border-[#1BE1D3]/20 flex items-center justify-center mb-3 xs:mb-4">
                  <item.icon className="w-5 h-5 xs:w-6 xs:h-6 text-[#1BE1D3]" />
                </div>
                <h3 className="text-white text-[15px] xs:text-[16px] font-semibold mb-2 xs:mb-3">
                  {item.title}
                </h3>
                <p className="text-white/60 text-[12px] xs:text-[13px] leading-[1.7]" style={{ fontFamily: "Poppins, sans-serif" }}>
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Office Hours & Location */}
      <section
        className="relative py-10 xs:py-12 sm:py-16 md:py-20 overflow-hidden"
        style={{ background: "linear-gradient(135deg, #000000 0%, #0a1a1a 40%, #0b1f1f 70%, #000000 100%)" }}
      >
        <div className="relative z-10 max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 md:gap-12">
            {/* Office Hours */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2
                className="text-[20px] xs:text-[22px] sm:text-[24px] font-semibold text-white leading-[1.2] mb-4 xs:mb-5 sm:mb-6"
              >
                Office Hours
              </h2>
              <div className="space-y-4">
                {[
                  { day: "Monday - Friday", time: "9:00 AM - 7:00 PM IST", status: "Open" },
                  { day: "Saturday", time: "10:00 AM - 5:00 PM IST", status: "Open" },
                  { day: "Sunday", time: "Closed", status: "Closed" }
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 xs:p-4 rounded-xl border border-[#1BE1D3]/20"
                    style={{ background: "linear-gradient(135deg, rgba(10,26,26,0.6) 0%, rgba(5,15,15,0.8) 100%)" }}
                  >
                    <div>
                      <p className="text-white text-[13px] xs:text-[14px] sm:text-[15px] font-semibold mb-0.5 xs:mb-1" style={{ fontFamily: "Poppins, sans-serif" }}>
                        {item.day}
                      </p>
                      <p className="text-white/60 text-[11px] xs:text-[12px] sm:text-[13px]" style={{ fontFamily: "Poppins, sans-serif" }}>
                        {item.time}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        item.status === "Open"
                          ? "bg-[#1BE1D3]/20 text-[#1BE1D3] border border-[#1BE1D3]/30"
                          : "bg-white/10 text-white/40 border border-white/20"
                      }`}
                      style={{ fontFamily: "Poppins, sans-serif" }}
                    >
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-white/50 text-sm mt-4" style={{ fontFamily: "Poppins, sans-serif" }}>
                * Available for urgent queries outside office hours via WhatsApp
              </p>
            </motion.div>

            {/* Location */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <h2
                className="text-[20px] xs:text-[22px] sm:text-[24px] font-semibold text-white leading-[1.2] mb-4 xs:mb-5 sm:mb-6"
              >
                Our Location
              </h2>
              <div
                className="p-4 xs:p-6 rounded-2xl border border-[#1BE1D3]/20 mb-3 xs:mb-4"
                style={{ background: "linear-gradient(135deg, rgba(10,26,26,0.8) 0%, rgba(5,15,15,0.95) 100%)" }}
              >
                <div className="flex items-start gap-3 xs:gap-4 mb-3 xs:mb-4">
                  <div className="w-10 h-10 xs:w-12 xs:h-12 rounded-xl bg-[#1BE1D3]/10 border border-[#1BE1D3]/20 flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-5 h-5 xs:w-6 xs:h-6 text-[#1BE1D3]" />
                  </div>
                  <div>
                    <h3 className="text-white text-[15px] xs:text-[16px] font-semibold mb-1 xs:mb-2">
                      Mumbai, India
                    </h3>
                    <p className="text-white/60 text-[12px] xs:text-[13px] leading-[1.7]" style={{ fontFamily: "Poppins, sans-serif" }}>
                      Serving clients globally with remote and on-site consulting options available
                    </p>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <a
                  href={getWhatsAppLink('Contact Page')}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackLead('Contact WhatsApp Click')}
                  className="flex items-center gap-3 text-[#1BE1D3] hover:text-white transition-colors"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span className="text-[12px] xs:text-[13px] sm:text-sm font-medium" style={{ fontFamily: "Poppins, sans-serif" }}>
                    Chat on WhatsApp for instant response
                  </span>
                </a>
                <a
                  href="tel:+919136242706"
                  className="flex items-center gap-3 text-white/60 hover:text-[#1BE1D3] transition-colors"
                >
                  <Phone className="w-4 h-4 xs:w-5 xs:h-5" />
                  <span className="text-[12px] xs:text-[13px] sm:text-sm" style={{ fontFamily: "Poppins, sans-serif" }}>
                    +91 91362 42706
                  </span>
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
};

export default ContactPage;
