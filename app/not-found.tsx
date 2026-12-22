import Link from 'next/link';
export default function NotFound(){return <section className="container not-found"><div className="eyebrow">404 · PAGE NOT FOUND</div><h1>We couldn't find that page.</h1><p className="lead">The link may be outdated, or the tool may not have been released yet.</p><Link className="primary-button" href="/">Back to Bussigo</Link></section>}
