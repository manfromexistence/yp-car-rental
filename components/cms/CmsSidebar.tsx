"use client";

import * as React from "react";
import {
  Award,
  Car,
  ChevronDown,
  DollarSign,
  Download,
  FileText,
  Globe,
  HelpCircle,
  KeyRound,
  Layers,
  LayoutGrid,
  MapPin,
  Menu,
  MessageSquare,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import {
  useCmsStore,
  type CmsBentoCard,
  type CmsBrandItem,
  type CmsCounter,
  type CmsFaqItem,
  type CmsFleetVehicle,
  type CmsHowItWorksCard,
  type CmsLocationItem,
  type CmsPillar,
  type CmsPricingPlan,
  type CmsRolePoint,
  type CmsService,
  type CmsTabItem,
  type CmsTestimonial,
  type ListSection,
} from "@/store/cms-store";
import { cn } from "@/lib/utils";
import {
  AddButton,
  ColorInput,
  EditorGroup,
  Field,
  IconBtn,
  ImagePicker,
  ItemCard,
  LinesInput,
  NumberInput,
  SelectInput,
  TextArea,
  TextInput,
  Toggle,
} from "./cms-controls";
import { Eye, EyeOff, Trash2 } from "lucide-react";

export const CMS_SECTIONS: Array<{
  id: string;
  label: string;
  icon: LucideIcon;
}> = [
  { id: "global", label: "Global / Brand", icon: Globe },
  { id: "hero", label: "Hero", icon: Sparkles },
  { id: "quick-search", label: "Quick Search", icon: Search },
  { id: "navbar", label: "Navbar", icon: Menu },
  { id: "fleet", label: "Fleet", icon: Car },
  { id: "locations", label: "Pickup locations", icon: MapPin },
  { id: "faq", label: "FAQ", icon: HelpCircle },
  { id: "footer", label: "Footer Links", icon: FileText },
];

const SERVICE_ICON_OPTIONS = [
  { value: "plane", label: "Plane / Airport" },
  { value: "driver", label: "Driver / Chauffeur" },
  { value: "shield", label: "Shield / Insurance" },
  { value: "support", label: "Lifebuoy / Support" },
  { value: "gps", label: "Radar / GPS" },
  { value: "wifi", label: "Wi-Fi" },
  { value: "car", label: "Car" },
  { value: "pin", label: "Map pin" },
];

const SPEC_ICON_OPTIONS = [
  { value: "key", label: "Key" },
  { value: "radar", label: "Radar" },
  { value: "wallet", label: "Wallet" },
  { value: "layers", label: "Layers" },
  { value: "shield", label: "Shield" },
  { value: "car", label: "Car" },
];

const LOCATION_ICON_OPTIONS = [
  { value: "plane", label: "Plane" },
  { value: "ship", label: "Ship" },
  { value: "building", label: "Building" },
  { value: "waves", label: "Waves" },
  { value: "landmark", label: "Landmark" },
  { value: "pin", label: "Map pin" },
];

const CATEGORY_OPTIONS = [
  { value: "SUV", label: "SUV" },
  { value: "Sedan", label: "Sedan" },
  { value: "Luxury", label: "Luxury" },
  { value: "Truck", label: "Truck" },
];

const VEHICLE_STATUS_OPTIONS = [
  { value: "Available", label: "Available" },
  { value: "Rented", label: "Rented" },
  { value: "Maintenance", label: "Maintenance" },
];

/* -------------------------------------------------------------------------- */
/*  Generic list manager                                                      */
/* -------------------------------------------------------------------------- */

function ListManager({
  section,
  items,
  getTitle,
  getSubtitle,
  addDefaults,
  addLabel,
  renderFields,
}: {
  section: ListSection;
  items: Array<Record<string, any>>;
  getTitle: (item: any) => string;
  getSubtitle?: (item: any) => string;
  addDefaults: Record<string, unknown>;
  addLabel: string;
  renderFields: (
    item: any,
    update: (patch: Record<string, unknown>) => void
  ) => React.ReactNode;
}) {
  const addListItem = useCmsStore((s) => s.addListItem);
  const updateListItem = useCmsStore((s) => s.updateListItem);
  const removeListItem = useCmsStore((s) => s.removeListItem);
  const moveListItem = useCmsStore((s) => s.moveListItem);
  const [openId, setOpenId] = React.useState<string | null>(null);

  const handleAdd = () => {
    const id = addListItem(section, addDefaults);
    setOpenId(id);
  };

  return (
    <div className="space-y-1.5">
      {items.map((item, index) => (
        <ItemCard
          key={item.id}
          title={getTitle(item)}
          subtitle={getSubtitle?.(item)}
          visible={item.visible !== false}
          open={openId === item.id}
          onToggle={() => setOpenId(openId === item.id ? null : item.id)}
          onToggleVisible={() =>
            updateListItem(section, item.id, { visible: item.visible === false })
          }
          onMoveUp={() => moveListItem(section, item.id, "up")}
          onMoveDown={() => moveListItem(section, item.id, "down")}
          onRemove={() => removeListItem(section, item.id)}
          disableMoveUp={index === 0}
          disableMoveDown={index === items.length - 1}
        >
          {renderFields(item, (patch) => updateListItem(section, item.id, patch))}
        </ItemCard>
      ))}
      <AddButton label={addLabel} onClick={handleAdd} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Section editors                                                           */
/* -------------------------------------------------------------------------- */

function GlobalEditor() {
  const brand = useCmsStore((s) => s.data.brand);
  const updateSection = useCmsStore((s) => s.updateSection);
  const patch = (p: Record<string, unknown>) => updateSection("brand", p);
  return (
    <>
      <EditorGroup title="Brand Identity">
        <div className="grid grid-cols-2 gap-2">
          <TextInput label="Logo mark" value={brand.logoText} onChange={(v) => patch({ logoText: v })} />
          <TextInput label="Logo name" value={brand.name} onChange={(v) => patch({ name: v })} />
        </div>
        <TextInput label="Tagline" value={brand.tagline} onChange={(v) => patch({ tagline: v })} />
        <ColorInput label="Primary accent color" value={brand.accentColor} onChange={(v) => patch({ accentColor: v })} />
      </EditorGroup>
      <EditorGroup title="Miami Contact">
        <TextInput label="Phone" value={brand.phone} onChange={(v) => patch({ phone: v })} />
        <TextInput label="Address" value={brand.address} onChange={(v) => patch({ address: v })} />
      </EditorGroup>
    </>
  );
}

function HeroEditor() {
  const hero = useCmsStore((s) => s.data.hero);
  const updateSection = useCmsStore((s) => s.updateSection);
  const patch = (p: Record<string, unknown>) => updateSection("hero", p);
  return (
    <>
      <EditorGroup title="Hero Copy">
        <TextInput label="Badge" value={hero.badge} onChange={(v) => patch({ badge: v })} />
        <TextArea label="Headline" value={hero.headline} onChange={(v) => patch({ headline: v })} rows={3} />
        <TextArea label="Subheadline" value={hero.subheadline} onChange={(v) => patch({ subheadline: v })} rows={3} />
      </EditorGroup>
      <EditorGroup title="Primary & Secondary CTA">
        <div className="grid grid-cols-2 gap-2">
          <TextInput label="Primary CTA" value={hero.primaryCta} onChange={(v) => patch({ primaryCta: v })} />
          <TextInput label="Primary link" value={hero.primaryCtaHref} onChange={(v) => patch({ primaryCtaHref: v })} />
          <TextInput label="Secondary CTA" value={hero.secondaryCta} onChange={(v) => patch({ secondaryCta: v })} />
          <TextInput label="Secondary link" value={hero.secondaryCtaHref} onChange={(v) => patch({ secondaryCtaHref: v })} />
        </div>
      </EditorGroup>
      <EditorGroup title="Hero Image">
        <ImagePicker label="Background image" value={hero.image} onChange={(v) => patch({ image: v })} />
      </EditorGroup>
    </>
  );
}

function QuickSearchEditor() {
  const qs = useCmsStore((s) => s.data.quickSearch);
  const updateSection = useCmsStore((s) => s.updateSection);
  const patch = (p: Record<string, unknown>) => updateSection("quickSearch", p);
  return (
    <>
      <EditorGroup title="Mode Tabs">
        <div className="grid grid-cols-2 gap-2">
          <TextInput label="Rent tab label" value={qs.rentLabel} onChange={(v) => patch({ rentLabel: v })} />
          <TextInput label="Airport tab label" value={qs.airportLabel} onChange={(v) => patch({ airportLabel: v })} />
        </div>
        <TextInput label="Airport pickup location" value={qs.airportLocation} onChange={(v) => patch({ airportLocation: v })} />
      </EditorGroup>
      <EditorGroup title="Booking Fields">
        <TextInput label="Location label" value={qs.pickupLabel} onChange={(v) => patch({ pickupLabel: v })} />
        <TextInput label="Default pickup location" value={qs.pickupLocation} onChange={(v) => patch({ pickupLocation: v })} />
        <div className="grid grid-cols-2 gap-2">
          <TextInput label="Pickup date label" value={qs.pickupDateLabel} onChange={(v) => patch({ pickupDateLabel: v })} />
          <TextInput label="Pickup date" value={qs.pickupDate} onChange={(v) => patch({ pickupDate: v })} />
          <TextInput label="Return date label" value={qs.returnDateLabel} onChange={(v) => patch({ returnDateLabel: v })} />
          <TextInput label="Return date" value={qs.returnDate} onChange={(v) => patch({ returnDate: v })} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <TextInput label="Class label" value={qs.classLabel} onChange={(v) => patch({ classLabel: v })} />
          <SelectInput
            label="Default vehicle class"
            value={qs.vehicleClass}
            onChange={(v) => patch({ vehicleClass: v })}
            options={[
              { value: "All", label: "All" },
              ...CATEGORY_OPTIONS,
            ]}
          />
        </div>
        <TextInput label="Search CTA label" value={qs.ctaLabel} onChange={(v) => patch({ ctaLabel: v })} />
      </EditorGroup>
    </>
  );
}

function NavbarEditor() {
  const navbar = useCmsStore((s) => s.data.navbar);
  const updateSection = useCmsStore((s) => s.updateSection);
  return (
    <>
      <EditorGroup title="Navigation Links">
        <ListManager
          section="navbar"
          items={navbar.links as any[]}
          getTitle={(item) => item.label || "Link"}
          getSubtitle={(item) => item.href}
          addDefaults={{ label: "New Link", href: "#", visible: true }}
          addLabel="Add navigation link"
          renderFields={(item, update) => (
            <>
              <TextInput label="Label" value={item.label} onChange={(v) => update({ label: v })} />
              <TextInput label="Href" value={item.href} onChange={(v) => update({ href: v })} />
            </>
          )}
        />
      </EditorGroup>
      <EditorGroup title="Header Buttons">
        <div className="grid grid-cols-2 gap-2">
          <TextInput label="Open App label" value={navbar.openAppLabel} onChange={(v) => updateSection("navbar", { openAppLabel: v })} />
          <TextInput label="Open App link" value={navbar.openAppHref} onChange={(v) => updateSection("navbar", { openAppHref: v })} />
          <TextInput label="Admin label" value={navbar.adminLabel} onChange={(v) => updateSection("navbar", { adminLabel: v })} />
          <TextInput label="Admin link" value={navbar.adminHref} onChange={(v) => updateSection("navbar", { adminHref: v })} />
        </div>
      </EditorGroup>
    </>
  );
}

function BrandsEditor() {
  const brands = useCmsStore((s) => s.data.brands);
  const updateSection = useCmsStore((s) => s.updateSection);
  return (
    <>
      <TextArea label="Brand strip heading" value={brands.heading} onChange={(v) => updateSection("brands", { heading: v })} rows={3} />
      <ListManager
        section="brands"
        items={brands.items as any[]}
        getTitle={(item: CmsBrandItem) => item.label}
        addDefaults={{ label: "NEW BRAND", visible: true }}
        addLabel="Add brand wordmark"
        renderFields={(item, update) => (
          <TextInput label="Wordmark" value={item.label} onChange={(v) => update({ label: v })} />
        )}
      />
    </>
  );
}

function MetricsEditor() {
  const metrics = useCmsStore((s) => s.data.metrics);
  const updateSection = useCmsStore((s) => s.updateSection);
  return (
    <>
      <TextInput label="Label" value={metrics.label} onChange={(v) => updateSection("metrics", { label: v })} />
      <TextArea label="Heading" value={metrics.heading} onChange={(v) => updateSection("metrics", { heading: v })} rows={2} />
      <TextArea label="Description" value={metrics.description} onChange={(v) => updateSection("metrics", { description: v })} rows={3} />
      <ImagePicker label="Section image" value={metrics.image} onChange={(v) => updateSection("metrics", { image: v })} />
      <EditorGroup title="Counters">
        <ListManager
          section="metrics"
          items={metrics.counters as any[]}
          getTitle={(item: CmsCounter) => `${item.value} · ${item.label}`}
          addDefaults={{ value: "24/7", label: "New metric", visible: true }}
          addLabel="Add counter"
          renderFields={(item: CmsCounter, update) => (
            <>
              <TextInput label="Value" value={item.value} onChange={(v) => update({ value: v })} />
              <TextInput label="Label" value={item.label} onChange={(v) => update({ label: v })} />
            </>
          )}
        />
      </EditorGroup>
    </>
  );
}

function FleetEditor() {
  const fleet = useCmsStore((s) => s.data.fleet);
  const updateSection = useCmsStore((s) => s.updateSection);
  return (
    <>
      <EditorGroup title="Section Header">
        <TextInput label="Label" value={fleet.label} onChange={(v) => updateSection("fleet", { label: v })} />
        <TextArea label="Heading" value={fleet.heading} onChange={(v) => updateSection("fleet", { heading: v })} rows={2} />
        <TextArea label="Description" value={fleet.description} onChange={(v) => updateSection("fleet", { description: v })} rows={3} />
        <div className="grid grid-cols-2 gap-2">
          <TextInput label="CTA label" value={fleet.ctaLabel} onChange={(v) => updateSection("fleet", { ctaLabel: v })} />
          <TextInput label="CTA link" value={fleet.ctaHref} onChange={(v) => updateSection("fleet", { ctaHref: v })} />
        </div>
      </EditorGroup>
      <EditorGroup title={`Vehicles (${fleet.vehicles.length})`}>
        <ListManager
          section="fleet"
          items={fleet.vehicles as any[]}
          getTitle={(item: CmsFleetVehicle) => `${item.name} · $${item.pricePerDay}/day`}
          getSubtitle={(item: CmsFleetVehicle) => `${item.category} · ${item.status}`}
          addDefaults={{
            name: "New Vehicle",
            subtitle: "or similar",
            category: "SUV",
            year: 2026,
            pricePerDay: 79,
            weeklyPrice: 499,
            rating: 4.8,
            reviews: 12,
            seats: 5,
            transmission: "Auto",
            fuel: "Gas",
            mpg: 26,
            image: "/images/nissan-altima.jpg",
            status: "Available",
            plate: "FL-YP0000",
            visible: true,
          }}
          addLabel="Add vehicle + deploy to POS"
          renderFields={(item: CmsFleetVehicle, update) => (
            <>
              <div className="grid grid-cols-2 gap-2">
                <TextInput label="Name" value={item.name} onChange={(v) => update({ name: v })} />
                <TextInput label="Subtitle" value={item.subtitle} onChange={(v) => update({ subtitle: v })} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <SelectInput label="Category" value={item.category} onChange={(v) => update({ category: v })} options={CATEGORY_OPTIONS} />
                <SelectInput label="Status" value={item.status} onChange={(v) => update({ status: v })} options={VEHICLE_STATUS_OPTIONS} />
                <NumberInput label="Price / day ($)" value={item.pricePerDay} step={1} min={0} onChange={(v) => update({ pricePerDay: v })} />
                <NumberInput label="Weekly price ($)" value={item.weeklyPrice} step={10} min={0} onChange={(v) => update({ weeklyPrice: v })} />
                <NumberInput label="Year" value={item.year} onChange={(v) => update({ year: v })} />
                <TextInput label="Plate" value={item.plate} onChange={(v) => update({ plate: v })} />
                <NumberInput label="Seats" value={item.seats} onChange={(v) => update({ seats: v })} />
                <TextInput label="Transmission" value={item.transmission} onChange={(v) => update({ transmission: v })} />
                <TextInput label="Fuel" value={item.fuel} onChange={(v) => update({ fuel: v })} />
                <NumberInput label="MPG" value={item.mpg} onChange={(v) => update({ mpg: v })} />
                <NumberInput label="Rating" value={item.rating} step={0.1} min={0} max={5} onChange={(v) => update({ rating: v })} />
                <NumberInput label="Reviews" value={item.reviews} onChange={(v) => update({ reviews: v })} />
              </div>
              <ImagePicker label="Vehicle photo" value={item.image} onChange={(v) => update({ image: v })} />
            </>
          )}
        />
      </EditorGroup>
    </>
  );
}

function ServicesEditor() {
  const services = useCmsStore((s) => s.data.services);
  const updateSection = useCmsStore((s) => s.updateSection);
  return (
    <>
      <EditorGroup title="Section Header">
        <TextInput label="Label" value={services.label} onChange={(v) => updateSection("services", { label: v })} />
        <TextArea label="Heading" value={services.heading} onChange={(v) => updateSection("services", { heading: v })} rows={2} />
        <TextArea label="Description" value={services.description} onChange={(v) => updateSection("services", { description: v })} rows={3} />
      </EditorGroup>
      <EditorGroup title={`Services & Add-ons (${services.items.length})`}>
        <ListManager
          section="services"
          items={services.items as any[]}
          getTitle={(item: CmsService) => item.title}
          getSubtitle={(item: CmsService) => item.price || item.description}
          addDefaults={{
            icon: "plane",
            title: "New Service",
            description: "Describe this Miami add-on…",
            price: "From $19",
            visible: true,
          }}
          addLabel="Add service"
          renderFields={(item: CmsService, update) => (
            <>
              <TextInput label="Title" value={item.title} onChange={(v) => update({ title: v })} />
              <SelectInput label="Icon" value={item.icon} onChange={(v) => update({ icon: v })} options={SERVICE_ICON_OPTIONS} />
              <TextArea label="Description" value={item.description} onChange={(v) => update({ description: v })} rows={3} />
              <TextInput label="Price / note" value={item.price} onChange={(v) => update({ price: v })} />
            </>
          )}
        />
      </EditorGroup>
    </>
  );
}

function HowItWorksEditor() {
  const data = useCmsStore((s) => s.data.howItWorks);
  const updateSection = useCmsStore((s) => s.updateSection);
  return (
    <>
      <TextInput label="Label" value={data.label} onChange={(v) => updateSection("howItWorks", { label: v })} />
      <TextArea label="Heading" value={data.heading} onChange={(v) => updateSection("howItWorks", { heading: v })} rows={2} />
      <TextArea label="Description" value={data.description} onChange={(v) => updateSection("howItWorks", { description: v })} rows={3} />
      <div className="grid grid-cols-2 gap-2">
        <TextInput label="CTA label" value={data.ctaLabel} onChange={(v) => updateSection("howItWorks", { ctaLabel: v })} />
        <TextInput label="CTA link" value={data.ctaHref} onChange={(v) => updateSection("howItWorks", { ctaHref: v })} />
      </div>
      <ListManager
        section="howItWorks"
        items={data.cards as any[]}
        getTitle={(item: CmsHowItWorksCard) => item.title}
        addDefaults={{
          kicker: "NEW FEATURE",
          title: "New Feature Card",
          body: "Describe this YP platform feature…",
          image: "/images/bmw-x5.jpg",
          badge: "Feature badge",
          visible: true,
        }}
        addLabel="Add how-it-works card"
        renderFields={(item: CmsHowItWorksCard, update) => (
          <>
            <TextInput label="Kicker" value={item.kicker} onChange={(v) => update({ kicker: v })} />
            <TextInput label="Title" value={item.title} onChange={(v) => update({ title: v })} />
            <TextArea label="Body" value={item.body} onChange={(v) => update({ body: v })} rows={3} />
            <TextInput label="Badge" value={item.badge} onChange={(v) => update({ badge: v })} />
            <ImagePicker value={item.image} onChange={(v) => update({ image: v })} />
          </>
        )}
      />
    </>
  );
}

function TabsEditor() {
  const data = useCmsStore((s) => s.data.tabs);
  const updateSection = useCmsStore((s) => s.updateSection);
  return (
    <>
      <TextInput label="Label" value={data.label} onChange={(v) => updateSection("tabs", { label: v })} />
      <TextArea label="Heading" value={data.heading} onChange={(v) => updateSection("tabs", { heading: v })} rows={2} />
      <TextArea label="Description" value={data.description} onChange={(v) => updateSection("tabs", { description: v })} rows={3} />
      <ListManager
        section="tabs"
        items={data.items as any[]}
        getTitle={(item: CmsTabItem) => item.title}
        addDefaults={{
          icon: "key",
          title: "New Tab",
          description: "Describe this feature…",
          image: "/images/jeep-grand-cherokee.jpg",
          floatLabel: "Highlight",
          floatValue: "60 seconds",
          visible: true,
        }}
        addLabel="Add feature tab"
        renderFields={(item: CmsTabItem, update) => (
          <>
            <TextInput label="Title" value={item.title} onChange={(v) => update({ title: v })} />
            <SelectInput label="Icon" value={item.icon} onChange={(v) => update({ icon: v })} options={SPEC_ICON_OPTIONS} />
            <TextArea label="Description" value={item.description} onChange={(v) => update({ description: v })} rows={3} />
            <div className="grid grid-cols-2 gap-2">
              <TextInput label="Float label" value={item.floatLabel} onChange={(v) => update({ floatLabel: v })} />
              <TextInput label="Float value" value={item.floatValue} onChange={(v) => update({ floatValue: v })} />
            </div>
            <ImagePicker value={item.image} onChange={(v) => update({ image: v })} />
          </>
        )}
      />
    </>
  );
}

function BentoEditor() {
  const data = useCmsStore((s) => s.data.bento);
  const updateSection = useCmsStore((s) => s.updateSection);
  return (
    <>
      <TextInput label="Label" value={data.label} onChange={(v) => updateSection("bento", { label: v })} />
      <TextArea label="Heading" value={data.heading} onChange={(v) => updateSection("bento", { heading: v })} rows={2} />
      <TextArea label="Description" value={data.description} onChange={(v) => updateSection("bento", { description: v })} rows={3} />
      <ListManager
        section="bento"
        items={data.cards as any[]}
        getTitle={(item: CmsBentoCard) => item.title}
        addDefaults={{
          title: "New Bento Card",
          body: "Describe this YP feature…",
          image: "/images/toyota-camry.jpg",
          ctaLabel: "Explore Fleet",
          ctaHref: "#fleet",
          visible: true,
        }}
        addLabel="Add bento card"
        renderFields={(item: CmsBentoCard, update) => (
          <>
            <TextInput label="Title" value={item.title} onChange={(v) => update({ title: v })} />
            <TextArea label="Body" value={item.body} onChange={(v) => update({ body: v })} rows={3} />
            <div className="grid grid-cols-2 gap-2">
              <TextInput label="CTA label" value={item.ctaLabel} onChange={(v) => update({ ctaLabel: v })} />
              <TextInput label="CTA link" value={item.ctaHref} onChange={(v) => update({ ctaHref: v })} />
            </div>
            <ImagePicker value={item.image} onChange={(v) => update({ image: v })} />
            <div className="grid grid-cols-2 gap-2">
              <TextInput label="Stat A value" value={item.statAValue ?? ""} onChange={(v) => update({ statAValue: v })} />
              <TextInput label="Stat A label" value={item.statALabel ?? ""} onChange={(v) => update({ statALabel: v })} />
              <TextInput label="Stat B value" value={item.statBValue ?? ""} onChange={(v) => update({ statBValue: v })} />
              <TextInput label="Stat B label" value={item.statBLabel ?? ""} onChange={(v) => update({ statBLabel: v })} />
            </div>
            <TextInput label="Floating card title" value={item.floatTitle ?? ""} onChange={(v) => update({ floatTitle: v })} />
            <TextInput label="Floating card body" value={item.floatBody ?? ""} onChange={(v) => update({ floatBody: v })} />
            <LinesInput label="Bullet list" value={item.bullets ?? []} onChange={(v) => update({ bullets: v })} />
          </>
        )}
      />
    </>
  );
}

function PillarsEditor() {
  const data = useCmsStore((s) => s.data.pillars);
  const updateSection = useCmsStore((s) => s.updateSection);
  return (
    <>
      <TextInput label="Label" value={data.label} onChange={(v) => updateSection("pillars", { label: v })} />
      <TextArea label="Heading" value={data.heading} onChange={(v) => updateSection("pillars", { heading: v })} rows={2} />
      <TextArea label="Description" value={data.description} onChange={(v) => updateSection("pillars", { description: v })} rows={3} />
      <ListManager
        section="pillars"
        items={data.items as any[]}
        getTitle={(item: CmsPillar) => item.title}
        addDefaults={{ icon: "key", title: "New Pillar", body: "Describe this promise…", visible: true }}
        addLabel="Add pillar"
        renderFields={(item: CmsPillar, update) => (
          <>
            <TextInput label="Title" value={item.title} onChange={(v) => update({ title: v })} />
            <SelectInput label="Icon" value={item.icon} onChange={(v) => update({ icon: v })} options={SPEC_ICON_OPTIONS} />
            <TextArea label="Body" value={item.body} onChange={(v) => update({ body: v })} rows={3} />
          </>
        )}
      />
    </>
  );
}

function RolesEditor() {
  const data = useCmsStore((s) => s.data.roles);
  const updateSection = useCmsStore((s) => s.updateSection);
  return (
    <>
      <TextInput label="Label" value={data.label} onChange={(v) => updateSection("roles", { label: v })} />
      <TextArea label="Heading" value={data.heading} onChange={(v) => updateSection("roles", { heading: v })} rows={2} />
      <TextArea label="Description" value={data.description} onChange={(v) => updateSection("roles", { description: v })} rows={3} />
      <ListManager
        section="roles"
        items={data.items as any[]}
        getTitle={(item: CmsRolePoint) => item.title}
        addDefaults={{ title: "New App Role", body: "Describe what this role can do…", visible: true }}
        addLabel="Add orbit point (max 6 shown)"
        renderFields={(item: CmsRolePoint, update) => (
          <>
            <TextInput label="Title" value={item.title} onChange={(v) => update({ title: v })} />
            <TextInput label="Body" value={item.body} onChange={(v) => update({ body: v })} />
          </>
        )}
      />
    </>
  );
}

function LocationsEditor() {
  const data = useCmsStore((s) => s.data.locations);
  const updateSection = useCmsStore((s) => s.updateSection);
  return (
    <>
      <TextInput label="Label" value={data.label} onChange={(v) => updateSection("locations", { label: v })} />
      <TextArea label="Heading" value={data.heading} onChange={(v) => updateSection("locations", { heading: v })} rows={2} />
      <TextArea label="Description" value={data.description} onChange={(v) => updateSection("locations", { description: v })} rows={3} />
      <TextInput label="Footer note" value={data.note} onChange={(v) => updateSection("locations", { note: v })} />
      <ListManager
        section="locations"
        items={data.items as any[]}
        getTitle={(item: CmsLocationItem) => item.label}
        addDefaults={{ label: "New Miami Location", icon: "pin", visible: true }}
        addLabel="Add pickup location"
        renderFields={(item: CmsLocationItem, update) => (
          <>
            <TextInput label="Location label" value={item.label} onChange={(v) => update({ label: v })} />
            <SelectInput label="Icon" value={item.icon} onChange={(v) => update({ icon: v })} options={LOCATION_ICON_OPTIONS} />
          </>
        )}
      />
    </>
  );
}

function PricingEditor() {
  const data = useCmsStore((s) => s.data.pricing);
  const updateSection = useCmsStore((s) => s.updateSection);
  return (
    <>
      <TextInput label="Label" value={data.label} onChange={(v) => updateSection("pricing", { label: v })} />
      <TextArea label="Heading" value={data.heading} onChange={(v) => updateSection("pricing", { heading: v })} rows={2} />
      <TextArea label="Description" value={data.description} onChange={(v) => updateSection("pricing", { description: v })} rows={3} />
      <ListManager
        section="pricing"
        items={data.plans as any[]}
        getTitle={(item: CmsPricingPlan) => `${item.name} · ${item.cycle}`}
        getSubtitle={(item: CmsPricingPlan) => `${item.price} ${item.unit}`}
        addDefaults={{
          cycle: "weekly",
          name: "New Plan",
          subtitle: "Short plan description.",
          price: "$ 199 USD",
          unit: "per week",
          features: ["Feature one", "Feature two"],
          ctaLabel: "Book Now",
          featured: false,
          badge: "",
          visible: true,
        }}
        addLabel="Add pricing plan"
        renderFields={(item: CmsPricingPlan, update) => (
          <>
            <div className="grid grid-cols-2 gap-2">
              <TextInput label="Plan name" value={item.name} onChange={(v) => update({ name: v })} />
              <SelectInput
                label="Cycle"
                value={item.cycle}
                onChange={(v) => update({ cycle: v })}
                options={[
                  { value: "weekly", label: "Weekly" },
                  { value: "daily", label: "Daily" },
                ]}
              />
            </div>
            <TextInput label="Subtitle" value={item.subtitle} onChange={(v) => update({ subtitle: v })} />
            <div className="grid grid-cols-2 gap-2">
              <TextInput label="Price" value={item.price} onChange={(v) => update({ price: v })} />
              <TextInput label="Unit" value={item.unit} onChange={(v) => update({ unit: v })} />
              <TextInput label="CTA label" value={item.ctaLabel} onChange={(v) => update({ ctaLabel: v })} />
              <TextInput label="Badge" value={item.badge} onChange={(v) => update({ badge: v })} />
            </div>
            <LinesInput label="Features" value={item.features ?? []} onChange={(v) => update({ features: v })} rows={5} />
            <Toggle label="Featured (dark card)" checked={Boolean(item.featured)} onChange={(v) => update({ featured: v })} />
          </>
        )}
      />
    </>
  );
}

function TestimonialsEditor() {
  const data = useCmsStore((s) => s.data.testimonials);
  const updateSection = useCmsStore((s) => s.updateSection);
  return (
    <>
      <TextInput label="Label" value={data.label} onChange={(v) => updateSection("testimonials", { label: v })} />
      <TextInput label="Heading" value={data.heading} onChange={(v) => updateSection("testimonials", { heading: v })} />
      <ListManager
        section="testimonials"
        items={data.items as any[]}
        getTitle={(item: CmsTestimonial) => `${item.name} (${item.initials})`}
        addDefaults={{
          quote: "Share the customer's Miami rental experience…",
          name: "New Customer",
          role: "Miami, FL",
          initials: "NC",
          avatar: "blue",
          visible: true,
        }}
        addLabel="Add testimonial"
        renderFields={(item: CmsTestimonial, update) => (
          <>
            <TextArea label="Quote" value={item.quote} onChange={(v) => update({ quote: v })} rows={4} />
            <div className="grid grid-cols-2 gap-2">
              <TextInput label="Name" value={item.name} onChange={(v) => update({ name: v })} />
              <TextInput label="Role / location" value={item.role} onChange={(v) => update({ role: v })} />
              <TextInput label="Initials" value={item.initials} onChange={(v) => update({ initials: v })} />
              <SelectInput
                label="Avatar color"
                value={item.avatar}
                onChange={(v) => update({ avatar: v })}
                options={[
                  { value: "blue", label: "Blue" },
                  { value: "amber", label: "Amber" },
                  { value: "sky", label: "Sky" },
                ]}
              />
            </div>
          </>
        )}
      />
    </>
  );
}

function FaqEditor() {
  const data = useCmsStore((s) => s.data.faq);
  const updateSection = useCmsStore((s) => s.updateSection);
  return (
    <>
      <TextInput label="Label" value={data.label} onChange={(v) => updateSection("faq", { label: v })} />
      <TextArea label="Heading" value={data.heading} onChange={(v) => updateSection("faq", { heading: v })} rows={2} />
      <TextArea label="Description" value={data.description} onChange={(v) => updateSection("faq", { description: v })} rows={3} />
      <ListManager
        section="faq"
        items={data.items as any[]}
        getTitle={(item: CmsFaqItem) => item.question}
        addDefaults={{
          question: "New frequently asked question?",
          answer: "Write a clear, helpful answer here.",
          visible: true,
        }}
        addLabel="Add FAQ item"
        renderFields={(item: CmsFaqItem, update) => (
          <>
            <TextInput label="Question" value={item.question} onChange={(v) => update({ question: v })} />
            <TextArea label="Answer" value={item.answer} onChange={(v) => update({ answer: v })} rows={4} />
          </>
        )}
      />
    </>
  );
}

function CtaEditor() {
  const data = useCmsStore((s) => s.data.cta);
  const updateSection = useCmsStore((s) => s.updateSection);
  const patch = (p: Record<string, unknown>) => updateSection("cta", p);
  return (
    <>
      <TextInput label="Label" value={data.label} onChange={(v) => patch({ label: v })} />
      <TextArea label="Heading" value={data.heading} onChange={(v) => patch({ heading: v })} rows={2} />
      <TextArea label="Body" value={data.body} onChange={(v) => patch({ body: v })} rows={3} />
      <div className="grid grid-cols-2 gap-2">
        <TextInput label="Web CTA label" value={data.webCtaLabel} onChange={(v) => patch({ webCtaLabel: v })} />
        <TextInput label="Web CTA link" value={data.webCtaHref} onChange={(v) => patch({ webCtaHref: v })} />
      </div>
      <ImagePicker label="QR code image" value={data.qrImage} onChange={(v) => patch({ qrImage: v })} />
      <TextInput label="QR title" value={data.qrTitle} onChange={(v) => patch({ qrTitle: v })} />
      <TextInput label="QR body" value={data.qrBody} onChange={(v) => patch({ qrBody: v })} />
    </>
  );
}

function FooterEditor() {
  const footer = useCmsStore((s) => s.data.footer);
  const updateSection = useCmsStore((s) => s.updateSection);
  const addFooterColumn = useCmsStore((s) => s.addFooterColumn);
  const updateFooterColumn = useCmsStore((s) => s.updateFooterColumn);
  const removeFooterColumn = useCmsStore((s) => s.removeFooterColumn);
  const addFooterLink = useCmsStore((s) => s.addFooterLink);
  const updateFooterLink = useCmsStore((s) => s.updateFooterLink);
  const removeFooterLink = useCmsStore((s) => s.removeFooterLink);
  const moveFooterLink = useCmsStore((s) => s.moveFooterLink);

  return (
    <>
      <TextInput label="iOS App Store URL" value={footer.appStoreUrl ?? ""} onChange={(appStoreUrl) => updateSection("footer", { appStoreUrl })} />
      <TextInput label="Android Google Play URL" value={footer.playStoreUrl ?? ""} onChange={(playStoreUrl) => updateSection("footer", { playStoreUrl })} />
      <TextInput label="Legal / copyright line" value={footer.legalText} onChange={(v) => updateSection("footer", { legalText: v })} />
      <EditorGroup title={`Footer Columns (${footer.columns.length})`}>
        <div className="space-y-2">
          {footer.columns.map((column) => (
            <div key={column.id} className="rounded-lg border border-slate-200 bg-white p-2">
              <div className="flex items-center gap-1">
                <input
                  value={column.title}
                  onChange={(e) => updateFooterColumn(column.id, { title: e.target.value })}
                  className="min-w-0 flex-1 rounded-md border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500"
                  aria-label="Footer column title"
                />
                <IconBtn label="Delete column" danger onClick={() => removeFooterColumn(column.id)}>
                  <Trash2 className="size-3.5" />
                </IconBtn>
              </div>
              <div className="mt-2 space-y-1.5">
                {column.links.map((link, index) => (
                  <div key={link.id} className="flex items-center gap-1 rounded-md bg-slate-50 p-1">
                    <IconBtn
                      label={link.visible === false ? "Show link" : "Hide link"}
                      active={link.visible !== false}
                      onClick={() =>
                        updateFooterLink(column.id, link.id, {
                          visible: link.visible === false,
                        })
                      }
                    >
                      {link.visible === false ? (
                        <EyeOff className="size-3.5" />
                      ) : (
                        <Eye className="size-3.5" />
                      )}
                    </IconBtn>
                    <input
                      value={link.label}
                      onChange={(e) =>
                        updateFooterLink(column.id, link.id, { label: e.target.value })
                      }
                      placeholder="Label"
                      className="min-w-0 flex-1 rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px] outline-none focus:border-blue-500"
                      aria-label="Footer link label"
                    />
                    <input
                      value={link.href}
                      onChange={(e) =>
                        updateFooterLink(column.id, link.id, { href: e.target.value })
                      }
                      placeholder="/link"
                      className="w-20 min-w-0 flex-1 rounded border border-slate-200 bg-white px-1.5 py-1 font-mono text-[10.5px] outline-none focus:border-blue-500"
                      aria-label="Footer link href"
                    />
                    <IconBtn
                      label="Move link up"
                      disabled={index === 0}
                      onClick={() => moveFooterLink(column.id, link.id, "up")}
                    >
                      <ChevronDown className="size-3.5 rotate-180" />
                    </IconBtn>
                    <IconBtn
                      label="Move link down"
                      disabled={index === column.links.length - 1}
                      onClick={() => moveFooterLink(column.id, link.id, "down")}
                    >
                      <ChevronDown className="size-3.5" />
                    </IconBtn>
                    <IconBtn
                      label="Delete link"
                      danger
                      onClick={() => removeFooterLink(column.id, link.id)}
                    >
                      <Trash2 className="size-3.5" />
                    </IconBtn>
                  </div>
                ))}
                <AddButton label="Add link" onClick={() => addFooterLink(column.id)} />
              </div>
            </div>
          ))}
          <AddButton label="Add footer column" onClick={addFooterColumn} />
        </div>
      </EditorGroup>
    </>
  );
}

function SectionEditor({ sectionId }: { sectionId: string }) {
  switch (sectionId) {
    case "global":
      return <GlobalEditor />;
    case "hero":
      return <HeroEditor />;
    case "quick-search":
      return <QuickSearchEditor />;
    case "navbar":
      return <NavbarEditor />;
    case "brands":
      return <BrandsEditor />;
    case "metrics":
      return <MetricsEditor />;
    case "fleet":
      return <FleetEditor />;
    case "services":
      return <ServicesEditor />;
    case "how-it-works":
      return <HowItWorksEditor />;
    case "tabs":
      return <TabsEditor />;
    case "bento":
      return <BentoEditor />;
    case "pillars":
      return <PillarsEditor />;
    case "roles":
      return <RolesEditor />;
    case "locations":
      return <LocationsEditor />;
    case "pricing":
      return <PricingEditor />;
    case "testimonials":
      return <TestimonialsEditor />;
    case "faq":
      return <FaqEditor />;
    case "cta":
      return <CtaEditor />;
    case "footer":
      return <FooterEditor />;
    default:
      return <HeroEditor />;
  }
}

/* -------------------------------------------------------------------------- */
/*  Sidebar shell                                                             */
/* -------------------------------------------------------------------------- */

export function CmsSidebar({
  activeSectionId,
  onSelectSection,
}: {
  activeSectionId: string;
  onSelectSection: (sectionId: string) => void;
}) {
  const scrollRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const node = container.querySelector(
      `[data-cms-nav="${activeSectionId}"]`
    ) as HTMLElement | null;
    if (node) {
      node.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [activeSectionId]);

  return (
    <aside className="flex h-full w-[370px] shrink-0 flex-col border-r border-slate-200 bg-white">
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto overscroll-contain px-2.5 py-3"
        id="cms-sidebar-scroll"
      >
        <div className="mb-2 flex items-center justify-between px-1">
          <p className="text-[10.5px] font-bold tracking-[0.14em] text-slate-400 uppercase">
            Page Sections
          </p>
          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
            {CMS_SECTIONS.length} sections
          </span>
        </div>
        <nav className="space-y-1">
          {CMS_SECTIONS.map((section) => {
            const Icon = section.icon;
            const active = section.id === activeSectionId;
            return (
              <div key={section.id} data-cms-nav={section.id}>
                <button
                  type="button"
                  onClick={() => onSelectSection(section.id)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition-colors",
                    active
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  )}
                  aria-expanded={active}
                >
                  <Icon className="size-3.5 shrink-0" />
                  <span className="flex-1">{section.label}</span>
                  <ChevronDown
                    className={cn(
                      "size-3.5 shrink-0 transition-transform",
                      active ? "rotate-180" : "opacity-50"
                    )}
                  />
                </button>
                {active && (
                  <div className="mt-2 mb-3 ml-2 space-y-3 rounded-r-lg border-l-2 border-blue-500 bg-slate-50/50 py-2 pr-1 pl-3">
                    <SectionEditor sectionId={section.id} />
                  </div>
                )}
              </div>
            );
          })}
        </nav>
        <p className="px-2 pt-3 pb-4 text-[10.5px] leading-relaxed text-slate-400">
          Every change updates the live preview instantly and is saved to your browser
          automatically. Click <strong className="text-slate-600">Save &amp; Publish</strong> to
          confirm.
        </p>
      </div>
    </aside>
  );
}
