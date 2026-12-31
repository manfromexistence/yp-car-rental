'use client';

import { queueAction } from '@/store/sync';
import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CreditCard,
  History,
  Minus,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';

import { Badge } from '@admin3/components/ui/badge';
import { Button } from '@admin3/components/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@admin3/components/ui/drawer';
import { Empty, EmptyHeader, EmptyTitle } from '@admin3/components/ui/empty';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@admin3/components/ui/input-group';
import { Item } from '@admin3/components/ui/item';
import { ToggleGroup, ToggleGroupItem } from '@admin3/components/ui/toggle-group';
import { toast } from '@admin3/components/ui/toast';

import { useCmsStore, type CmsCategory, type CmsFleetVehicle } from '@/store/cms-store';
import { useAppStore } from '@/store/useAppStore';
import { SEED_ADD_ONS } from '@/lib/mock-data';
import { useOps } from '@/store/operations';
import { quote, type Coupon, type RateRule } from '@/lib/operations';
import { hasReservation, roundCurrency } from '@/lib/rental-logic';
import { cn, formatCurrency } from '@/lib/utils';

import { StatusBadge } from '../_components/view-kit';

const ALL = 'All';
const CATEGORIES: Array<'All' | CmsCategory> = ['All', 'SUV', 'Sedan', 'Luxury', 'Truck'];

