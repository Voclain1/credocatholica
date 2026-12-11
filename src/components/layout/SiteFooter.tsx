import Link from 'next/link';

const groups = [
  {title:'Pray & reflect',items:[['Today’s liturgy','/today'],['Catholic prayers','/prayers'],['Novenas','/novenas'],['Saints','/saints']]},
  {title:'Know your faith',items:[['Catechism','/catechism'],['Church documents','/church-documents'],['Faith formation','/learn'],['Search','/search']]},
  {title:'CredoCatholica',items:[['About us','/about'],['Editorial standards','/editorial-standards'],['Privacy policy','/privacy'],['Terms of service','/terms']]},
];

export function SiteFooter() {
  return <footer className="cc-footer">
    <div className="container">
      <div className="cc-footer-grid">
        <div className="cc-footer-intro"><Link href="/" className="cc-footer-brand">CredoCatholica</Link><p>A companion for prayer, Scripture and Catholic formation.</p><p className="cc-footer-motto">Fidelitas in Doctrina — Truth Preserved</p></div>
        {groups.map(group => <nav key={group.title} aria-label={group.title}><h2>{group.title}</h2><ul>{group.items.map(([label,href])=><li key={href}><Link href={href}>{label}</Link></li>)}</ul></nav>)}
      </div>
      <div className="cc-footer-bottom">© {new Date().getFullYear()} CredoCatholica. All rights reserved.</div>
    </div>
  </footer>;
}
