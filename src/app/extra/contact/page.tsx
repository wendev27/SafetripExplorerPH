"use client";

import { useState } from "react";
import { Mail, MapPin, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/field";

export default function ContactPage() {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    setFormData({ name: "", email: "", message: "" });
  };

  return (
    <main className="bg-surface-muted">
      <section className="bg-brand-950 text-white"><div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"><p className="text-sm font-bold uppercase tracking-[0.18em] text-sun-300">We would love to hear from you</p><h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">Questions, feedback, or a destination tip?</h1><p className="mt-5 max-w-2xl leading-7 text-white/70">Send a note and help us make SafeTrip Explorer a more useful companion for travelers.</p></div></section>
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_0.65fr] lg:px-8 lg:py-20">
        <Card className="p-6 sm:p-8"><h2 className="text-2xl font-bold text-ink">Send a message</h2><p className="mt-2 text-sm leading-6 text-ink-muted">This form is currently a frontend contact placeholder; no message API is configured yet.</p>{submitted && <p className="mt-4 rounded-xl bg-success-50 px-4 py-3 text-sm font-semibold text-success-700" role="status">Thanks — your message was prepared successfully.</p>}<form onSubmit={handleSubmit} className="mt-7 space-y-5"><div><Field label="Name" htmlFor="contact-name" required /><Input id="contact-name" name="name" value={formData.name} onChange={(event) => setFormData({ ...formData, name: event.target.value })} required autoComplete="name" /></div><div><Field label="Email address" htmlFor="contact-email" required /><Input id="contact-email" name="email" type="email" value={formData.email} onChange={(event) => setFormData({ ...formData, email: event.target.value })} required autoComplete="email" /></div><div><Field label="Message" htmlFor="contact-message" required /><Textarea id="contact-message" name="message" value={formData.message} onChange={(event) => setFormData({ ...formData, message: event.target.value })} required rows={6} /></div><Button type="submit" size="lg" className="w-full sm:w-auto"><Send className="h-4 w-4" aria-hidden="true" /> Send message</Button></form></Card>
        <Card className="h-fit p-6 sm:p-8"><p className="text-sm font-bold uppercase tracking-[0.15em] text-brand-600">Contact details</p><h2 className="mt-3 text-2xl font-bold text-ink">Let’s stay connected.</h2><div className="mt-8 space-y-5 text-sm text-ink-muted"><p className="flex items-start gap-3"><Mail className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" /><span><strong className="block text-ink">Email</strong><a href="mailto:wen.dev27@gmail.com" className="mt-1 inline-block hover:text-brand-700">wen.dev27@gmail.com</a></span></p><p className="flex items-start gap-3"><MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" /><span><strong className="block text-ink">Based in</strong><span className="mt-1 inline-block">The Philippines</span></span></p></div><a href="https://github.com/wendev27" target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex font-semibold text-brand-700 hover:underline">View the project on GitHub</a></Card>
      </div>
    </main>
  );
}
