'use client';
import { useState } from 'react';
import * as XLSX from 'xlsx';
import { jsonToRows, parseCSV, rowsToObjects, stringifyCSV } from '@/lib/csv';
import { extractPdfText, parseStatementText, type StatementRow } from '@/lib/pdf';
import { calculateTool } from '@/lib/calculations';
import type { Tool } from '@/lib/tools';

const MIME_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
function saveFile(name: string, content: BlobPart, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement('a'); anchor.href = url; anchor.download = name; document.body.appendChild(anchor); anchor.click(); anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function safeName(name: string, extension: string) { return `${name.replace(/\.[^.]+$/, '').replace(/[^a-z0-9_-]+/gi, '-')}.${extension}`; }

export default function ToolWorkspace({ tool }: { tool: Tool }) {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({ a: '', b: '', c: '', d: '', e: '' });
  const [result, setResult] = useState<string[]>([]);
  const [preview, setPreview] = useState<StatementRow[]>([]);
  const isConverter = tool.kind === 'converter';
  const update = (key: string, value: string) => setValues(old => ({ ...old, [key]: value }));
  const fields: Record<string, { key: string; label: string; placeholder: string; min?: number; step?: string }[]> = {
    'concrete-calculator': [{ key: 'a', label: 'Length (metres)', placeholder: '5', min: 0, step: 'any' }, { key: 'b', label: 'Width (metres)', placeholder: '4', min: 0, step: 'any' }, { key: 'c', label: 'Depth (millimetres)', placeholder: '150', min: 0, step: 'any' }, { key: 'd', label: 'Extra allowance (%)', placeholder: '10', min: 0, step: 'any' }],
    'percentage-calculator': [{ key: 'a', label: 'First value / percentage', placeholder: '25', step: 'any' }, { key: 'b', label: 'Second value / total', placeholder: '200', step: 'any' }],
    'profit-margin-calculator': [{ key: 'a', label: 'Revenue', placeholder: '1000', min: 0, step: 'any' }, { key: 'b', label: 'Total cost', placeholder: '650', min: 0, step: 'any' }],
    'emi-calculator': [{ key: 'a', label: 'Loan amount', placeholder: '25000', min: 0, step: 'any' }, { key: 'b', label: 'Annual interest rate (%)', placeholder: '8.5', min: 0, step: 'any' }, { key: 'c', label: 'Loan term (years)', placeholder: '5', min: 0, step: 'any' }],
    'loan-interest-calculator': [{ key: 'a', label: 'Loan amount', placeholder: '25000', min: 0, step: 'any' }, { key: 'b', label: 'Annual interest rate (%)', placeholder: '8.5', min: 0, step: 'any' }, { key: 'c', label: 'Loan term (years)', placeholder: '5', min: 0, step: 'any' }],
    'compound-interest-calculator': [{ key: 'a', label: 'Starting principal', placeholder: '10000', min: 0, step: 'any' }, { key: 'b', label: 'Annual interest rate (%)', placeholder: '5', step: 'any' }, { key: 'c', label: 'Years', placeholder: '10', min: 0, step: 'any' }, { key: 'd', label: 'Compounds per year', placeholder: '12', min: 1, step: '1' }],
    'roi-calculator': [{ key: 'a', label: 'Initial investment / cost', placeholder: '1000', min: 0, step: 'any' }, { key: 'b', label: 'Final value / return', placeholder: '1350', min: 0, step: 'any' }],
    'break-even-calculator': [{ key: 'a', label: 'Fixed costs', placeholder: '5000', min: 0, step: 'any' }, { key: 'b', label: 'Selling price per unit', placeholder: '50', min: 0, step: 'any' }, { key: 'c', label: 'Variable cost per unit', placeholder: '30', min: 0, step: 'any' }],
    'discount-calculator': [{ key: 'a', label: 'Original price', placeholder: '100', min: 0, step: 'any' }, { key: 'b', label: 'Discount (%)', placeholder: '15', min: 0, step: 'any' }],
    'brick-calculator': [{ key: 'a', label: 'Wall length (metres)', placeholder: '5', min: 0, step: 'any' }, { key: 'b', label: 'Wall height (metres)', placeholder: '3', min: 0, step: 'any' }, { key: 'c', label: 'Brick length (mm)', placeholder: '200', min: 1, step: 'any' }, { key: 'd', label: 'Brick height (mm)', placeholder: '100', min: 1, step: 'any' }, { key: 'e', label: 'Mortar joint (mm)', placeholder: '10', min: 0, step: 'any' }],
    'rectangle-area-calculator': [{ key: 'a', label: 'Length', placeholder: '5', min: 0, step: 'any' }, { key: 'b', label: 'Width', placeholder: '4', min: 0, step: 'any' }],
    'circle-area-calculator': [{ key: 'a', label: 'Radius', placeholder: '3', min: 0, step: 'any' }],
    'steel-weight-calculator': [{ key: 'a', label: 'Bar diameter (mm)', placeholder: '12', min: 0, step: 'any' }, { key: 'b', label: 'Bar length (metres)', placeholder: '12', min: 0, step: 'any' }, { key: 'c', label: 'Number of bars', placeholder: '1', min: 1, step: '1' }]
  };

  async function convert() {
    if (!file) { setStatus('Choose a file first.'); return; }
    if (file.size > 30 * 1024 * 1024) { setStatus('For this first release, choose a file smaller than 30 MB.'); return; }
    setBusy(true); setStatus(''); setPreview([]);
    try {
      const ext = file.name.toLowerCase().split('.').pop();
      if (tool.slug === 'xlsx-to-csv' || tool.slug === 'excel-to-json') {
        if (!['xlsx', 'xls'].includes(ext || '')) throw new Error('Choose an Excel workbook (.xlsx or .xls).');
        const wb = XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: true });
        const first = wb.SheetNames[0]; if (!first) throw new Error('This workbook has no worksheets.');
        const rows = XLSX.utils.sheet_to_json(wb.Sheets[first], { header: 1, defval: '', raw: false }) as unknown[][];
        if (tool.slug === 'xlsx-to-csv') saveFile(safeName(file.name, 'csv'), '\uFEFF' + stringifyCSV(rows), 'text/csv;charset=utf-8');
        else saveFile(safeName(file.name, 'json'), JSON.stringify(rowsToObjects(rows), null, 2), 'application/json;charset=utf-8');
      } else if (tool.slug === 'csv-to-excel') {
        if (!['csv', 'txt'].includes(ext || '')) throw new Error('Choose a CSV or TXT file.');
        const rows = parseCSV(await file.text()); if (!rows.length) throw new Error('The selected file is empty.');
        const ws = XLSX.utils.aoa_to_sheet(rows); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Data');
        const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }); saveFile(safeName(file.name, 'xlsx'), out, MIME_XLSX);
      } else if (tool.slug === 'json-to-csv') {
        if (ext !== 'json') throw new Error('Choose a JSON file.');
        const rows = jsonToRows(JSON.parse(await file.text())); saveFile(safeName(file.name, 'csv'), '\uFEFF' + stringifyCSV(rows), 'text/csv;charset=utf-8');
      } else if (tool.slug === 'csv-to-json') {
        if (!['csv', 'txt'].includes(ext || '')) throw new Error('Choose a CSV or TXT file.');
        const rows = parseCSV(await file.text()); saveFile(safeName(file.name, 'json'), JSON.stringify(rowsToObjects(rows), null, 2), 'application/json;charset=utf-8');
      } else if (tool.slug === 'pdf-to-txt') {
        if (ext !== 'pdf') throw new Error('Choose a PDF document.');
        const text = await extractPdfText(file); if (!text.trim()) throw new Error('No selectable text was found. This may be a scanned PDF; OCR is not available in this tool.');
        saveFile(safeName(file.name, 'txt'), text, 'text/plain;charset=utf-8');
      } else if (tool.slug === 'bank-statement-pdf-to-excel' || tool.slug === 'bank-statement-to-csv') {
        if (ext !== 'pdf') throw new Error('Choose a bank statement PDF.');
        const text = await extractPdfText(file); if (!text.trim()) throw new Error('No selectable text was found. Scanned statements and image-only PDFs are not supported.');
        const transactions = parseStatementText(text); if (!transactions.length) throw new Error('No transaction rows could be recognised. The statement layout may not be supported. No output was created.');
        setPreview(transactions.slice(0, 12));
        const rows = [['Date', 'Description', 'Amount', 'Balance'], ...transactions.map(row => [row.date, row.description, row.amount, row.balance])];
        if (tool.slug === 'bank-statement-to-csv') saveFile(safeName(file.name, 'csv'), '\uFEFF' + stringifyCSV(rows), 'text/csv;charset=utf-8');
        else { const ws = XLSX.utils.aoa_to_sheet(rows); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Transactions'); const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }); saveFile(safeName(file.name, 'xlsx'), out, MIME_XLSX); }
        setStatus(`Extracted ${transactions.length} possible transaction rows. Check the preview and downloaded file against the original statement.`);
      } else throw new Error('This converter is not yet available.');
      if (!tool.slug.startsWith('bank-statement-')) setStatus('Conversion complete. Review the downloaded file against your original.');
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Conversion failed. Check the file and try again.'); }
    finally { setBusy(false); }
  }

  function calculate() { setResult(calculateTool(tool.slug, values)); }

  if (isConverter) {
    const accept = tool.slug.includes('pdf') || tool.slug.startsWith('bank-statement') ? '.pdf,application/pdf' : tool.slug.includes('xlsx') || tool.slug === 'excel-to-json' ? '.xlsx,.xls' : tool.slug.includes('json') ? '.json' : '.csv,.txt';
    return <section className="tool-panel"><div className="upload-zone"><div className="upload-icon">⇧</div><h2>Choose your file</h2><p>{tool.inputLabel}. Maximum file size: 30 MB.</p><input aria-label="Choose file" type="file" accept={accept} onChange={event => { setFile(event.target.files?.[0] ?? null); setStatus(''); setPreview([]); }}/><span className="file-name">{file ? `${file.name} · ${(file.size / 1024).toFixed(1)} KB` : 'No file selected'}</span></div><button className="primary-button" onClick={convert} disabled={busy || !file}>{busy ? 'Processing…' : 'Convert and download'}</button>{status && <p className="status" role="status">{status}</p>}{preview.length > 0 && <div className="statement-preview"><strong>Transaction preview (first {preview.length} rows)</strong><div className="table-scroll"><table><thead><tr><th>Date</th><th>Description</th><th>Amount</th><th>Balance</th></tr></thead><tbody>{preview.map((row, i) => <tr key={`${row.originalLine}-${i}`}><td>{row.date}</td><td>{row.description}</td><td>{row.amount}</td><td>{row.balance}</td></tr>)}</tbody></table></div><p>Automated extraction can misread columns or transaction lines. Verify every row and amount against the original PDF before relying on this file.</p></div>}<p className="privacy-note">Files are processed in your browser. Bussigo does not receive the selected file through a conversion upload. PDF tools require selectable text; scanned-image OCR is not available. Avoid using a shared computer for sensitive statements.</p></section>;
  }
  const calculatorFields = fields[tool.slug] || [];
  return <section className="tool-panel"><div className="field-grid">{calculatorFields.map(field => <label key={field.key}>{field.label}<input type="number" min={field.min} step={field.step || 'any'} value={values[field.key] || ''} onChange={event => update(field.key, event.target.value)} placeholder={`e.g. ${field.placeholder}`}/></label>)}</div><button className="primary-button" onClick={calculate}>Calculate</button>{result.length > 0 && <div className="result-box"><span>Estimated result</span>{result.map((line, i) => <strong key={i}>{line}</strong>)}</div>}<p className="privacy-note">Results are estimates for general information. Actual fees, tax rules, financing terms, material specifications, wastage and local building codes may differ. Confirm important figures independently.</p></section>;
}
