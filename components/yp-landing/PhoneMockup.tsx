"use client";

import React from "react";
import { CustomerHomeView } from "@/components/customer/CustomerHomeView";

/**
 * Real YP Auto Rental Customer home screen rendered inside a phone shell.
 * Used in the landing hero / Smart Tools sections as a live product preview.
 */
export function YpPhoneMockup({
  className = "",
  showStatusBar = true,
}: {
  className?: string;
  showStatusBar?: boolean;
}) {
  return (
    <div className={`yp-phone-frame ${className}`.trim()} aria-hidden="true">
      <div className="yp-phone-notch" />
      {showStatusBar && (
        <div className="yp-phone-status">
          <span>9:41</span>
          <span className="yp-phone-status-dots">
            <i />
            <i />
            <i />
          </span>
        </div>
      )}
      <div className="yp-phone-screen">
        <CustomerHomeView preview
          onSearch={() => {}}
          onSelectVehicle={() => {}}
          onOpenNotifications={() => {}}
        />
      </div>
    </div>
  );
}
