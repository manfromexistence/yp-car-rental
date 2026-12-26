'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CalendarCheck, Home, MessageSquare, User } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { NotificationDrawer } from '@/components/shell/NotificationDrawer';
import { CustomerHomeView } from './CustomerHomeView';
import { VehicleListView } from './VehicleListView';
import { VehicleDetailView } from './VehicleDetailView';
import { BookingFlowView } from './BookingFlowView';
import {
  CustomerBookingsTab,
  CustomerChatTab,
  CustomerProfileTab,
} from './CustomerTabsViews';
import { cn } from '@/lib/utils';
import type { Vehicle } from '@/lib/types';

type CustomerTab = 'home' | 'bookings' | 'chat' | 'profile';
type HomeScreen = 'search' | 'list' | 'detail' | 'booking';

const NAV_ITEMS: Array<{
  id: CustomerTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'bookings', label: 'Bookings', icon: CalendarCheck },
  { id: 'chat', label: 'Chat', icon: MessageSquare },
  { id: 'profile', label: 'Profile', icon: User },
];

export function CustomerPortal() {
  const vehicles = useAppStore((s) => s.vehicles);
  const viewMode = useAppStore((s) => s.viewMode);

  const [activeTab, setActiveTab] = useState<CustomerTab>('home');
  const [homeScreen, setHomeScreen] = useState<HomeScreen>('search');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(vehicles[0]?.id ?? '');
  const [notifOpen, setNotifOpen] = useState(false);

  const selectedVehicle: Vehicle | undefined =
    vehicles.find((v) => v.id === selectedVehicleId) ?? vehicles[0];

  const handleSelectVehicle = (vehicle: Vehicle) => {
    setSelectedVehicleId(vehicle.id);
    setActiveTab('home');
    setHomeScreen('detail');
  };

  return (
    <div
      className={cn(
        'flex flex-col bg-[#F5F7FB]',
        viewMode === 'desktop'
          ? 'min-h-[calc(100vh-5rem)]'
          : 'min-h-screen md:min-h-0 md:h-full'
      )}
    >
      {/* Desktop inline sub-nav */}
      {viewMode === 'desktop' && (
        <div className="mb-5 hidden items-center gap-1 border-b border-[#E6ECF5] pb-3 md:flex">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id === 'home') setHomeScreen('search');
                }}
                className={cn(
                  'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all',
                  active
                    ? 'bg-[#EBF1FF] text-[#1D5BFF]'
                    : 'text-[#64748B] hover:bg-white hover:text-[#0F172A]'
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Main Scrollable Viewport */}
      <main
        className={cn(
          'flex-1 overflow-y-auto',
          viewMode === 'desktop' ? 'pb-20 md:pb-0' : 'pb-20 md:pb-4'
        )}
      >
        {activeTab === 'home' && homeScreen === 'search' && (
          <CustomerHomeView
            onSearch={() => setHomeScreen('list')}
            onSelectVehicle={handleSelectVehicle}
            onOpenNotifications={() => setNotifOpen(true)}
          />
        )}
        {activeTab === 'home' && homeScreen === 'list' && (
          <VehicleListView
            onBack={() => setHomeScreen('search')}
            onSelectVehicle={handleSelectVehicle}
          />
        )}
        {activeTab === 'home' && homeScreen === 'detail' && selectedVehicle && (
          <VehicleDetailView
            vehicle={selectedVehicle}
            onBack={() => setHomeScreen('list')}
            onBookNow={() => setHomeScreen('booking')}
          />
        )}
        {activeTab === 'home' && homeScreen === 'booking' && selectedVehicle && (
          <BookingFlowView
            vehicle={selectedVehicle}
            onBack={() => setHomeScreen('detail')}
            onCompleteViewBooking={() => {
              setActiveTab('bookings');
              setHomeScreen('search');
            }}
          />
        )}

        {activeTab === 'bookings' && (
          <CustomerBookingsTab
            onBrowse={() => {
              setActiveTab('home');
              setHomeScreen('list');
            }}
          />
        )}
        {activeTab === 'chat' && <CustomerChatTab />}
        {activeTab === 'profile' && <CustomerProfileTab />}
      </main>

      {/* Fixed Bottom Tab Bar (Mobile & Phone Frame) */}
      <nav
        aria-label="Customer navigation"
        className={cn(
          'shrink-0 border-t border-[#E6ECF5] bg-white/95 backdrop-blur-md pb-safe',
          viewMode === 'desktop'
            ? 'fixed bottom-0 left-0 right-0 z-40 md:hidden'
            : 'fixed bottom-0 left-0 right-0 z-40 md:static'
        )}
      >
        <div className="grid h-16 grid-cols-4 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id === 'home') setHomeScreen('search');
                }}
                className={cn(
                  'relative flex h-full flex-col items-center justify-center gap-1 transition-colors',
                  active ? 'text-[#1D5BFF]' : 'text-[#64748B] hover:text-[#0F172A]'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="customer-mobile-tab-bar"
                    transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                    className="absolute top-0 h-0.5 w-10 rounded-full bg-[#1D5BFF]"
                  />
                )}
                <Icon className="h-5 w-5" />
                <span className="text-[10px] font-semibold">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <NotificationDrawer
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        role="customer"
      />
    </div>
  );
}
