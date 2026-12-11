import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { getTodayLiturgicalSummary } from '@/lib/liturgy/service';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Catholic Daily Companion, Prayers & Faith Library',
  description: 'Find daily Mass readings, Catholic prayers, novenas, saints, the Catechism and guided formation in one place.',
};

const resources = [
  { title: 'Catholic prayers', detail: 'Make room for prayer in your day.', href: '/prayers', icon: 'prayer', tone: 'gold' },
  { title: 'Novenas', detail: 'Explore nine-day journeys of prayer.', href: '/novenas', icon: 'calendar', tone: 'rose' },
  { title: 'Saints', detail: 'Discover the lives of holy men and women.', href: '/saints', icon: 'halo', tone: 'green' },
  { title: 'Daily Mass readings', detail: 'Reflect on the Scriptures of the day.', href: '/today', icon: 'book', tone: 'violet' },
] as const;

const library = [
  { title: 'Catechism', detail: 'Explore the teachings of the Catholic Church.', href: '/catechism', icon: 'book', tone: 'blue' },
  { title: 'Church documents', detail: 'Discover the Magisterium and its documents.', href: '/church-documents', icon: 'scroll', tone: 'gold' },
  { title: 'Faith formation', detail: 'Deepen your understanding through guided study.', href: '/learn', icon: 'cross', tone: 'rose' },
] as const;

function ResourceIcon({ icon }: { icon: string }) {
  const paths: Record<string, React.ReactNode> = {
    prayer: <><path d="M12 3v18M5 9h14"/><path d="M3 16c0 3 4 5 9 5s9-2 9-5"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-9 3v5m-2.5-2.5h5"/></>,
    halo: <><ellipse cx="12" cy="7" rx="6" ry="3"/><path d="M6 21v-3a6 6 0 0 1 12 0v3"/><circle cx="12" cy="13" r="3"/></>,
    book: <><path d="M12 6c-3-3-6-3-10-2v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-4-1-7-1-10 2Zm0 0v15"/></>,
    scroll: <><path d="M6 3h12a3 3 0 0 1 3 3v2h-5M6 3a3 3 0 0 0-3 3v2h3v12h12a3 3 0 0 0 3-3h-5V6a3 3 0 0 0-3-3M9 11h4m-4 4h4"/></>,
    cross: <><path d="M12 3v18M5 9h14"/><circle cx="12" cy="12" r="10" strokeDasharray="1 5"/></>,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{paths[icon]}</svg>;
}

function SacredMotif() {
  return <svg className="cc-sacred-motif" aria-hidden="true" viewBox="0 0 280 280" fill="none">
    <path d="M37 255V122a103 103 0 0 1 206 0v133M57 255V122a83 83 0 0 1 166 0v133M78 255V122a62 62 0 0 1 124 0v133" stroke="currentColor" strokeWidth="1.2"/>
    <circle cx="140" cy="118" r="44" stroke="currentColor" strokeWidth="1.2"/>
    <circle cx="140" cy="118" r="54" stroke="currentColor" strokeDasharray="2 7"/>
    <path d="M140 86v88m-30-57h60" stroke="currentColor" strokeWidth="7" strokeLinecap="round"/>
    <path d="M140 47v12m0 118v12M69 118h12m118 0h12M90 68l8 8m84 84 8 8m0-100-8 8m-84 84-8 8" stroke="currentColor" strokeWidth="1.4"/>
    <path d="M30 255h220M64 239h152M96 224h88" stroke="currentColor" strokeWidth="1.2"/>
  </svg>;
}

export default async function HomePage() {
  const summary = await getTodayLiturgicalSummary();
  const day = summary.status === 'FOUND' ? summary.data : null;
  const date = summary.status === 'FOUND' ? summary.data.formattedDate : summary.formattedDate;
  const tone = day ? String(day.liturgicalColor).toLowerCase() : 'neutral';
  return (
    <div className="cc-home">
      <Container>
        <div className="cc-welcome">
          <div><p className="cc-eyebrow">Your Catholic companion</p><h1>Live your faith, every day.</h1><p className="cc-intro">A place for prayer, Scripture and growing in the Catholic faith.</p></div>
          <form className="cc-search" action="/search" method="GET" role="search">
            <label className="cc-sr-only" htmlFor="home-search">Search the Catholic library</label>
            <input id="home-search" type="search" name="q" required minLength={2} placeholder="Find a prayer, saint or teaching" />
            <button type="submit">Search</button>
          </form>
        </div>
        <section className={`cc-daily cc-daily--${tone}`} aria-labelledby="daily-title">
          <div className="cc-daily-copy">
            <div className="cc-daily-meta"><span>{date}</span>{day && <span>{day.season.name} · {day.liturgicalColor}</span>}</div>
            <p className="cc-eyebrow">Today’s liturgy</p>
            <h2 id="daily-title">{day ? (day.principalCelebration?.title || day.season.name) : 'Walk with Christ today.'}</h2>
            <p>{day ? 'Enter into the liturgy of the day with Scripture and the celebrations of the Church.' : 'Daily liturgical information is currently unavailable. You can still explore the prayer and faith library.'}</p>
            <Link className="cc-action cc-action--light" href="/today">{day ? 'Open today’s Mass readings' : 'Open daily companion'} <span aria-hidden="true">→</span></Link>
          </div>
          <SacredMotif />
        </section>
        <section id="prayer" className="cc-section" aria-labelledby="pray-heading">
          <div className="cc-section-heading"><div><p className="cc-eyebrow">Prayer & devotion</p><h2 id="pray-heading">Nourish your spiritual life</h2></div><Link href="/prayers" className="cc-text-link">Explore prayers <span aria-hidden="true">→</span></Link></div>
          <div className="cc-resource-grid">
            {resources.map((item) => <Link key={item.href} href={item.href} className={`cc-resource cc-tone--${item.tone}`}>
              <span className="cc-resource-icon"><ResourceIcon icon={item.icon}/></span><h3>{item.title}</h3><p>{item.detail}</p><span className="cc-resource-arrow" aria-hidden="true">→</span>
            </Link>)}
          </div>
        </section>
        <section id="library" className="cc-section" aria-labelledby="library-heading">
          <div className="cc-section-heading"><div><p className="cc-eyebrow">Reference & formation</p><h2 id="library-heading">Know your faith</h2></div><Link href="/search" className="cc-text-link">Search the library <span aria-hidden="true">→</span></Link></div>
          <div className="cc-library-grid">
            {library.map((item) => <Link key={item.href} href={item.href} className={`cc-library-item cc-tone--${item.tone}`}>
              <span className="cc-resource-icon"><ResourceIcon icon={item.icon}/></span><div><h3>{item.title}</h3><p>{item.detail}</p></div><span aria-hidden="true">→</span>
            </Link>)}
          </div>
        </section>
        <aside className="cc-editorial"><div><p className="cc-eyebrow">Fidelitas in Doctrina</p><h2>Faith received. Truth preserved.</h2><p>Learn about our commitment to faithful Catholic content and responsible editorial review.</p></div><Link className="cc-action" href="/editorial-standards">Editorial standards <span aria-hidden="true">→</span></Link></aside>
      </Container>
    </div>
  );
}
