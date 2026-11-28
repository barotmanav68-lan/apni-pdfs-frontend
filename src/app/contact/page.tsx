"use client";

import React, { useState } from "react";
import Link from "next/link";
import { JsonLd, buildBreadcrumbSchema } from "@/lib/jsonld";
import { SITE_NAME, SITE_URL } from "@/lib/metadata";
import {
  Mail,
  Phone,
  MapPin,
  User,
  Send,
  MessageSquare,
  Sparkles,
  ShieldCheck,
  Clock,
  CheckCircle2,
  HelpCircle,
} from "lucide-react";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/Accordion";

interface ContactLeader {
  name: string;
  role: string;
  email: string;
  phone: string;
  phoneRaw: string;
  address: string;
  accentColor: string;
  badgeBg: string;
  avatarBg: string;
}

const LEADERS: ContactLeader[] = [
  {
    name: "Barot Manav Pinkalkumar",
    role: "CO-FOUNDER & LEAD ENGINEER",
    email: "barotmanav68@gmail.com",
    phone: "+91 95747 25269",
    phoneRaw: "+919574725269",
    address: "2, NB Banglows, Near KM Residency, 80ft Ring Road, Unjha, Gujarat, India",
    accentColor: "text-indigo-400",
    badgeBg: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
    avatarBg: "bg-indigo-950/80 text-indigo-400 border border-indigo-700/50",
  },
  {
    name: "Prajapati Dev Vinodbhai",
    role: "CO-FOUNDER & PRODUCT LEAD",
    email: "dev300036@gmail.com",
    phone: "+91 93134 86440",
    phoneRaw: "+919313486440",
    address: "4, Gaurav Park Society, Thalota Road, Visnagar, Gujarat, India",
    accentColor: "text-cyan-400",
    badgeBg: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
    avatarBg: "bg-cyan-950/80 text-cyan-400 border border-cyan-700/50",
  },
];

