import { CURRENT_YEAR } from '@/lib/tools';
import Link from 'next/link';
const guides = [
  { href: '/guides/how-to-convert-bank-statement-to-excel', title: 'How to Convert a Bank Statement to Excel', description: 'Understand text-based PDF extraction, spreadsheet export and transaction reconciliation.' },
  { href: '/guides/csv-vs-excel-for-bank-statements', title: 'CSV vs Excel for Bank Statements', description: 'Compare the formats and choose a suitable output for review or data import.' }
];
export const metadata = { title: { absolute: `Business and Data Conversion Guides (${CURRENT_YEAR})` }, description: 'Practical guides to bank statement conversion, spreadsheet formats and data workflows.', alternates: { canonical: '/guides', languages: { 'en-US': '/guides', 'en-GB': '/guides', 'x-default': '/guides' } } };
export default function Guides() { return <section className="container listing-page"><div className="eyebrow">BUSSIGO LEARNING CENTRE</div><h1>Practical guides <em>({CURRENT_YEAR})</em></h1><p className="lead">Straightforward explanations for converting files, working with transaction data and checking results.</p><div className="tools-grid">{guides.map(guide => <Link className="tool-card" href={guide.href} key={guide.href}><span className="tool-type">GUIDE</span><h3>{guide.title}</h3><p>{guide.description}</p><span className="tool-link">Read guide →</span></Link>)}</div></section>; }
