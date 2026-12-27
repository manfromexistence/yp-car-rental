"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Mail, ShieldCheck, UserCog, Users } from "lucide-react";

import { Card, CardContent } from "@admin3/components/ui/card";
import { useAppStore } from "@/store/useAppStore";

import { PageHeader, StatusBadge } from "../_components/view-kit";

const DEPT_STYLES: Record<string, string> = {
  Operations: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
  "Fleet Care": "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  Dispatch: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  Management: "bg-slate-500/10 text-slate-700 dark:text-slate-200",
};

export function StaffView() {
  const staff = useAppStore((s) => s.staffMembers);
  const onDuty = staff.filter((s) => s.status === "On Duty").length;
  const activeTasks = staff.reduce((sum, s) => sum + s.activeTasks, 0);

  return (
    <div className="@container/main flex flex-col gap-4 md:gap-6">
      <PageHeader
        title="Staff"
        description="YP Auto Rental Miami crew — duty status, departments, active tasks and portal permissions."
      >
        <Link
          href="/staff?autostart=1"
          target="_blank"
          rel="noreferrer"
          className="border-border bg-background hover:bg-muted inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors"
        >
          <UserCog className="size-3.5" />
          Open Staff Portal
        </Link>
      </PageHeader>

      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="py-4">
          <CardContent className="flex items-center gap-3 px-4">
            <span className="flex size-9 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Users className="size-4.5" />
            </span>
            <div>
              <p className="text-muted-foreground text-xs font-medium">Team members</p>
              <p className="text-xl font-bold">{staff.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="flex items-center gap-3 px-4">
            <span className="flex size-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="size-4.5" />
            </span>
            <div>
              <p className="text-muted-foreground text-xs font-medium">On duty now</p>
              <p className="text-xl font-bold">{onDuty}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="flex items-center gap-3 px-4">
            <span className="flex size-9 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Clock className="size-4.5" />
            </span>
            <div>
              <p className="text-muted-foreground text-xs font-medium">Active tasks</p>
              <p className="text-xl font-bold">{activeTasks}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {staff.map((member) => (
          <Card key={member.id}>
            <CardContent className="flex flex-col gap-4 px-4 md:px-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0B1F4B] to-[#1D5BFF] text-sm font-bold text-white">
                    {member.name
                      .split(" ")
                      .slice(0, 2)
                      .map((p) => p[0])
                      .join("")}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold">{member.name}</h3>
                    <p className="text-muted-foreground text-xs">{member.roleTitle}</p>
                  </div>
                </div>
                <StatusBadge status={member.status} />
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    DEPT_STYLES[member.department] ??
                    "bg-muted text-muted-foreground"
                  }`}
                >
                  {member.department}
                </span>
                <span className="text-muted-foreground inline-flex items-center gap-1">
                  <Clock className="size-3" />
                  {member.activeTasks} active tasks
                </span>
              </div>

              <a
                href={`mailto:${member.email}`}
                className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-xs transition-colors"
              >
                <Mail className="size-3.5" />
                {member.email}
              </a>

              <div className="space-y-2 border-t pt-3">
                <p className="text-muted-foreground flex items-center gap-1.5 text-[11px] font-semibold tracking-wide uppercase">
                  <ShieldCheck className="size-3.5" />
                  Permissions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {member.permissions.map((permission) => (
                    <span
                      key={permission}
                      className="bg-muted rounded-md px-2 py-1 text-[11px] font-medium"
                    >
                      {permission}
                    </span>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