const CONTACT_JSON_LD = [
  buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Contact Us", path: "/contact" },
  ]),
  {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: `Contact - ${SITE_NAME}`,
    description: "Connect directly with the leadership and engineering team of ApniPDF.",
    url: `${SITE_URL}/contact`,
    mainEntity: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      contactPoint: LEADERS.map((leader) => ({
        "@type": "ContactPoint",
        name: leader.name,
        contactType: leader.role,
        email: leader.email,
        telephone: leader.phoneRaw,
      })),
    },
  },
];

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
      setFormData({ name: "", email: "", subject: "", message: "" });
      setTimeout(() => setSubmitted(false), 5000);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <JsonLd schema={CONTACT_JSON_LD} />
      {/* BREADCRUMB NAVIGATION */}
      <div className="bg-white border-b border-gray-100 py-3">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <nav className="flex items-center gap-2 text-xs text-gray-500">
            <Link href="/" className="hover:text-[#6e3c2e] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#6e3c2e] font-bold">Contact Us</span>
          </nav>
        </div>
      </div>

      {/* HERO SECTION */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10 text-center max-w-4xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#fbf5f3] text-[#6e3c2e] border border-[#eddcd8] mb-4 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-[#2e8016]" />
          <span>We&apos;re Here to Help</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2b2d33] tracking-tight leading-tight">
          Get in Touch with <span className="text-[#6e3c2e] underline decoration-[#2e8016]/40 underline-offset-4">ApniPDFs</span>
        </h1>
        <p className="mt-3 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Have questions, technical inquiries, or feedback? Reach out directly to our leadership team or send us a message below.
        </p>

        {/* Feature Badges */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-6 text-xs sm:text-sm font-semibold text-gray-500">
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#2e8016]" />
            <span>Fast Response Within 24 Hours</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#6e3c2e]" />
            <span>Direct Co-Founder Contact</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#2e8016]" />
            <span>Free Community Support</span>
          </div>
        </div>
      </section>

      {/* CO-FOUNDERS & LEADERSHIP CARDS (Exact match to reference image) */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 mb-16 max-w-5xl">
        <div className="text-center mb-8">
          <h2 className="text-xl sm:text-2xl font-black text-[#2b2d33] tracking-tight">
            Leadership &amp; Technical Contacts
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Connect directly with the creators behind ApniPDFs
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {LEADERS.map((leader) => (
            <div
              key={leader.name}
              className="rounded-3xl bg-[#0e111a] border border-gray-800/80 p-6 sm:p-8 shadow-2xl relative overflow-hidden transition-transform hover:-translate-y-1 hover:border-gray-700"
            >
              {/* Subtle ambient background glow */}
              <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

              {/* Profile Header */}
              <div className="flex items-center gap-4 mb-6">
                <div
                  className={`w-14 h-14 rounded-full flex items-center justify-center shrink-0 ${leader.avatarBg}`}
                >
                  <User className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-white tracking-wide">
                    {leader.name}
                  </h3>
                  <p className={`text-xs font-extrabold uppercase tracking-wider mt-0.5 ${leader.accentColor}`}>
                    {leader.role}
                  </p>
                </div>
              </div>

              {/* Contact Information List */}
              <div className="space-y-4 pt-2 border-t border-gray-800/60 text-sm">
                {/* Email */}
                <div className="flex items-center gap-3 text-gray-300">
                  <div className="w-8 h-8 rounded-lg bg-gray-900 border border-gray-800 flex items-center justify-center shrink-0 text-gray-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <a
                    href={`mailto:${leader.email}`}
                    className="hover:text-white transition-colors underline-offset-2 hover:underline truncate text-xs sm:text-sm"
                  >
                    {leader.email}
                  </a>
                </div>

                {/* Phone */}
                <div className="flex items-center gap-3 text-gray-300">
                  <div className="w-8 h-8 rounded-lg bg-gray-900 border border-gray-800 flex items-center justify-center shrink-0 text-gray-400">
                    <Phone className="w-4 h-4" />
                  </div>
                  <a
                    href={`tel:${leader.phoneRaw}`}
                    className="hover:text-white transition-colors text-xs sm:text-sm font-medium tracking-wide"
                  >
                    {leader.phone}
                  </a>
                </div>

                {/* Address */}
                <div className="flex items-start gap-3 text-gray-300">
                  <div className="w-8 h-8 rounded-lg bg-gray-900 border border-gray-800 flex items-center justify-center shrink-0 text-gray-400 mt-0.5">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <span className="text-xs sm:text-sm text-gray-400 leading-relaxed">
                    {leader.address}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* INTERACTIVE SEND MESSAGE FORM */}
      <section className="py-16 bg-white border-t border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#fbf5f3] text-[#6e3c2e] text-xs font-bold uppercase tracking-wider mb-3">
              <MessageSquare className="w-3.5 h-3.5" />
              Direct Message
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#2b2d33] tracking-tight">
              Send Us a Message
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 mt-1">
              Fill in your inquiry below and our engineering team will get back to you shortly.
            </p>
          </div>

          <div className="bg-gray-50/70 rounded-2xl border border-gray-200 p-6 sm:p-10 shadow-xs">
            {submitted && (
              <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <p className="text-sm font-bold">Message sent successfully!</p>
                  <p className="text-xs text-emerald-700">Thank you for reaching out. We will respond within 24 hours.</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
                    Your Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter your full name"
                    className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6e3c2e] focus:border-transparent transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
                    Your Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="name@example.com"
                    className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6e3c2e] focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="subject" className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
                  Subject
                </label>
                <input
                  id="subject"
                  type="text"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="How can we assist you?"
                  className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6e3c2e] focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
                  Message <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="message"
                  required
                  rows={5}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Provide details about your query or feedback..."
                  className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6e3c2e] focus:border-transparent transition-all resize-y"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <p className="text-xs text-gray-500">
                  Your information is kept 100% confidential.
                </p>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#6e3c2e] hover:bg-[#593024] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* CONTACT FAQ ACCORDION */}
      <section className="py-16 bg-gray-50 border-t border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#fbf5f3] text-[#6e3c2e] text-xs font-bold uppercase tracking-wider mb-3">
              <HelpCircle className="w-3.5 h-3.5" />
              Frequently Asked
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2b2d33]">
              Common Support Questions
            </h2>
          </div>

          <Accordion allowMultiple={false} defaultValue={["contact-faq-1"]}>
            <AccordionItem value="contact-faq-1">
              <AccordionTrigger>How quickly does your technical team respond?</AccordionTrigger>
              <AccordionContent>
                We review support tickets and emails continuously. Standard inquiries are answered within 12 to 24 hours. For critical bug reports or business partnership inquiries, our co-founders often respond within a few hours.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="contact-faq-2">
              <AccordionTrigger>Is ApniPDFs completely free to use for individuals and companies?</AccordionTrigger>
              <AccordionContent>
                Yes. All tools on ApniPDFs — including PDF, Word, Excel, and Image converters and editors — are 100% free with no hidden fees or account registration requirements.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="contact-faq-3">
              <AccordionTrigger>Where is ApniPDFs located?</AccordionTrigger>
              <AccordionContent>
                ApniPDFs is built and maintained by our leadership engineering team based in Gujarat, India (Unjha &amp; Visnagar).
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="contact-faq-4">
              <AccordionTrigger>Can I request a custom tool or feature?</AccordionTrigger>
              <AccordionContent>
                Absolutely! We actively welcome feature requests and workflow suggestions. You can email us directly or submit your request using the form above.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>
    </div>
  );
}

