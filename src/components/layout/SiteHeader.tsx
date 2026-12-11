import Link from 'next/link';
import { MobileNavigation } from './MobileNavigation';

const NAV_ITEMS = [
  { label: 'Today', href: '/today' },
  { label: 'Prayers', href: '/prayers' },
  { label: 'Novenas', href: '/novenas' },
  { label: 'Saints', href: '/saints' },
  { label: 'Catechism', href: '/catechism' },
  { label: 'Documents', href: '/church-documents' },
  { label: 'Learn', href: '/learn' },
  { label: 'Search', href: '/search' },
];

export function SiteHeader() {
  return <header className="cc-header">
    <div className="container cc-header-inner">
      <Link href="/" className="cc-brand" aria-label="CredoCatholica home">
        <span className="cc-brand-mark" aria-hidden="true"><svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="13" stroke="currentColor" strokeWidth=".8"/><path d="M18 7v22M10 14h16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg></span>
        <span><span className="cc-brand-name">CredoCatholica</span><span className="cc-brand-tag">Fidelitas in Doctrina</span></span>
      </Link>
      <nav aria-label="Main navigation" className="cc-desktop-nav"><ul>{NAV_ITEMS.map(item => <li key={item.href}><Link href={item.href}>{item.label}</Link></li>)}</ul></nav>
      <div className="cc-mobile-trigger"><Link href="/search" className="cc-icon-button" aria-label="Search"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg></Link><MobileNavigation items={NAV_ITEMS}/></div>
    </div>
  </header>;
}
