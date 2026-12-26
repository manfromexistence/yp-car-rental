'use client';

import React, { useState } from 'react';
import { z } from 'zod';
import { CheckCircle2, Mail, MapPin, MessageSquare, Phone } from 'lucide-react';
import Link from 'next/link';
import { SiteNavbar } from '@/components/website/SiteNavbar';
import { SiteFooter } from '@/components/website/SiteFooter';
import { Button, Card, Input, Label } from '@/components/ui/primitives';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name is required'),
  email: z.string().trim().email('Enter a valid email address'),
  topic: z.string().trim().min(2, 'Select a topic'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters'),
});

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Booking Support');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = contactSchema.safeParse({ name, email, topic, message });
    if (!res.success) {
      setError(res.error.issues[0]?.message ?? 'Please review the form fields.');
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB]">
      <SiteNavbar />
      <main className="mx-auto max-w-[1160px] px-6 py-14">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-6">
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight text-[#0B1F4B]">
                Contact Support
              </h1>
              <p className="mt-2 text-sm text-[#64748B]">
                Our Miami Operations Desk replies in under 10 minutes during active rental hours.
              </p>
            </div>

            <div className="space-y-3 text-sm text-[#334155]">
              <p className="flex items-center gap-3">
                <Phone className="h-4.5 w-4.5 text-[#1D5BFF]" /> +1 (305) 555-0100
              </p>
              <p className="flex items-center gap-3">
                <Mail className="h-4.5 w-4.5 text-[#1D5BFF]" /> support@ypautorental.com
              </p>
              <p className="flex items-center gap-3">
                <MapPin className="h-4.5 w-4.5 text-[#1D5BFF]" /> Miami International Airport Hub, NW 25th St
              </p>
            </div>

            <Card className="p-5 space-y-2">
              <p className="flex items-center gap-2 text-sm font-bold text-[#0B1F4B]">
                <MessageSquare className="h-4 w-4 text-[#10B981]" />
                Need an instant answer?
              </p>
              <p className="text-xs text-[#64748B]">
                Open live chat inside the Customer Portal to message our dispatch team directly.
              </p>
              <Link
                href="/customer?autostart=1&role=customer"
                className="inline-block pt-1 text-xs font-bold text-[#1D5BFF] hover:underline"
              >
                Open Live Chat &rarr;
              </Link>
            </Card>
          </div>

          <Card className="p-7">
            {submitted ? (
              <div className="py-10 text-center space-y-3">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#10B981]" />
                <h2 className="text-xl font-extrabold text-[#0B1F4B]">Message received</h2>
                <p className="text-sm text-[#64748B]">
                  Thanks {name}! Our team will reply to {email} shortly.
                </p>
                <Button variant="outline" onClick={() => setSubmitted(false)}>
                  Send Another Message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <p className="rounded-xl bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#EF4444]">
                    {error}
                  </p>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="c-name">Full Name</Label>
                    <Input
                      id="c-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="c-email">Email</Label>
                    <Input
                      id="c-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="c-topic">Topic</Label>
                  <select
                    id="c-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="mt-1 h-11 w-full rounded-xl border border-[#E6ECF5] bg-white px-3 text-sm outline-none focus:border-[#1D5BFF]"
                  >
                    <option>Booking Support</option>
                    <option>Airport Curbside Pickup</option>
                    <option>Corporate &amp; Long-Term Fleet</option>
                    <option>Billing &amp; Contracts</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="c-msg">Message</Label>
                  <textarea
                    id="c-msg"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can we help with your trip?"
                    className="mt-1 w-full rounded-xl border border-[#E6ECF5] bg-white p-3 text-sm outline-none focus:border-[#1D5BFF]"
                  />
                </div>
                <Button type="submit" size="lg" className="w-full">
                  Send Message
                </Button>
              </form>
            )}
          </Card>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