interface CartItem {
  vehicleId: string;
  days: number;
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function priceForVehicle(
  vehicle: CmsFleetVehicle,
  days: number,
  addOnIds: string[],
  taxRatePercent: number,
  pickupDate: string,
  rules: RateRule[],
  coupon?: Coupon,
) {
  const price = quote({
    vehicle: vehicle.id,
    from: pickupDate,
    days,
    weekly: vehicle.weeklyPrice,
    daily: vehicle.pricePerDay,
    tax: taxRatePercent / 100,
    coupon,
    rules,
    extras: addOnIds,
    options: SEED_ADD_ONS,
  });
  return { ...price, billedDays: price.days };
}

interface BuilderProps {
  coupon?: Coupon;
  selectCoupon: (code: string) => void;
  vehicles: CmsFleetVehicle[];
  cart: CartItem[];
  customerId: string;
  pickupDate: string;
  addOnIds: string[];
  taxRatePercent: number;
  onCustomerChange: (id: string) => void;
  onPickupDateChange: (date: string) => void;
  onDaysChange: (vehicleId: string, days: number) => void;
  onRemove: (vehicleId: string) => void;
  onToggleAddOn: (id: string) => void;
  onReset: () => void;
  onConfirm: () => void;
}

function RentalBuilder({
  coupon,
  selectCoupon,
  vehicles,
  cart,
  customerId,
  pickupDate,
  addOnIds,
  taxRatePercent,
  onCustomerChange,
  onPickupDateChange,
  onDaysChange,
  onRemove,
  onToggleAddOn,
  onReset,
  onConfirm,
}: BuilderProps) {
  const rules = useOps((s) => s.rules);
  const coupons = useOps((s) => s.coupons).filter((c) => c.expires >= new Date().toISOString().slice(0, 10));
  const customers = useAppStore((s) => s.customers);
  const cartLines = cart
    .map((item) => {
      const vehicle = vehicles.find((v) => v.id === item.vehicleId);
      if (!vehicle) return null;
      return {
        ...item,
        vehicle,
        price: priceForVehicle(vehicle, item.days, addOnIds, taxRatePercent, pickupDate, rules, coupon),
      };
    })
    .filter(Boolean) as Array<{
    vehicleId: string;
    days: number;
    vehicle: CmsFleetVehicle;
    price: ReturnType<typeof priceForVehicle>;
  }>;

  const totals = cartLines.reduce(
    (acc, line) => ({
      base: roundCurrency(acc.base + line.price.baseAmount),
      addOns: roundCurrency(acc.addOns + line.price.addOnsAmount),
      tax: roundCurrency(acc.tax + line.price.taxAmount),
      total: roundCurrency(acc.total + line.price.totalAmount),
    }),
    { base: 0, addOns: 0, tax: 0, total: 0 },
  );

  const selectedCustomer = customers.find((c) => c.id === customerId) ?? customers[0];

  return (
    <aside className="bg-muted/60 flex min-h-0 min-w-0 flex-col gap-3 overflow-y-auto rounded-xl p-3">
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-medium tracking-tight">Active Rental Builder</h2>
        <Badge variant="outline" className="rounded-sm px-1.5">
          {cartLines.length}
        </Badge>
        <Button
          className="ml-auto"
          variant="ghost"
          size="sm"
          disabled={!cartLines.length && !addOnIds.length}
          onClick={onReset}
        >
          <RotateCcw data-icon="inline-start" /> Reset
        </Button>
      </div>

      <div className="scrollbar-thumb-border -mr-1 flex min-h-28 flex-auto scrollbar-thin scrollbar-track-transparent scrollbar-gutter-stable flex-col gap-2 overflow-y-auto pr-1">
        {cartLines.length === 0 && (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>Add a vehicle from the fleet to start a rental</EmptyTitle>
            </EmptyHeader>
          </Empty>
        )}
        {cartLines.map((line) => (
          <Item
            key={line.vehicleId}
            variant="outline"
            className="bg-card shrink-0 flex-nowrap rounded-xl p-2.5"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={line.vehicle.image}
              alt={line.vehicle.name}
              className="size-16 shrink-0 rounded-md object-cover sm:size-20"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-1">
                <div className="min-w-0">
                  <h3 className="truncate font-medium">{line.vehicle.name}</h3>
                  <p className="text-muted-foreground text-xs">
                    {formatCurrency(line.vehicle.pricePerDay, false)}/day · {line.vehicle.plate}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label={`Remove ${line.vehicle.name}`}
                  onClick={() => onRemove(line.vehicleId)}
                >
                  <X />
                </Button>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2 tabular-nums">
                <Button
                  variant="outline"
                  size="icon-xs"
                  aria-label={`Decrease rental days for ${line.vehicle.name}`}
                  disabled={line.days <= 1}
                  onClick={() => onDaysChange(line.vehicleId, line.days - 1)}
                >
                  <Minus />
                </Button>
                <span className="min-w-14 text-center text-xs font-semibold">
                  {line.days} {line.days === 1 ? 'day' : 'days'}
                </span>
                <Button
                  variant="outline"
                  size="icon-xs"
                  aria-label={`Increase rental days for ${line.vehicle.name}`}
                  disabled={line.days >= 30}
                  onClick={() => onDaysChange(line.vehicleId, line.days + 1)}
                >
                  <Plus />
                </Button>
                <span className="ml-auto text-sm font-semibold">
                  {formatCurrency(line.price.totalAmount)}
                </span>
              </div>
              <p className="text-muted-foreground mt-1 text-[10.5px]">
                Pickup {pickupDate} → Return {addDays(pickupDate, line.days)}
              </p>
            </div>
          </Item>
        ))}
      </div>

      <div className="bg-card grid gap-2 rounded-xl border p-3">
        <div className="grid grid-cols-[1fr_auto] items-center gap-2">
          <div>
            <p className="text-muted-foreground text-[10.5px] font-semibold tracking-wide uppercase">
              Customer
            </p>
            <select
              aria-label="Select customer"
              value={selectedCustomer?.id ?? ''}
              onChange={(e) => onCustomerChange(e.target.value)}
              className="border-input bg-background focus-visible:border-ring mt-1 h-8 w-full rounded-lg border px-2 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
            >
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name} · {customer.email}
                </option>
              ))}
            </select>
          </div>
          <div>
            <p className="text-muted-foreground text-[10.5px] font-semibold tracking-wide uppercase">
              Pickup date
            </p>
            <input
              type="date"
              aria-label="Pickup date"
              value={pickupDate}
              onChange={(e) => onPickupDateChange(e.target.value)}
              className="border-input bg-background focus-visible:border-ring mt-1 h-8 rounded-lg border px-2 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
            />
          </div>
        </div>

        <div>
          <p className="text-muted-foreground mb-1.5 text-[10.5px] font-semibold tracking-wide uppercase">
            Add-ons
          </p>
          <div className="grid gap-1.5">
            {SEED_ADD_ONS.map((option) => {
              const checked = addOnIds.includes(option.id);
              return (
                <label
                  key={option.id}
                  className={cn(
                    'flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-colors',
                    checked ? 'border-blue-400 bg-blue-500/5' : 'border-border bg-background',
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleAddOn(option.id)}
                    className="size-3.5 accent-blue-600"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{option.name}</span>
                    <span className="text-muted-foreground block truncate text-[10.5px]">
                      {option.description}
                    </span>
                  </span>
                  <span className="text-muted-foreground shrink-0 text-[11px] font-semibold tabular-nums">
                    +{formatCurrency(option.pricePerWeek, false)}/wk
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      </div>

      {coupons.length > 0 && (
        <label className="flex gap-2 items-center text-xs">
          Coupon per vehicle
          <select
            value={coupon?.code ?? ''}
            onChange={(e) => selectCoupon(e.target.value)}
            className="rounded-lg border p-2"
          >
            <option value="">None</option>
            {coupons.map((c) => (
              <option key={c.code}>{c.code}</option>
            ))}
          </select>
        </label>
      )}
      <dl className="bg-card grid grid-cols-[1fr_auto] gap-y-2 rounded-xl border p-3 text-sm tabular-nums [&>dd]:text-right">
        <dt className="text-muted-foreground">Base rental</dt>
        <dd>{formatCurrency(totals.base)}</dd>
        <dt className="text-muted-foreground">Add-ons</dt>
        <dd>{formatCurrency(totals.addOns)}</dd>
        {coupon && (
          <>
            <dt>Discount</dt>
            <dd>−{formatCurrency(cartLines.reduce((sum, line) => sum + line.price.discount, 0))}</dd>
          </>
        )}
        <dt className="text-muted-foreground">Tax ({taxRatePercent}%)</dt>
        <dd>{formatCurrency(totals.tax)}</dd>
        <dt className="border-t border-dashed pt-2 text-lg font-medium">Total</dt>
        <dd className="border-t border-dashed pt-2 text-lg font-medium">{formatCurrency(totals.total)}</dd>
      </dl>

      <div className="text-muted-foreground flex items-center gap-2 px-1 text-[11px]">
        <CreditCard className="size-3.5" />
        Payment pending · {selectedCustomer ? selectedCustomer.name : 'Select a customer'} ·{' '}
        {cartLines.reduce((sum, l) => sum + l.days, 0)} rental days total
      </div>

      <Button
        disabled={!cartLines.length || !selectedCustomer}
        size="lg"
        className="relative h-12 w-full"
        onClick={onConfirm}
      >
        Confirm Booking · {formatCurrency(totals.total)}
        <ArrowRight data-icon="inline-end" className="absolute right-4" />
      </Button>
    </aside>
  );
}

export function FleetView() {
  const cmsVehicles = useCmsStore((s) => s.data.fleet.vehicles);
  const vehicles = React.useMemo(() => cmsVehicles.filter((v) => v.visible !== false), [cmsVehicles]);
  const [code, selectCoupon] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const rules = useOps((s) => s.rules);
  const coupons = useOps((s) => s.coupons).filter((c) => c.expires >= new Date().toISOString().slice(0, 10));
  const customers = useAppStore((s) => s.customers);
  const coupon = coupons.find((c) => c.code === code);
  const staffMembers = useAppStore((s) => s.staffMembers);
  const taxRatePercent = useAppStore((s) => s.settings.taxRatePercent);
  const defaultPickup = useAppStore((s) => s.searchCriteria.pickupDate);

  const [query, setQuery] = React.useState('');
  const [category, setCategory] = React.useState<string>(ALL);
  const [cart, setCart] = React.useState<CartItem[]>([]);
  const [customerId, setCustomerId] = React.useState<string>(customers[0]?.id ?? '');
  const [pickupDate, setPickupDate] = React.useState<string>(defaultPickup || '2027-01-10');
  const [addOnIds, setAddOnIds] = React.useState<string[]>(['full_insurance']);
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  const grouped = React.useMemo(() => {
    const search = query.trim().toLowerCase();
    const matches = vehicles.filter((vehicle) => {
      if (!search) return true;
      return [vehicle.name, vehicle.subtitle, vehicle.category, vehicle.plate, vehicle.fuel, vehicle.status]
        .join(' ')
        .toLowerCase()
        .includes(search);
    });
    const groups: Record<string, CmsFleetVehicle[]> = { [ALL]: matches };
    for (const vehicle of matches) {
      groups[vehicle.category] ??= [];
      groups[vehicle.category].push(vehicle);
    }
    return groups;
  }, [vehicles, query]);

  const visible = grouped[category] ?? [];
  const inCart = (vehicleId: string) => cart.some((item) => item.vehicleId === vehicleId);

  const addToCart = (vehicle: CmsFleetVehicle) => {
    if (inCart(vehicle.id)) {
      toast.add({ title: `${vehicle.name} is already in the rental builder`, type: 'info' });
      return;
    }
    if (vehicle.status !== 'Available') {
      toast.add({ title: `${vehicle.name} is currently ${vehicle.status}`, type: 'error' });
      return;
    }
    setCart((prev) => [...prev, { vehicleId: vehicle.id, days: 7 }]);
    toast.add({
      title: `Added ${vehicle.name} to the rental builder`,
      description: `${vehicle.category} · ${formatCurrency(vehicle.pricePerDay, false)}/day · ${vehicle.plate}`,
      type: 'success',
    });
  };

  const summaryTotals = React.useMemo(() => {
    return cart.reduce(
      (acc, item) => {
        const vehicle = vehicles.find((v) => v.id === item.vehicleId);
        if (!vehicle) return acc;
        const price = priceForVehicle(
          vehicle,
          item.days,
          addOnIds,
          taxRatePercent,
          pickupDate,
          rules,
          coupon,
        );
        return {
          base: roundCurrency(acc.base + price.baseAmount),
          addOns: roundCurrency(acc.addOns + price.addOnsAmount),
          tax: roundCurrency(acc.tax + price.taxAmount),
          total: roundCurrency(acc.total + price.totalAmount),
        };
      },
      { base: 0, addOns: 0, tax: 0, total: 0 },
    );
  }, [cart, vehicles, addOnIds, taxRatePercent, pickupDate, rules, coupon]);

  const handleReset = () => {
    selectCoupon('');
    setCart([]);
    setAddOnIds([]);
    toast.add({ title: 'Rental builder cleared', type: 'info' });
  };

  const handleConfirm = async () => {
    if (submitting) return;
    const customer = customers.find((c) => c.id === customerId) ?? customers[0];
    if (!customer) {
      toast.add({ title: 'Select a customer first', type: 'error' });
      return;
    }
    if (cart.length === 0) {
      toast.add({ title: 'Add at least one vehicle to the rental builder', type: 'error' });
      return;
    }

    const { bookings: existing, settings } = useAppStore.getState();
    if (cart.some((item) => item.days < settings.minimumRentalDays)) {
      toast.add({ title: `Minimum rental is ${settings.minimumRentalDays} days`, type: 'error' });
      return;
    }
    if (
      !pickupDate ||
      cart.some((item) =>
        hasReservation(existing, item.vehicleId, pickupDate, addDays(pickupDate, item.days)),
      )
    ) {
      toast.add({ title: 'Choose available rental dates for all vehicles', type: 'error' });
      return;
    }
    if (
      cart.some((item) => {
        const v = vehicles.find((v) => v.id === item.vehicleId);
        return (
          !v ||
          v.status !== 'Available' ||
          priceForVehicle(v, item.days, addOnIds, taxRatePercent, pickupDate, rules, coupon).error
        );
      })
    ) {
      toast.add({ title: 'Unavailable vehicle or blocked dates', type: 'error' });
      return;
    }
    const items = [];
    for (const item of cart) {
      const vehicle = vehicles.find((v) => v.id === item.vehicleId);
      if (!vehicle) continue;
      const price = priceForVehicle(vehicle, item.days, addOnIds, taxRatePercent, pickupDate, rules, coupon);
      items.push({
        vehicleId: vehicle.id,
        extras: [...addOnIds],
        paymentMethod: 'card',
        payNow: 0,
        expected: price.totalAmount,
        agreedToTerms: true,
        customerId: customer.id,
        assignedStaff: staffMembers[0]?.name,
        search: {
          mode: 'rent',
          unit: price.unit,
          coupon: coupon?.code,
          pickupLocation: 'Miami, FL',
          returnLocation: 'Miami, FL',
          pickupDate,
          returnDate: addDays(pickupDate, item.days),
          pickupTime: '10:00 AM',
          returnTime: '10:00 AM',
        },
      });
    }
    setSubmitting(true);
    const response = await queueAction('booking.pos', { items }).finally(() => setSubmitting(false));
    if (!response) return;
    const created = items.map((item, i) => ({
      id: response.result.ids[i],
      vehicleName: vehicles.find((v) => v.id === item.vehicleId)?.name,
      total: item.expected,
    }));
    const grandTotal = created.reduce((sum, c) => sum + c.total, 0);
    selectCoupon('');
    setCart([]);
    setAddOnIds([]);
    setDrawerOpen(false);
    toast.add({
      title: `Booking${created.length > 1 ? 's' : ''} confirmed · ${formatCurrency(grandTotal)}`,
      description:
        created.length === 1
          ? `${created[0].id} · ${created[0].vehicleName} · ${customer.name} — saved to the shared Nextkeysauto store.`
          : `${created.length} rental agreements created for ${customer.name} — saved to the shared Nextkeysauto store.`,
      type: 'success',
    });
  };

  const builderProps: BuilderProps = {
    coupon,
    selectCoupon,
    vehicles,
    cart,
    customerId,
    pickupDate,
    addOnIds,
    taxRatePercent,
    onCustomerChange: setCustomerId,
    onPickupDateChange: setPickupDate,
    onDaysChange: (vehicleId, days) =>
      setCart((prev) =>
        prev.map((item) =>
          item.vehicleId === vehicleId ? { ...item, days: Math.max(1, Math.min(30, days)) } : item,
        ),
      ),
    onRemove: (vehicleId) => setCart((prev) => prev.filter((item) => item.vehicleId !== vehicleId)),
    onToggleAddOn: (id) =>
      setAddOnIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id])),
    onReset: handleReset,
    onConfirm: handleConfirm,
  };

  const categories = [ALL, ...CATEGORIES.slice(1)];

  return (
    <div className="@container flex h-[calc(100dvh-6.5rem)] min-h-[620px] flex-col gap-4">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-medium tracking-tight md:text-3xl">Fleet &amp; Rental Counter</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Walk-in bookings · fleet synced live with the CMS · Miami Intl Airport counter
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href="/cms" prefetch={false} />}
          >
            <History data-icon="inline-start" /> Edit Fleet in CMS
          </Button>
          <Badge variant="secondary" className="h-7 rounded-lg px-2.5 text-xs">
            {vehicles.length} vehicles live
          </Badge>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-rows-1 gap-5 @4xl:grid-cols-[minmax(0,2fr)_minmax(21rem,1fr)]">
        <section aria-label="Fleet catalog" className="@container flex min-h-0 min-w-0 flex-col gap-4">
          <div className="flex items-center gap-2">
            <InputGroup className="h-7">
              <InputGroupInput
                role="searchbox"
                enterKeyHint="search"
                spellCheck={false}
                aria-label="Search vehicles, plates or categories"
                placeholder="Search vehicles, plate or category…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <InputGroupAddon>
                <Search />
              </InputGroupAddon>
              {query && (
                <InputGroupAddon align="inline-end">
                  <InputGroupButton size="icon-xs" aria-label="Clear search" onClick={() => setQuery('')}>
                    <X />
                  </InputGroupButton>
                </InputGroupAddon>
              )}
            </InputGroup>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="-ml-1 min-w-0 overflow-x-auto p-1">
              <ToggleGroup
                variant="outline"
                size="sm"
                aria-label="Vehicle category"
                value={[category]}
                onValueChange={([value]) => value && setCategory(value)}
              >
                {categories.map((name) => (
                  <ToggleGroupItem key={name} value={name} className="pr-1">
                    {name}
                    <Badge
                      variant={category === name ? 'default' : 'secondary'}
                      className="group-hover/toggle:data-[variant=secondary]:border-input rounded-sm px-1.5"
                    >
                      {grouped[name]?.length ?? 0}
                    </Badge>
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
          </div>

          {visible.length === 0 && (
            <Empty>
              <EmptyHeader>
                <EmptyTitle>No matching vehicles</EmptyTitle>
              </EmptyHeader>
              <Button
                variant="outline"
                onClick={() => {
                  setQuery('');
                  setCategory(ALL);
                }}
              >
                Clear filters
              </Button>
            </Empty>
          )}

          <div className="grid min-h-0 flex-1 grid-cols-1 content-start gap-3 overflow-y-auto pr-1 pb-2 @xl:grid-cols-2 @5xl:grid-cols-3">
            {visible.map((vehicle) => {
              const added = inCart(vehicle.id);
              return (
                <Item
                  key={vehicle.id}
                  variant="outline"
                  className="flex-col flex-nowrap items-stretch rounded-xl p-2.5"
                >
                  <div className="relative aspect-5/4 w-full shrink-0 overflow-hidden rounded-lg bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={vehicle.image}
                      alt={`${vehicle.year} ${vehicle.name}`}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-2 left-2">
                      <Badge
                        variant="outline"
                        className={cn(
                          'rounded-full border px-2 py-0.5 font-semibold backdrop-blur',
                          vehicle.status === 'Available' && 'border-emerald-300/50 bg-emerald-600 text-white',
                          vehicle.status === 'Rented' && 'border-blue-300/50 bg-blue-600 text-white',
                          vehicle.status === 'Maintenance' &&
                            'border-amber-300/50 bg-amber-400 text-slate-950',
                        )}
                      >
                        {vehicle.status}
                      </Badge>
                    </span>
                    <Badge
                      variant="outline"
                      className="bg-background/95 absolute top-2 right-2 rounded-sm backdrop-blur"
                    >
                      {vehicle.category}
                    </Badge>
                    <span className="text-foreground absolute right-2 bottom-2 rounded-md bg-background/90 px-2 py-0.5 text-xs font-semibold tabular-nums backdrop-blur">
                      {formatCurrency(vehicle.pricePerDay, false)}/day
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-medium tracking-tight">
                      {vehicle.year} {vehicle.name}
                    </h3>
                    <p className="text-muted-foreground truncate text-xs">
                      {vehicle.subtitle} · {vehicle.plate} · {vehicle.seats} seats · {vehicle.fuel}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      ★ {vehicle.rating.toFixed(1)} ({vehicle.reviews}) ·{' '}
                      {formatCurrency(vehicle.weeklyPrice, false)}/wk
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="text-xs font-medium tabular-nums">
                      {formatCurrency(vehicle.pricePerDay)}{' '}
                      <span className="text-muted-foreground">/ day</span>
                    </span>
                    {added ? (
                      <Button variant="secondary" size="sm" disabled>
                        In builder
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={vehicle.status !== 'Available'}
                        aria-label={`Add ${vehicle.name} to rental builder`}
                        onClick={() => addToCart(vehicle)}
                      >
                        <Plus data-icon="inline-start" /> Add
                      </Button>
                    )}
                  </div>
                </Item>
              );
            })}
          </div>
        </section>

        <div className="hidden min-h-0 @4xl:grid">
          <RentalBuilder {...builderProps} />
        </div>
      </div>

      <Drawer showSwipeHandle open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DrawerTrigger
          render={
            <Button className="sticky bottom-2 self-center shadow-lg @4xl:hidden">
              <ShoppingBag data-icon="inline-start" /> View rental builder ·{' '}
              {formatCurrency(summaryTotals.total)}
            </Button>
          }
        />
        <DrawerContent className="px-3 pt-1 pb-[max(0.75rem,env(safe-area-inset-bottom))] tabular-nums">
          <DrawerHeader className="sr-only">
            <DrawerTitle>Active Rental Builder</DrawerTitle>
            <DrawerDescription>
              Select customer and rental days, add extras and confirm the booking.
            </DrawerDescription>
          </DrawerHeader>
          <DrawerClose
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                className="absolute top-1 right-2"
                aria-label="Close rental builder"
              />
            }
          >
            <X />
          </DrawerClose>
          <div className="mt-3 flex min-h-0 max-h-[78vh] flex-col overflow-hidden">
            <RentalBuilder {...builderProps} />
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
