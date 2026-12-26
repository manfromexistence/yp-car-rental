import Link from 'next/link';
import { ArrowRight, ShieldCheck, Radar, Sparkles } from 'lucide-react';
import { SiteNavbar } from '@/components/website/SiteNavbar';
import { SiteFooter } from '@/components/website/SiteFooter';
import { Card } from '@/components/ui/primitives';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#F5F7FB]">
      <SiteNavbar />
      <main className="mx-auto max-w-[1160px] px-6 py-14 space-y-12">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[#1D5BFF]">
            About YP Auto Rental
          </p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-[#0B1F4B]">
            One platform designed for drivers, field staff, and operators.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#64748B]">
            YP Auto Rental replaces clipboards, airport desk queues, and disconnected fleet spreadsheets with one real-time operational workspace — delivering faster pickups for renters and total clarity for managers.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: 'Inspected Before Every Trip',
              desc: 'Every vehicle passes a logged 4-step inspection with odometer, fuel percentage, and walkaround photos before handover.',
            },
            {
              icon: Radar,
              title: 'Real-Time Operations Sync',
              desc: 'Reservations flow immediately from customer checkout into staff pickup queues and executive revenue analytics.',
            },
            {
              icon: Sparkles,
              title: 'Transparent Weekly Pricing',
              desc: 'No surprise surcharges or forced desk upsells. Itemized taxes and protection options appear upfront.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="p-6 space-y-3">
                <Icon className="h-7 w-7 text-[#1D5BFF]" />
                <h2 className="text-lg font-bold text-[#0B1F4B]">{item.title}</h2>
                <p className="text-sm leading-relaxed text-[#64748B]">{item.desc}</p>
              </Card>
            );
          })}
        </div>

        <Card className="flex flex-col items-start justify-between gap-6 bg-[#0B1F4B] p-8 text-white sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-extrabold">Ready to explore our fleet?</h2>
            <p className="mt-1 text-sm text-slate-300">
              Browse studio-photographed sedans, SUVs, trucks, and executive luxury cars.
            </p>
          </div>
          <Link
            href="/fleet"
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-[#1D5BFF] px-5 text-xs font-bold text-white hover:bg-[#1648D6]"
          >
            View Fleet
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Card>
      </main>
      <SiteFooter />
    </div>
  );
}
