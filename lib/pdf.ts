'use client';
export type StatementRow = { date: string; description: string; amount: string; balance: string; originalLine: string };

type PdfTextItem = { str: string; transform: number[] };
type PdfPage = { getTextContent(): Promise<{ items: unknown[] }> };
type PdfDocument = { numPages: number; getPage(n: number): Promise<PdfPage>; destroy(): Promise<void> };
type PdfJsGlobal = { GlobalWorkerOptions: { workerSrc: string }; getDocument(options: { data: Uint8Array; isEvalSupported: boolean; useSystemFonts: boolean }): { promise: Promise<PdfDocument> } };
declare global { interface Window { pdfjsLib?: PdfJsGlobal } }

async function loadPdfJs(): Promise<PdfJsGlobal> {
  if (window.pdfjsLib) return window.pdfjsLib;
  await new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-bussigo-pdfjs]');
    if (existing) { existing.addEventListener('load', () => resolve(), { once: true }); existing.addEventListener('error', () => reject(new Error('Could not load the PDF reader. Check your internet connection and try again.')), { once: true }); return; }
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'; script.async = true; script.dataset.bussigoPdfjs = 'true';
    script.onload = () => resolve(); script.onerror = () => reject(new Error('Could not load the PDF reader. Check your internet connection and try again.'));
    document.head.appendChild(script);
  });
  const loaded = window.pdfjsLib as PdfJsGlobal | undefined;
  if (!loaded) throw new Error('The PDF reader did not initialise. Please refresh and try again.');
  loaded.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  return loaded;
}

export async function extractPdfText(file: File): Promise<string> {
  const pdfjs = await loadPdfJs();
  const data = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjs.getDocument({ data, isEvalSupported: false, useSystemFonts: true }).promise;
  try {
    if (pdf.numPages > 100) throw new Error('This first release supports PDFs up to 100 pages.');
    const pages: string[] = [];
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const items = content.items.filter((item): item is PdfTextItem => typeof item === 'object' && item !== null && 'str' in item && 'transform' in item);
      const grouped = new Map<number, { x: number; text: string }[]>();
      for (const item of items) {
        const y = Math.round(item.transform[5] / 2) * 2;
        const line = grouped.get(y) || [];
        line.push({ x: item.transform[4], text: item.str }); grouped.set(y, line);
      }
      const pageLines = [...grouped.entries()].sort((a, b) => b[0] - a[0]).map(([, line]) => line.sort((a, b) => a.x - b.x).map(part => part.text).join(' ').replace(/\s+/g, ' ').trim()).filter(Boolean);
      pages.push(pageLines.join('\n'));
    }
    return pages.join('\n\n');
  } finally { await pdf.destroy(); }
}

const DATE = /^(\d{1,2}[\/-]\d{1,2}[\/-](?:\d{2}|\d{4})|\d{4}[\/-]\d{1,2}[\/-]\d{1,2}|\d{1,2}\s+[A-Za-z]{3,9}\s+\d{2,4}|[A-Za-z]{3,9}\s+\d{1,2},?\s+\d{2,4})\b/;
const MONEY = /\(?-?\d[\d,]*(?:\.\d{2})\)?-?/g;
export function parseStatementText(text: string): StatementRow[] {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const output: StatementRow[] = [];
  for (const line of lines) {
    const dateMatch = line.match(DATE); if (!dateMatch) continue;
    const rest = line.slice(dateMatch[0].length).trim(); const amounts = [...rest.matchAll(MONEY)];
    if (!amounts.length) continue;
    const last = amounts[amounts.length - 1];
    const hasBalance = amounts.length > 1;
    const amountToken = hasBalance ? amounts[amounts.length - 2][0] : last[0];
    const balance = hasBalance ? last[0] : '';
    const amountIndex = hasBalance ? amounts[amounts.length - 2].index : last.index;
    const descriptionEnd = amountIndex ?? rest.length;
    const description = rest.slice(0, descriptionEnd).replace(/[|\s-]+$/, '').trim();
    output.push({ date: dateMatch[0], description, amount: amountToken, balance, originalLine: line });
  }
  return output;
}
