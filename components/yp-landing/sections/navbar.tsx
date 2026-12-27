'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import type { CmsData } from '@/store/cms-store';
import { YpBrandLogo } from '../Logo';
import styles from './navbar.module.css';

export function Navbar({ data, brand }: { data: CmsData['navbar']; brand: CmsData['brand'] }) {
  const [open, setOpen] = React.useState(false);
  const toggle = React.useRef<HTMLButtonElement>(null);
  const id = React.useId();
  return (
    <header
      className={styles.header}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <div className={styles.row}>
        <YpBrandLogo brand={brand} />
        <nav
          aria-label="Primary"
          id={id}
          data-open={open}
          className={styles.links}
          onClick={() => setOpen(false)}
        >
          {data.links
            .filter((l) => l.visible !== false)
            .map((l) => (
              <Link key={l.id} href={l.href || '#'}>
                {l.label}
              </Link>
            ))}
          <Link className={styles.mobileAdmin} href={data.adminHref || '/admin/'}>
            {data.adminLabel}
          </Link>
        </nav>
        <div className={styles.actions}>
          <Link className={styles.admin} href={data.adminHref || '/admin/'}>
            {data.adminLabel}
          </Link>
          <Link className={styles.primary} href={data.openAppHref || '/customer/'}>
            {data.openAppLabel}
            <ArrowUpRight size={17} />
          </Link>
          <button
            ref={toggle}
            type="button"
            aria-controls={id}
            aria-expanded={open}
            aria-label="Toggle navigation menu"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
