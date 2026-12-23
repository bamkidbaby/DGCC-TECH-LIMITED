"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Buildings,
  CaretDown,
  EnvelopeSimple,
  MapPin,
  PaperPlaneTilt,
  Phone,
  Question,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { aosProps } from "@/lib/aos";
import { contactDetails, createWhatsAppHref } from "@/lib/contact";
import { trackEvent } from "@/lib/analytics";

const serviceOptions = [
  "Web Development",
  "Computer Engineering and IT Support",
  "Printing and Branding",
  "Graphic Design",
  "Cyber Security",
  "Technology Training",
  "Desktop and Laptop Sales",
  "Computer Accessories",
  "IT Consultancy",
  "Online Registrations",
  "Other Enquiries",
] as const;

// Service pages link here with the service's card title; map it to a form option.
const optionByService: Record<string, (typeof serviceOptions)[number]> = {
  "Website Design and Development": "Web Development",
  "Cyber security": "Cyber Security",
  "Computer Engineering and IT support": "Computer Engineering and IT Support",
  "Branding and Graphic designing": "Printing and Branding",
  "General Printing": "Printing and Branding",
  "Tech training": "Technology Training",
  "Desktop and Laptop Sales": "Desktop and Laptop Sales",
  "Computer Accessories": "Computer Accessories",
  "IT consultancy": "IT Consultancy",
  "Online Registrations": "Online Registrations",
};

const contactFaqs = [
  ["How can I request a DGCC TECH service?", "Choose the service that best matches your need, describe your requirements and send the enquiry on WhatsApp. The team can discuss the appropriate next step and quotation."],
  ["Can I contact DGCC TECH for technical support?", "Yes. Computer engineering and IT support enquiries can be sent through this form, WhatsApp or by telephone."],
  ["Does DGCC TECH offer online training?", "Technology training is available in person and online. Send an Academy enquiry to discuss the subject and current options."],
  ["How can I discuss a website or creative project?", "Select Web Development, Printing and Branding or Graphic Design, then include your goal, timing and any useful references."],
] as const;

const enquiryPaths = [
  ["General business enquiries", "Ask about technology services in Ogun State, availability or a project you are planning.", "Other Enquiries"],
  ["IT and computer engineering", "Describe a device, setup or technical support need so the team can understand the work involved.", "Computer Engineering and IT Support"],
  ["Website and creative projects", "Start a conversation about web development, graphic design, branding or print materials.", "Web Development"],
  ["Academy and training", "Ask about practical technology training, in-person or online learning options.", "Technology Training"],
] as const;

const emailContacts = [
  ["General enquiries", contactDetails.emails[0]],
  ["Technical support", contactDetails.emails[1]],
  ["Academy enquiries", contactDetails.emails[2]],
] as const;

type FormValues = { name: string; email: string; phone: string; organisation: string; service: string; subject: string; message: string };
const blankForm: FormValues = { name: "", email: "", phone: "", organisation: "", service: "", subject: "", message: "" };

