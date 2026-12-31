"use client";

import * as React from "react";
import Link from "next/link";
import {
  Bell,
  Building2,
  CreditCard,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Save,
  ShieldCheck,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@admin3/components/ui/card";
import { toast } from "@admin3/components/ui/toast";
import { useAppStore } from "@/store/useAppStore";
import type { AppSettings } from "@/lib/types";

import { PageHeader } from "../_components/view-kit";

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium">{label}</span>
      {children}
      {hint && <span className="text-muted-foreground text-xs">{hint}</span>}
    </label>
  );
}

const INPUT_CLASS =
  "border-input bg-background focus-visible:border-ring focus-visible:ring-ring/30 h-9 w-full rounded-lg border px-3 text-sm outline-none focus-visible:ring-3";

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border p-3">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-muted-foreground mt-0.5 text-xs">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-transparent transition-colors ${
          checked ? "bg-[#1D5BFF]" : "bg-muted-foreground/30"
        }`}
      >
        <span
          className={`block size-4 rounded-full bg-white shadow-sm transition-transform ${
            checked ? "translate-x-[18px]" : "translate-x-[2px]"
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsView() {
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const [draft, setDraft] = React.useState<AppSettings>(settings);
  const [dirty, setDirty] = React.useState(false);

  const patch = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(draft);
    setDirty(false);
    toast.add({
      title: "Settings saved",
      description: "Nextkeysauto workspace settings updated for the shared app.",
      type: "success",
    });
  };

  const handleReset = () => {
    setDraft(settings);
    setDirty(false);
  };

  return (
    <div className="@container/main flex flex-col gap-4 md:gap-6">
      <PageHeader
        title="Settings"
        description="Business profile, rental rules and notification preferences for Nextkeysauto Miami."
      >
        <Link
          href="/cms"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#1D5BFF] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#1749d6]"
        >
          <ExternalLink className="size-3.5" />
          Open Visual CMS
        </Link>
      </PageHeader>

      <form onSubmit={handleSave} className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <Building2 className="size-4 text-[#1D5BFF]" />
                Business Profile
              </CardTitle>
              <CardDescription>
                Shown on receipts, contracts and customer notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Field label="Business name">
                <input
                  type="text"
                  value={draft.businessName}
                  onChange={(e) => patch("businessName", e.target.value)}
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="Primary branch">
                <input
                  type="text"
                  value={draft.primaryBranch}
                  onChange={(e) => patch("primaryBranch", e.target.value)}
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="Support email">
                <input
                  type="email"
                  value={draft.supportEmail}
                  onChange={(e) => patch("supportEmail", e.target.value)}
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="Support phone">
                <input
                  type="tel"
                  value={draft.supportPhone}
                  onChange={(e) => patch("supportPhone", e.target.value)}
                  className={INPUT_CLASS}
                />
              </Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <CreditCard className="size-4 text-[#1D5BFF]" />
                Rental Rules
              </CardTitle>
              <CardDescription>
                Applied to bookings and quotes created across the Nextkeysauto app
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Florida sales tax (%)"
                hint="Applied to taxable rental charges"
              >
                <input
                  type="number"
                  min={0}
                  max={30}
                  step={0.1}
                  value={draft.taxRatePercent}
                  onChange={(e) =>
                    patch("taxRatePercent", Number(e.target.value) || 0)
                  }
                  className={INPUT_CLASS}
                />
              </Field>
              <Field
                label="Minimum rental days"
                hint="Shortest bookable rental period"
              >
                <input
                  type="number"
                  min={1}
                  max={30}
                  step={1}
                  value={draft.minimumRentalDays}
                  onChange={(e) =>
                    patch("minimumRentalDays", Number(e.target.value) || 1)
                  }
                  className={INPUT_CLASS}
                />
              </Field>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <Bell className="size-4 text-[#1D5BFF]" />
                Notifications &amp; Dispatch
              </CardTitle>
              <CardDescription>
                How new bookings are routed to the Miami operations team
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <ToggleRow
                label="Auto-assign staff on booking"
                description="Route new confirmed bookings to the next on-duty operations specialist."
                checked={draft.autoAssignStaff}
                onChange={(v) => patch("autoAssignStaff", v)}
              />
              <ToggleRow
                label="SMS notifications"
                description="Send pickup reminders, contract links and return alerts by text."
                checked={draft.smsNotifications}
                onChange={(v) => patch("smsNotifications", v)}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <ShieldCheck className="size-4 text-[#1D5BFF]" />
                Workspace Shortcuts
              </CardTitle>
              <CardDescription>
                Quick access to the rest of the Nextkeysauto platform
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 text-sm">
              {[
                { href: "/cms", label: "Website CMS — edit landing page", icon: ExternalLink },
                { href: "/", label: "Public landing page", icon: ExternalLink },
                { href: "/staff?autostart=1", label: "Staff portal", icon: ExternalLink },
                { href: "/customer?autostart=1", label: "Customer app", icon: ExternalLink },
              ].map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="hover:bg-muted flex items-center justify-between rounded-lg border px-3 py-2 transition-colors"
                  >
                    <span className="font-medium">{link.label}</span>
                    <Icon className="text-muted-foreground size-3.5" />
                  </Link>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Contact Snapshot</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground space-y-2 text-xs">
              <p className="flex items-center gap-2">
                <Mail className="size-3.5" />
                {draft.supportEmail || "—"}
              </p>
              <p className="flex items-center gap-2">
                <Phone className="size-3.5" />
                {draft.supportPhone || "—"}
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="size-3.5" />
                {draft.primaryBranch || "—"}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 lg:col-span-2">
          <p className="text-muted-foreground text-xs">
            {dirty
              ? "You have unsaved changes."
              : "All workspace settings are in sync with the shared Nextkeysauto store."}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleReset}
              disabled={!dirty}
              className="border-border bg-background hover:bg-muted inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold disabled:opacity-50"
            >
              <RotateCcw className="size-3.5" />
              Reset
            </button>
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1D5BFF] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1749d6]"
            >
              <Save className="size-3.5" />
              Save Settings
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
