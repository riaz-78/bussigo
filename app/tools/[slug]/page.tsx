import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { tools, titleWithYear, CURRENT_YEAR } from '@/lib/tools';
import { toolContent } from '@/lib/content';
import ToolWorkspace from '@/components/ToolWorkspace';
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return tools.map(tool => ({ slug: tool.slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params; const tool = tools.find(item => item.slug === slug); if (!tool) return {};
  return { title: { absolute: titleWithYear(tool.title) }, description: tool.description.slice(0, 155), alternates: { canonical: `/tools/${slug}`, languages: { 'en-US': `/tools/${slug}`, 'en-GB': `/tools/${slug}`, 'x-default': `/tools/${slug}` } }, openGraph: { title: titleWithYear(tool.title), description: tool.description.slice(0, 155), type: 'website' } };
}
export default async function ToolPage({ params }: Props) {
  const { slug } = await params; const tool = tools.find(item => item.slug === slug); if (!tool) notFound();
  const content = toolContent[slug]; const related = tools.filter(item => item.category === tool.category && item.slug !== slug).slice(0, 4);
  const categoryPath = tool.category === 'Data converters' ? '/data-converters' : tool.category === 'Finance calculators' ? '/finance-calculators' : tool.category === 'Bank statement tools' ? '/bank-statement-converter' : '/civil-engineering-calculators';
  const breadcrumb = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: 'https://bussigo.com/' }, { '@type': 'ListItem', position: 2, name: tool.category, item: `https://bussigo.com${categoryPath}` }, { '@type': 'ListItem', position: 3, name: tool.title, item: `https://bussigo.com/tools/${slug}` }] };
  const software = { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: tool.title, applicationCategory: tool.kind === 'converter' ? 'UtilitiesApplication' : 'BusinessApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, url: `https://bussigo.com/tools/${slug}`, description: tool.description };
  const faqSchema = content?.faqs?.length ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: content.faqs.map(faq => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.answer } })) } : null;
  const keywords = tool.keywords;
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([software, breadcrumb, ...(faqSchema ? [faqSchema] : [])]) }} />
    <div className="container page-shell">
      <div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><Link href={categoryPath}>{tool.category}</Link><span>/</span><span>{tool.title}</span></div>
      <div className="tool-page-grid">
        <article className="tool-intro">
          <div className="eyebrow">{tool.category.toUpperCase()}</div>
          <h1>{tool.title} <em>({CURRENT_YEAR})</em></h1>
          <p className="lead">{tool.description}</p>
          {tool.category === 'Bank statement tools' && <p className="experimental-note"><strong>Experimental extraction:</strong> text-based PDFs only. The parser is not bank-specific and extracted transactions must be reconciled with the original statement.</p>}
          <div className="answer-first"><p>{content?.intro || tool.description}</p></div>
          <h2>{tool.kind === 'converter' ? 'How to use this converter' : 'How to use this calculator'}</h2>
          <ol className="steps">{(tool.kind === 'converter' ? ['Choose a supported file from your device. The file is processed in your browser.', 'Select Convert and wait for the file to be processed.', 'Download the output and compare important values with your original file.'] : ['Enter the requested figures using the units shown beside each field.', 'Select Calculate to see the estimate.', 'Check the formula, assumptions and result before using it in a decision.']).map(step => <li key={step}>{step}</li>)}</ol>
          {tool.kind === 'converter' ? <><h2>What does the converter create?</h2><p>{content?.output || tool.outputLabel || 'A converted file for download.'}</p></> : <><h2>Formula</h2><p>{content?.formula || 'The calculator applies the formula described by the input fields.'}</p>{content?.example && <><h2>Worked example</h2><p>{content.example}</p></>}</>}
          <h2>{tool.kind === 'converter' ? 'Supported formats and limitations' : 'Assumptions and limitations'}</h2>
          <ul className="steps">{(content?.assumptions || []).map(item => <li key={item}>{item}</li>)}</ul>
          <h2>Frequently asked questions</h2>
          <div className="faq">{(content?.faqs || []).map(faq => <details key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}</div>
          <h2>Keywords covered</h2><p>{keywords.map((keyword, index) => <span key={keyword}>{index > 0 ? ' · ' : ''}<strong>{keyword}</strong></span>)}</p>
          <p className="updated">Last updated: December 2026</p>
        </article>
        <aside><ToolWorkspace tool={tool}/></aside>
      </div>
      {related.length > 0 && <section className="related"><h2>Related tools</h2><div className="related-grid">{related.map(item => <Link href={`/tools/${item.slug}`} key={item.slug}>{item.title} <span>→</span></Link>)}</div></section>}
    </div>
  </>;
}