export default function ContactPage({ initialService }: { initialService?: string }) {
  const [form, setForm] = useState<FormValues>({ ...blankForm, service: optionByService[initialService ?? ""] ?? "" });
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [handoffNote, setHandoffNote] = useState("");
  const mapEmbed = `https://www.google.com/maps?q=${encodeURIComponent(contactDetails.address)}&output=embed`;

  const update = (field: keyof FormValues, value: string) => setForm((current) => ({ ...current, [field]: value }));
  const selectEnquiry = (service: string) => {
    update("service", service);
    document.getElementById("contact-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Partial<Record<keyof FormValues, string>> = {};
    if (!form.name.trim()) nextErrors.name = "Enter your full name.";
    if (!form.email.trim()) nextErrors.email = "Enter your email address.";
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = "Enter a valid email address.";
    if (!form.phone.trim()) nextErrors.phone = "Enter a phone number.";
    if (!form.service) nextErrors.service = "Choose what you need help with.";
    if (!form.subject.trim()) nextErrors.subject = "Add a subject for your enquiry.";
    if (!form.message.trim()) nextErrors.message = "Tell us a little about what you need.";
    setErrors(nextErrors);
    setHandoffNote("");
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    const message = [
      "Hello DGCC TECH, I would like to make an enquiry.",
      `Name: ${form.name}`,
      `Email: ${form.email}`,
      `Phone: ${form.phone}`,
      form.organisation ? `Organisation: ${form.organisation}` : "",
      `Help needed: ${form.service}`,
      `Subject: ${form.subject}`,
      "",
      form.message,
    ].filter(Boolean).join("\n");
    window.open(createWhatsAppHref(message), "_blank", "noopener,noreferrer");
    trackEvent("contact_form_submit", {
      event_category: "lead",
      service_name: form.service,
    });
    setSubmitting(false);
    setHandoffNote("WhatsApp has opened with your enquiry ready to review and send.");
  };

  return <main className="contact-page">
    <section className="contact-hero navy">
      <div className="wrap contact-hero-grid">
        <div {...aosProps("fade-right", { duration: 700 })}>
          <p className="hero-eyebrow">Contact DGCC TECH Limited</p>
          <h1>Let&apos;s Talk About What You Need.</h1>
          <p className="lede">Whether you need technical support, professional IT services, technology training or assistance with a project, the DGCC TECH team is ready to help.</p>
          <div className="cta"><a className="btn btn-gold" href="#contact-form">Make an enquiry <PaperPlaneTilt aria-hidden="true" /></a><a className="btn btn-ghost" href={createWhatsAppHref("Hello DGCC TECH, I would like to make an enquiry.")} target="_blank" rel="noopener noreferrer">Chat on WhatsApp <WhatsappLogo aria-hidden="true" /></a></div>
        </div>
        <figure className="contact-hero-image" {...aosProps("fade-left", { delay: 90 })}><Image src="/images/contact-reception.jpg" alt="Illustrative DGCC TECH reception and client meeting space" fill priority sizes="(max-width: 820px) 100vw, 46vw" className="hero-photo" /><figcaption>Illustrative image representing a DGCC TECH client conversation</figcaption></figure>
      </div>
    </section>

    <section className="contact-primary section" aria-labelledby="contact-details-title"><div className="wrap contact-primary-grid">
      <div className="contact-details" {...aosProps("fade-right")}><p className="service-eyebrow">Reach the right team</p><h2 id="contact-details-title">Direct details for your next conversation.</h2><p>Contact DGCC TECH Limited for IT support in Ogun State, computer engineering services, technology training and professional project support.</p>
        <div className="contact-methods">
          <div className="contact-method"><MapPin aria-hidden="true" /><div><h3>Visit our office</h3><address>{contactDetails.address}</address><a className="contact-inline-link" href={contactDetails.mapsHref} target="_blank" rel="noopener noreferrer">Get directions <ArrowUpRight aria-hidden="true" /></a></div></div>
          <div className="contact-method"><Phone aria-hidden="true" /><div><h3>Call or WhatsApp</h3><a href={contactDetails.phoneHref}>{contactDetails.phoneDisplay}</a><a href={contactDetails.secondPhoneHref}>{contactDetails.secondPhoneDisplay}</a><a className="contact-inline-link" href={createWhatsAppHref("Hello DGCC TECH, I would like to make an enquiry.")} target="_blank" rel="noopener noreferrer">Open WhatsApp <ArrowUpRight aria-hidden="true" /></a></div></div>
          <div className="contact-method"><EnvelopeSimple aria-hidden="true" /><div><h3>Email the team</h3>{emailContacts.map(([label, email]) => <a className="contact-email" key={email} href={`mailto:${email}`}><span>{label}</span>{email}</a>)}</div></div>
        </div>
      </div>
      <form id="contact-form" className="contact-form" noValidate onSubmit={submit} {...aosProps("fade-left", { delay: 80 })}>
        <div className="contact-form-heading"><p className="service-eyebrow">Main enquiry</p><h2>Tell us what you need.</h2><p>Your details are prepared for WhatsApp; you can review them before sending.</p></div>
        <div className="contact-form-grid">
          <Field label="Full name" id="contact-name" error={errors.name}><input id="contact-name" autoComplete="name" value={form.name} onChange={(event) => update("name", event.target.value)} aria-invalid={Boolean(errors.name)} /></Field>
          <Field label="Email address" id="contact-email" error={errors.email}><input id="contact-email" type="email" autoComplete="email" value={form.email} onChange={(event) => update("email", event.target.value)} aria-invalid={Boolean(errors.email)} /></Field>
          <Field label="Phone number" id="contact-phone" error={errors.phone}><input id="contact-phone" type="tel" autoComplete="tel" value={form.phone} onChange={(event) => update("phone", event.target.value)} aria-invalid={Boolean(errors.phone)} /></Field>
          <Field label="Organisation or company (optional)" id="contact-organisation"><input id="contact-organisation" autoComplete="organization" value={form.organisation} onChange={(event) => update("organisation", event.target.value)} /></Field>
          <Field label="What do you need help with?" id="contact-service" error={errors.service} wide><select id="contact-service" value={form.service} onChange={(event) => update("service", event.target.value)} aria-invalid={Boolean(errors.service)} aria-describedby={errors.service ? "contact-service-error" : undefined}><option value="">Select an option</option>{serviceOptions.map((option) => <option key={option}>{option}</option>)}</select></Field>
          <Field label="Subject" id="contact-subject" error={errors.subject} wide><input id="contact-subject" value={form.subject} onChange={(event) => update("subject", event.target.value)} aria-invalid={Boolean(errors.subject)} aria-describedby={errors.subject ? "contact-subject-error" : undefined} /></Field>
          <Field label="Message" id="contact-message" error={errors.message} wide><textarea id="contact-message" rows={5} value={form.message} onChange={(event) => update("message", event.target.value)} aria-invalid={Boolean(errors.message)} /></Field>
        </div>
        <div className="contact-form-actions"><button className="btn btn-gold" type="submit" disabled={submitting}>{submitting ? "Opening WhatsApp…" : "Continue to WhatsApp"} <PaperPlaneTilt aria-hidden="true" /></button><p aria-live="polite">{handoffNote || "No message is sent until you confirm it in WhatsApp."}</p></div>
      </form>
    </div></section>

    <section className="section contact-enquiries" aria-labelledby="enquiry-types-title"><div className="wrap"><div className="contact-section-heading" {...aosProps("fade-down")}><p className="service-eyebrow">Start in the right place</p><h2 id="enquiry-types-title">What can we help you with?</h2></div><div className="enquiry-paths">{enquiryPaths.map(([title, text, service], index) => <article key={title} {...aosProps("fade-up", { delay: index * 65 })}><span>{String(index + 1).padStart(2, "0")}</span><div><h3>{title}</h3><p>{text}</p><button type="button" onClick={() => selectEnquiry(service)}>Select this enquiry <ArrowUpRight aria-hidden="true" /></button></div></article>)}</div></div></section>

    <section className="contact-location alt section"><div className="wrap contact-location-grid"><div {...aosProps("fade-right")}><p className="service-eyebrow">Office location</p><h2>Find us in Oke Aro, Ogun State.</h2><p>{contactDetails.address}</p><p>Planning a visit? Use the directions link to open the verified DGCC TECH location in Google Maps.</p><a className="textlink" href={contactDetails.mapsHref} target="_blank" rel="noopener noreferrer">Open directions <ArrowUpRight aria-hidden="true" /></a></div><div className="contact-map" {...aosProps("fade-left", { delay: 80 })}><iframe title="Map showing the DGCC TECH office area in Oke Aro, Ogun State" src={mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></div></div></section>

    <section className="section contact-faq" aria-labelledby="contact-faq-title"><div className="wrap contact-faq-grid"><div {...aosProps("fade-right")}><p className="service-eyebrow">Helpful answers</p><h2 id="contact-faq-title">Questions before you enquire.</h2><p>For a full view of our work, explore <Link href="/services">DGCC TECH services</Link> or the <Link href="/academy">Academy</Link>.</p></div><div>{contactFaqs.map(([question, answer], index) => <details key={question} {...aosProps("fade-up", { delay: index * 55 })}><summary><Question aria-hidden="true" />{question}<CaretDown aria-hidden="true" /></summary><p>{answer}</p></details>)}</div></div></section>

    <section className="contact-final-cta navy"><div className="wrap" {...aosProps("zoom-in-up")}><Buildings aria-hidden="true" /><div><p className="service-eyebrow">DGCC TECH Limited</p><h2>Have Something in Mind?</h2><p>Tell us what you&apos;re looking to achieve. Let&apos;s discuss how DGCC TECH can help.</p></div><a className="btn btn-gold" href={createWhatsAppHref("Hello DGCC TECH, I would like to discuss what I need.")} target="_blank" rel="noopener noreferrer">Start on WhatsApp <WhatsappLogo aria-hidden="true" /></a></div></section>
  </main>;
}

function Field({ label, id, error, wide = false, children }: { label: string; id: string; error?: string; wide?: boolean; children: React.ReactNode }) {
  return <div className={`contact-field${wide ? " contact-field--wide" : ""}`}><label htmlFor={id}>{label}</label>{children}{error && <p id={`${id}-error`} className="contact-field-error">{error}</p>}</div>;
}
