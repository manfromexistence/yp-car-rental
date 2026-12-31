"use client";

import React, { useEffect, useRef } from "react";
import dynamic from "next/dynamic";

const AdminClient = dynamic(() => import("./AdminClient"), { ssr: false });

export default function AdminPage() {
  return <AdminClient />;
}
