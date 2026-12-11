'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';

interface NavItem { label: string; href: string }

export function MobileNavigation({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return <div className="mobile-nav-wrapper cc-mobile-nav" onKeyDown={(event) => {
    if (event.key === 'Escape' && open) { setOpen(false); trigger.current?.focus(); }
  }}>
    <button ref={trigger} className="cc-icon-button" type="button" aria-label={open ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={open} aria-controls="mobile-menu-drawer" onClick={() => setOpen(value => !value)}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">{open ? <path d="m6 6 12 12M18 6 6 18"/> : <path d="M4 6h16M4 12h16M4 18h16"/>}</svg>
    </button>
    <nav id="mobile-menu-drawer" className="cc-mobile-panel" aria-label="Mobile navigation" hidden={!open}>
      <ul>{items.map(item => <li key={item.href}><Link href={item.href} onClick={() => setOpen(false)}>{item.label}<span aria-hidden="true">→</span></Link></li>)}</ul>
    </nav>
  </div>;
}
