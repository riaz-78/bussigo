export type CalculatorValues = Record<string, string>;
const fmt = (value: number) => value.toLocaleString(undefined, { maximumFractionDigits: 2 });

export function calculateTool(slug: string, values: CalculatorValues): string[] {
  const fields: Record<string, string[]> = {
    'concrete-calculator': ['a', 'b', 'c'], 'percentage-calculator': ['a', 'b'],
    'profit-margin-calculator': ['a', 'b'], 'emi-calculator': ['a', 'b', 'c'],
    'loan-interest-calculator': ['a', 'b', 'c'], 'compound-interest-calculator': ['a', 'b', 'c'],
    'roi-calculator': ['a', 'b'], 'break-even-calculator': ['a', 'b', 'c'],
    'discount-calculator': ['a', 'b'], 'brick-calculator': ['a', 'b', 'c', 'd'],
    'rectangle-area-calculator': ['a', 'b'], 'circle-area-calculator': ['a'],
    'steel-weight-calculator': ['a', 'b']
  };
  const optional = slug === 'concrete-calculator' ? ['d'] : slug === 'brick-calculator' ? ['e'] : slug === 'compound-interest-calculator' ? ['d'] : [];
  const required = fields[slug] || [];
  if (required.some(key => (values[key] ?? '').trim() === '')) return ['Complete all required fields before calculating.'];
  if ([...required, ...optional.filter(key => (values[key] ?? '').trim() !== '')].some(key => !Number.isFinite(Number(values[key])))) return ['Enter valid numbers in all fields.'];
  const n = (key: string) => Number(values[key] ?? '0');
  const a = n('a'), b = n('b'), c = n('c'), d = n('d'), e = n('e');
  switch (slug) {
    case 'percentage-calculator': return [
      `A% of B: ${fmt(a / 100 * b)}`,
      `A as a percentage of B: ${b === 0 ? 'Not defined (B is zero)' : `${fmt(a / b * 100)}%`}`,
      `Percentage change from B to A: ${b === 0 ? 'Not defined (starting value is zero)' : `${fmt((a - b) / Math.abs(b) * 100)}%`}`
    ];
    case 'profit-margin-calculator': return a <= 0 || b < 0 ? ['Enter revenue greater than zero and a non-negative cost.'] : [
      `Gross profit: ${fmt(a - b)}`, `Gross margin: ${fmt((a - b) / a * 100)}%`,
      `Markup on cost: ${b === 0 ? 'Not defined (cost is zero)' : `${fmt((a - b) / b * 100)}%`}`
    ];
    case 'emi-calculator': case 'loan-interest-calculator': {
      const months = c * 12, rate = b / 1200;
      if (a <= 0 || c <= 0 || b < 0) return ['Enter a positive loan amount and term, and a non-negative interest rate.'];
      const payment = rate === 0 ? a / months : a * rate * Math.pow(1 + rate, months) / (Math.pow(1 + rate, months) - 1);
      return [`Estimated monthly payment: ${fmt(payment)}`, `Total repayment: ${fmt(payment * months)}`, `Total interest: ${fmt(payment * months - a)}`];
    }
    case 'concrete-calculator': {
      const volume = a * b * c / 1000, allowance = values.d === '' || values.d === undefined ? 10 : d;
      return a <= 0 || b <= 0 || c <= 0 || allowance < 0 ? ['Enter positive dimensions and a non-negative allowance.'] : [
        `Net volume: ${fmt(volume)} m³`, `Estimated order volume: ${fmt(volume * (1 + allowance / 100))} m³ (includes ${fmt(allowance)}% allowance)`
      ];
    }
    case 'compound-interest-calculator': {
      const frequency = values.d === '' || values.d === undefined ? 1 : d;
      if (a < 0 || frequency <= 0 || c < 0 || b <= -100) return ['Enter a non-negative principal and term, a valid rate and positive compounding frequency.'];
      const future = a * Math.pow(1 + b / 100 / frequency, frequency * c);
      return [`Future value: ${fmt(future)}`, `Interest earned: ${fmt(future - a)}`];
    }
    case 'roi-calculator': return a <= 0 ? ['Initial investment must be greater than zero.'] : [`Net return: ${fmt(b - a)}`, `ROI: ${fmt((b - a) / a * 100)}%`];
    case 'break-even-calculator': {
      const contribution = b - c;
      return a < 0 || c < 0 || contribution <= 0 ? ['Enter non-negative fixed and variable costs, and a selling price greater than variable cost.'] : [
        `Break-even quantity: ${fmt(Math.ceil(a / contribution))} units`, `Break-even sales revenue: ${fmt(a / contribution * b)}`
      ];
    }
    case 'discount-calculator': return a < 0 || b < 0 || b > 100 ? ['Enter a non-negative original price and a discount between 0% and 100%.'] : [
      `Discount amount: ${fmt(a * b / 100)}`, `Price after discount: ${fmt(a * (1 - b / 100))}`
    ];
    case 'brick-calculator': {
      const joint = values.e === '' || values.e === undefined ? 10 : e;
      if (a <= 0 || b <= 0 || c <= 0 || d <= 0 || joint < 0) return ['Enter positive wall and brick dimensions and a non-negative mortar joint.'];
      const wallArea = a * b, moduleArea = ((c + joint) * (d + joint)) / 1_000_000;
      return [`Wall area: ${fmt(wallArea)} m²`, `Estimated bricks: ${fmt(Math.ceil(wallArea / moduleArea))} (before breakage allowance)`];
    }
    case 'rectangle-area-calculator': return a <= 0 || b <= 0 ? ['Enter positive length and width values.'] : [`Area: ${fmt(a * b)} square units`, `Perimeter: ${fmt(2 * (a + b))} units`];
    case 'circle-area-calculator': return a <= 0 ? ['Enter a positive radius.'] : [`Area: ${fmt(Math.PI * a * a)} square units`, `Circumference: ${fmt(2 * Math.PI * a)} units`];
    case 'steel-weight-calculator': {
      const count = values.c === '' || values.c === undefined ? 1 : c;
      return a <= 0 || b <= 0 || count <= 0 ? ['Enter positive diameter, length and quantity.'] : [
        `Approximate unit weight: ${fmt(a * a / 162)} kg/m`, `Total estimated weight: ${fmt(a * a / 162 * b * count)} kg`
      ];
    }
    default: return ['This calculator is not yet configured.'];
  }
}
