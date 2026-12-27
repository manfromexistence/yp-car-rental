'use client';

import React, { useState } from 'react';
import { CalendarPlus, Check, RotateCcw, Send, ShieldCheck, Upload } from 'lucide-react';
import {balance} from '@/lib/operations';
import { useAppStore } from '@/store/useAppStore';
import { downloadBookingIcs } from '@/lib/ics';
import { Button, Card, Input, Label } from '@/components/ui/primitives';
import { cn, formatCurrency, formatDateCompact } from '@/lib/utils';

export function CustomerBookingsTab({ onBrowse }: { onBrowse: () => void }) {
  const bookings = useAppStore((s) => s.bookings);
  const showToast = useAppStore((s) => s.showToast);
  const [filter, setFilter] = useState<'active' | 'past'>('active');

  const visible = bookings.filter((b) =>
    filter === 'active'
      ? b.status === 'Confirmed' || b.status === 'Active' || b.status === 'Pending'
      : b.status === 'Completed' || b.status === 'Cancelled'
  );

  return (
    <div className="space-y-4 px-4 pt-3 pb-6 md:px-0">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-extrabold text-[#0B1F4B]">My Bookings</h1>
        <Button variant="secondary" size="sm" onClick={onBrowse}>
          Book Car
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#F1F5F9] p-1">
        {(['active', 'past'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={cn(
              'h-9 rounded-lg text-xs font-semibold capitalize transition-all',
              filter === tab
                ? 'bg-white text-[#0B1F4B] shadow-sm'
                : 'text-[#64748B] hover:text-[#0F172A]'
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {visible.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-sm font-bold text-[#0F172A]">
              No {filter} bookings yet
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              {filter === 'active'
                ? 'Reserve your next vehicle to see it here.'
                : 'Completed rentals will appear in your history.'}
            </p>
          </Card>
        ) : (
          visible.map((booking) => (
            <Card key={booking.id} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-xs font-bold text-[#1D5BFF] tabular-nums">
                    {booking.id}
                  </p>
                  <h2 className="text-base font-bold text-[#0F172A]">
                    {booking.vehicleName}
                  </h2>
                </div>
                <span
                  className={cn(
                    'text-xs font-semibold',
                    booking.status === 'Confirmed' || booking.status === 'Active'
                      ? 'text-[#10B981]'
                      : booking.status === 'Cancelled'
                      ? 'text-[#EF4444]'
                      : 'text-[#64748B]'
                  )}
                >
                  {booking.status}
                </span>
              </div>

              <div className="text-xs text-[#64748B] tabular-nums space-y-1">
                <p>
                  {formatDateCompact(booking.pickupDate)} – {formatDateCompact(booking.returnDate)} · {booking.pickupLocation}
                </p>
                <p>
                  Inspection:{' '}
                  <strong className="text-[#0F172A]">
                    {booking.inspectionStatus}
                    {booking.inspectionCondition ? ` (${booking.inspectionCondition})` : ''}
                  </strong>
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-[#E6ECF5] pt-3">
                <p className="text-sm font-extrabold text-[#0B1F4B] tabular-nums">
                  {formatCurrency(booking.totalAmount)} · {balance(booking).status}<br/>Balance {formatCurrency(balance(booking).due)}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    downloadBookingIcs(booking);
                    showToast({ title: `Exported ${booking.id}.ics`, variant: 'success' });
                  }}
                >
                  <CalendarPlus className="h-3.5 w-3.5 text-[#1D5BFF]" />
                  Calendar
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

export function CustomerChatTab() {
  const messages = useAppStore((s) => s.chatMessages);
  const sendChatMessage = useAppStore((s) => s.sendChatMessage);
  const [draft, setDraft] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendChatMessage(draft);
    setDraft('');
  };

  return (
    <div className="flex h-full min-h-[540px] flex-col px-4 pt-3 pb-4 md:px-0">
      <div className="mb-3">
        <h1 className="text-xl font-extrabold text-[#0B1F4B]">Support Chat</h1>
        <p className="text-xs text-[#64748B]">Miami Operations Desk · Typical reply &lt; 2 min</p>
      </div>

      <Card className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={cn('flex flex-col', isUser ? 'items-end' : 'items-start')}
              >
                <span className="mb-1 text-[10px] font-medium text-[#64748B]">
                  {msg.senderName} · {msg.timestamp}
                </span>
                <div
                  className={cn(
                    'max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed',
                    isUser
                      ? 'bg-[#1D5BFF] text-white'
                      : 'bg-[#F1F5F9] text-[#0F172A]'
                  )}
                >
                  {msg.text}
                </div>
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleSend}
          className="flex items-center gap-2 border-t border-[#E6ECF5] bg-white p-3"
        >
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ask about pickup, extensions, insurance..."
            aria-label="Chat message"
            className="h-10"
          />
          <Button type="submit" size="icon" aria-label="Send message">
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </Card>
    </div>
  );
}

export function CustomerProfileTab() {
  const profile = useAppStore((s) => s.profile);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const resetOnboarding = useAppStore((s) => s.resetOnboarding);
  const showToast = useAppStore((s) => s.showToast);

  const [fullName, setFullName] = useState(profile.fullName);
  const [phone, setPhone] = useState(profile.phone);
  const [dob, setDob] = useState(profile.dob);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ fullName, phone, dob });
    showToast({ title: 'Profile updated', variant: 'success' });
  };

  const handleUpload = (field: 'licenseFrontUrl' | 'licenseBackUrl', file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateProfile({ [field]: reader.result });
        showToast({ title: 'Document saved', variant: 'success' });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4 px-4 pt-3 pb-6 md:px-0 max-w-xl">
      <div className="flex items-center gap-3">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#0B1F4B] text-lg font-extrabold text-white">
          {profile.avatarInitials}
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-lg font-extrabold text-[#0B1F4B]">{profile.fullName}</h1>
          <p className="truncate text-xs text-[#64748B] flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" />
            {profile.email}
          </p>
        </div>
      </div>

      <Card className="p-4">
        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <Label htmlFor="prof-name">Full Name</Label>
            <Input
              id="prof-name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="prof-phone">Phone Number</Label>
            <Input
              id="prof-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="prof-dob">Date of Birth</Label>
            <Input
              id="prof-dob"
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="mt-1"
            />
          </div>
          <Button type="submit" className="w-full">
            Save Changes
          </Button>
        </form>
      </Card>

      <Card className="p-4 space-y-3">
        <h2 className="text-sm font-bold text-[#0F172A]">Driver&apos;s License Documents</h2>
        <div className="grid grid-cols-2 gap-2.5">
          {(
            [
              { key: 'licenseFrontUrl', label: 'License Front', url: profile.licenseFrontUrl },
              { key: 'licenseBackUrl', label: 'License Back', url: profile.licenseBackUrl },
            ] as const
          ).map((doc) => (
            <label
              key={doc.key}
              className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-3 text-center hover:border-[#1D5BFF]"
            >
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleUpload(doc.key, e.target.files?.[0])}
              />
              {doc.url ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={doc.url}
                    alt={doc.label}
                    className="h-14 w-full rounded-lg object-cover"
                  />
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#10B981]">
                    <Check className="h-3 w-3" /> {doc.label}
                  </span>
                </>
              ) : (
                <>
                  <Upload className="h-5 w-5 text-[#1D5BFF]" />
                  <span className="text-[11px] font-semibold text-[#334155]">{doc.label}</span>
                </>
              )}
            </label>
          ))}
        </div>
      </Card>

      <Button variant="outline" className="w-full" onClick={resetOnboarding}>
        <RotateCcw className="h-4 w-4" />
        Replay Onboarding Flow
      </Button>
    </div>
  );
}
