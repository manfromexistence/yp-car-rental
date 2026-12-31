"use client";

import Link from "next/link";

import { siGithub } from "simple-icons";

import { SimpleIcon } from "@admin3/components/simple-icon";
import { Button } from "@admin3/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@admin3/components/ui/dropdown-menu";

const repositories = [
  {
    label: "Radix UI",
    href: "https://github.com/arhamkhnz/next-shadcn-admin-dashboard",
  },
  {
    label: "Base UI",
    href: "https://github.com/arhamkhnz/next-shadcn-admin-dashboard-baseui",
  },
  {
    label: "React Aria",
    href: "https://github.com/arhamkhnz/next-shadcn-admin-dashboard-aria",
  },
  {
    label: "TanStack Start",
    href: "https://github.com/arhamkhnz/tanstack-shadcn-admin-dashboard",
  },
] as const;

export function GitHubRepositoriesMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button size="icon" aria-label="Open project repositories on GitHub" />}>
        <SimpleIcon icon={siGithub} className="fill-primary-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Project versions</DropdownMenuLabel>
          {repositories.map((repository) => (
            <DropdownMenuItem
              key={repository.href}
              render={<Link prefetch={false} href={repository.href} target="_blank" rel="noreferrer" />}
            >
              {repository.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
