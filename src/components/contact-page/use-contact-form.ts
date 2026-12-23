"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { createWhatsAppHref } from "@/lib/contact";
import { trackEvent } from "@/lib/analytics";

export type FormValues = { name: string; email: string; phone: string; organisation: string; service: string; subject: string; message: string };
const blankForm: FormValues = { name: "", email: "", phone: "", organisation: "", service: "", subject: "", message: "" };

export function useContactForm(initialService: string | undefined, serviceOptions: readonly string[]) {
  const [form, setForm] = useState<FormValues>({ ...blankForm, service: serviceOptions.includes(initialService ?? "") ? initialService ?? "" : "" });
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [handoffNote, setHandoffNote] = useState("");
  const update = (field: keyof FormValues, value: string) => setForm((current) => ({ ...current, [field]: value }));
  const selectEnquiry = (service: string) => { update("service", service); document.getElementById("contact-form")?.scrollIntoView({ behavior: "smooth", block: "start" }); };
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
    setErrors(nextErrors); setHandoffNote("");
    if (Object.keys(nextErrors).length) return;
    setSubmitting(true);
    const message = ["Hello DGCC TECH, I would like to make an enquiry.", `Name: ${form.name}`, `Email: ${form.email}`, `Phone: ${form.phone}`, form.organisation ? `Organisation: ${form.organisation}` : "", `Help needed: ${form.service}`, `Subject: ${form.subject}`, "", form.message].filter(Boolean).join("\n");
    window.open(createWhatsAppHref(message), "_blank", "noopener,noreferrer");
    trackEvent("contact_form_submit", { event_category: "lead", service_name: form.service });
    setSubmitting(false); setHandoffNote("WhatsApp has opened with your enquiry ready to review and send.");
  };
  return { form, errors, submitting, handoffNote, update, selectEnquiry, submit };
}
