# Bussigo Tools

A fresh Next.js App Router + TypeScript + Tailwind codebase for the public Bussigo online tools website. This project is separate from the earlier offline business-management application.

## Current release scope

### Data converters
- XLSX to CSV (first worksheet)
- CSV to Excel XLSX (comma, tab, semicolon or pipe delimiter detection)
- JSON array of objects to CSV
- CSV to JSON
- Excel XLSX/XLS to JSON (first worksheet)
- Text-based PDF to TXT

### Bank statement tools
- Text-based bank statement PDF to Excel
- Text-based bank statement PDF to CSV

The bank-statement parser is heuristic. It identifies lines beginning with a supported date pattern and attempts to extract numeric amount and balance fields. It is not a bank-specific parser, does not guarantee recognition of all statement layouts, and must not be used without checking every extracted transaction against the original PDF. Scanned PDFs and OCR are not supported.

### Finance calculators
- Percentage
- Profit margin and markup
- EMI
- Loan interest
- Compound interest
- ROI
- Break-even
- Discount

### Construction calculators
- Concrete slab volume
- Brick quantity estimate
- Rectangle area and perimeter
- Circle area and circumference
- Round steel bar weight estimate

## Other site pages
- Homepage and category hubs
- Individual tool pages with formulas, examples, assumptions and FAQs
- Two practical guides
- Fictional CSV and JSON sample files
- About, privacy and terms pages
- Sitemap, robots.txt, llms.txt, favicon and web manifest

## Technology
- Next.js 15 App Router
- React 19
- TypeScript
- Tailwind CSS
- SheetJS (`xlsx`) for spreadsheet parsing and writing
- PDF.js loaded from cdnjs in the browser for text extraction; PDF bytes are processed locally by the browser code

## Local development

Requirements: Node.js 20.9+ and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Before deployment, run:

```bash
npm run typecheck
npm run build
```

The current development container could not reach the npm package registry, so a full Next.js dependency install and production build have not yet been verified here. Standalone CSV/PDF utility type-checks and basic utility tests passed. Run the commands above in an environment with npm registry access before deploying.

## Deploy to Vercel

1. Create a new GitHub repository named `bussigo-tools`.
2. Push this project to the repository.
3. In Vercel, import the repository and deploy using the default Next.js settings.
4. Add `bussigo.com` and `www.bussigo.com` in Vercel Project Settings → Domains.
5. Apply the exact DNS records Vercel displays at the domain registrar. Do not guess DNS values; preserve existing mail-related DNS records.
6. Configure `www.bussigo.com` to redirect to `bussigo.com` and verify HTTPS.
7. Verify `/sitemap.xml`, `/robots.txt` and `/llms.txt`; add the domain to Google Search Console and Bing Webmaster Tools.

## Before public launch

- Add a real monitored support/privacy contact address and update the policy pages.
- Review the privacy policy against the final Vercel/CDN configuration and applicable legal requirements.
- Test every converter with representative files from Excel, Google Sheets and LibreOffice.
- Test PDF parsing against a varied set of statements with permission, and clearly document supported layouts. Do not imply universal bank support.
- Verify date conventions, debit/credit signs, transaction totals and balances manually.
- Test large files, malformed files, empty worksheets, duplicate headers, unusual CSV quoting and non-English characters.
- Review accessibility, mobile layout, page speed and Core Web Vitals.
- Add analytics only after selecting a provider and updating the privacy policy. Do not log file contents.
- Add OCR, QBO/OFX and further converters only after they are implemented and tested.

## Security and privacy notes

- The conversion UI limits selected files to 30 MB and PDF documents to 100 pages.
- Spreadsheet and PDF processing runs in the browser; no Bussigo conversion upload API exists in this release.
- PDF.js is loaded from cdnjs; the selected PDF data is passed to PDF.js locally in the browser.
- Never rely on automatically extracted bank data without checking the original document.
- The tools are not professional financial, tax, accounting or engineering advice.
