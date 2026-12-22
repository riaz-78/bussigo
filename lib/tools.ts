export type Tool = {
  slug: string;
  title: string;
  description: string;
  category: 'Data converters' | 'Finance calculators' | 'Construction calculators' | 'Bank statement tools';
  kind: 'converter' | 'calculator';
  inputLabel?: string;
  outputLabel?: string;
  keywords: string[];
};

export const tools: Tool[] = [
  { slug: 'xlsx-to-csv', title: 'XLSX to CSV Converter', description: 'Convert an Excel XLSX workbook into a CSV file in your browser. The first worksheet is exported.', category: 'Data converters', kind: 'converter', inputLabel: 'Excel workbook (.xlsx)', outputLabel: 'CSV file', keywords: ['xlsx to csv', 'excel to csv', 'convert xlsx to csv'] },
  { slug: 'csv-to-excel', title: 'CSV to Excel Converter', description: 'Convert a comma-separated CSV file into a downloadable Excel XLSX workbook.', category: 'Data converters', kind: 'converter', inputLabel: 'CSV file (.csv)', outputLabel: 'Excel workbook (.xlsx)', keywords: ['csv to excel', 'csv to xlsx', 'convert csv to excel'] },
  { slug: 'json-to-csv', title: 'JSON to CSV Converter', description: 'Convert an array of JSON objects into a spreadsheet-friendly CSV file.', category: 'Data converters', kind: 'converter', inputLabel: 'JSON file (.json)', outputLabel: 'CSV file', keywords: ['json to csv', 'convert json to csv', 'json csv converter'] },
  { slug: 'csv-to-json', title: 'CSV to JSON Converter', description: 'Convert CSV rows into a structured JSON array using the first row as column names.', category: 'Data converters', kind: 'converter', inputLabel: 'CSV file (.csv)', outputLabel: 'JSON file', keywords: ['csv to json', 'convert csv to json'] },
  { slug: 'excel-to-json', title: 'Excel to JSON Converter', description: 'Convert the first worksheet of an Excel workbook into a JSON array.', category: 'Data converters', kind: 'converter', inputLabel: 'Excel workbook (.xlsx)', outputLabel: 'JSON file', keywords: ['excel to json', 'xlsx to json'] },
  { slug: 'pdf-to-txt', title: 'PDF to Text Converter', description: 'Extract selectable text from a text-based PDF and save it as a plain text file. Scanned-image OCR is not included.', category: 'Data converters', kind: 'converter', inputLabel: 'PDF document', outputLabel: 'TXT file', keywords: ['pdf to txt', 'extract text from pdf'] },
  { slug: 'bank-statement-pdf-to-excel', title: 'Bank Statement PDF to Excel', description: 'Extract text-based bank statement rows into an editable Excel workbook. Review every transaction against the original PDF. Scanned PDFs are not supported.', category: 'Bank statement tools', kind: 'converter', inputLabel: 'Text-based bank statement PDF', outputLabel: 'Excel workbook (.xlsx)', keywords: ['bank statement pdf to excel', 'convert bank statement to excel', 'pdf bank statement to excel'] },
  { slug: 'bank-statement-to-csv', title: 'Bank Statement to CSV', description: 'Extract transaction lines from a text-based bank statement PDF into a CSV file for review and reconciliation. Scanned PDFs are not supported.', category: 'Bank statement tools', kind: 'converter', inputLabel: 'Text-based bank statement PDF', outputLabel: 'CSV file', keywords: ['bank statement to csv', 'convert bank statement pdf to csv'] },
  { slug: 'percentage-calculator', title: 'Percentage Calculator', description: 'Calculate a percentage of a value, find what percentage one number is of another, or calculate percentage change.', category: 'Finance calculators', kind: 'calculator', keywords: ['percentage calculator', 'percent calculator'] },
  { slug: 'profit-margin-calculator', title: 'Profit Margin Calculator', description: 'Calculate gross profit, gross margin and markup from revenue and costs.', category: 'Finance calculators', kind: 'calculator', keywords: ['profit margin calculator', 'gross profit margin calculator'] },
  { slug: 'emi-calculator', title: 'EMI Calculator', description: 'Estimate a fixed monthly loan payment using principal, annual interest rate and loan term.', category: 'Finance calculators', kind: 'calculator', keywords: ['emi calculator', 'loan emi calculator'] },
  { slug: 'concrete-calculator', title: 'Concrete Calculator', description: 'Estimate the concrete volume for a rectangular slab and add a configurable allowance for waste.', category: 'Construction calculators', kind: 'calculator', keywords: ['concrete calculator', 'concrete volume calculator', 'how much concrete do i need'] },
  { slug: 'loan-interest-calculator', title: 'Loan Interest Calculator', description: 'Estimate total interest and repayment on a fixed-rate amortising loan.', category: 'Finance calculators', kind: 'calculator', keywords: ['loan interest calculator', 'calculate loan interest'] },
  { slug: 'compound-interest-calculator', title: 'Compound Interest Calculator', description: 'Estimate the future value of a starting balance with regular compounding and no additional contributions.', category: 'Finance calculators', kind: 'calculator', keywords: ['compound interest calculator', 'compound interest formula calculator'] },
  { slug: 'roi-calculator', title: 'ROI Calculator', description: 'Calculate return on investment as a percentage using initial cost and final value.', category: 'Finance calculators', kind: 'calculator', keywords: ['roi calculator', 'return on investment calculator'] },
  { slug: 'break-even-calculator', title: 'Break-Even Calculator', description: 'Estimate the units or sales revenue needed to cover fixed costs at a given selling price and variable cost.', category: 'Finance calculators', kind: 'calculator', keywords: ['break even calculator', 'break even point calculator'] },
  { slug: 'discount-calculator', title: 'Discount Calculator', description: 'Calculate a discounted price and the amount saved from an original price.', category: 'Finance calculators', kind: 'calculator', keywords: ['discount calculator', 'percentage discount calculator'] },
  { slug: 'brick-calculator', title: 'Brick Calculator', description: 'Estimate the number of bricks for a wall using wall dimensions and brick dimensions, including mortar joint allowance.', category: 'Construction calculators', kind: 'calculator', keywords: ['brick calculator', 'brick wall calculator'] },
  { slug: 'rectangle-area-calculator', title: 'Rectangle Area Calculator', description: 'Calculate the area and perimeter of a rectangle from its length and width.', category: 'Construction calculators', kind: 'calculator', keywords: ['rectangle area calculator', 'area of rectangle calculator'] },
  { slug: 'circle-area-calculator', title: 'Circle Area Calculator', description: 'Calculate the area and circumference of a circle from its radius.', category: 'Construction calculators', kind: 'calculator', keywords: ['circle area calculator', 'area of circle calculator'] },
  { slug: 'steel-weight-calculator', title: 'Steel Weight Calculator', description: 'Estimate the mass of a round steel bar using the d²/162 approximation for kilograms per metre.', category: 'Construction calculators', kind: 'calculator', keywords: ['steel weight calculator', 'rebar weight calculator'] }
];

export const categoryLinks = [
  { title: 'Data converters', href: '/data-converters', desc: 'Move data between Excel, CSV, JSON and PDF text formats.' },
  { title: 'Finance calculators', href: '/finance-calculators', desc: 'Quick estimates for loans, interest, returns and business figures.' },
  { title: 'Construction calculators', href: '/civil-engineering-calculators', desc: 'Practical area, material and quantity estimates for projects.' },
  { title: 'Bank statement tools', href: '/bank-statement-converter', desc: 'Extract transactions from supported text-based bank statement PDFs.' }
];
export const CURRENT_YEAR = 2027;
export const titleWithYear = (title: string) => `${title} (${CURRENT_YEAR})`;
