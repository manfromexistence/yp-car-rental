'use client';

import React from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { Modal } from '@/components/ui/primitives';
import { useAppStore } from '@/store/useAppStore';

export function NotificationBellButton({
  role,
  onOpen,
}: {
  role: 'customer' | 'staff' | 'admin';
  onOpen: () => void;
}) {
  const notifications = useAppStore((s) => s.notifications);
  const unreadCount = notifications.filter(
    (n) => !n.read && (n.role === 'all' || n.role === role)
  ).length;

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Open notifications (${unreadCount} unread)`}
      className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E6ECF5] bg-white text-[#0F172A] transition-colors hover:bg-[#F5F7FB]"
    >
      <Bell className="h-[18px] w-[18px]" strokeWidth={2} />
      {unreadCount > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-bold text-white tabular-nums">
          {unreadCount}
        </span>
      )}
    </button>
  );
}

export function NotificationDrawer({
  open,
  onClose,
  role,
}: {
  open: boolean;
  onClose: () => void;
  role: 'customer' | 'staff' | 'admin';
}) {
  const notifications = useAppStore((s) => s.notifications);
  const markNotificationsRead = useAppStore((s) => s.markNotificationsRead);

  const visible = notifications.filter((n) => n.role === 'all' || n.role === role);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Notifications"
      subtitle={`Updates for ${role.charAt(0).toUpperCase() + role.slice(1)} Portal`}
    >
      <div className="mb-3 flex justify-end">
        <button
          type="button"
          onClick={markNotificationsRead}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D5BFF] hover:text-[#1648D6]"
        >
          <CheckCheck className="h-3.5 w-3.5" />
          Mark all read
        </button>
      </div>
      <div className="divide-y divide-[#E6ECF5]">
        {visible.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#64748B]">
            No notifications right now.
          </p>
        ) : (
          visible.map((item) => (
            <div key={item.id} className="py-3 first:pt-0 last:pb-0">
              <div className="flex items-start justify-between gap-2">
                <p
                  className={`text-sm font-semibold ${
                    item.read ? 'text-[#475569]' : 'text-[#0F172A]'
                  }`}
                >
                  {item.title}
                </p>
                <span className="shrink-0 text-[11px] text-[#64748B] tabular-nums">
                  {item.timestamp}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                {item.detail}
              </p>
            </div>
          ))
        )}
      </div>
    </Modal>
  );
}
