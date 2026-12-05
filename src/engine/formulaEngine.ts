// ========================================================
// Safe Recursive-Descent Formula Evaluator (Zero eval())
// ========================================================

export interface MetricVariable {
  key: string;
  label: string;
  value: number;
  unit: 'currency' | 'percent' | 'count' | 'ratio';
}

export const LIVE_METRIC_VARIABLES: MetricVariable[] = [
  { key: 'NewMRR', label: 'New + Base MRR', value: 171120, unit: 'currency' },
  { key: 'ExpansionMRR', label: 'Expansion MRR', value: 19800, unit: 'currency' },
  { key: 'ChurnMRR', label: 'Churned MRR', value: 6400, unit: 'currency' },
  { key: 'MRR', label: 'Total MRR', value: 184520, unit: 'currency' },
  { key: 'GrossARR', label: 'Gross ARR', value: 2214240, unit: 'currency' },
  { key: 'CashReserves', label: 'Cash Reserves', value: 4815504, unit: 'currency' },
  { key: 'GrossBurnRate', label: 'Monthly Burn', value: 157000, unit: 'currency' },
  { key: 'AverageCAC', label: 'Average CAC', value: 3188, unit: 'currency' },
  { key: 'ARPU', label: 'Monthly ARPU', value: 540, unit: 'currency' },
  { key: 'GrossMarginPct', label: 'Gross Margin (0-1)', value: 0.82, unit: 'ratio' },
  { key: 'TotalSpend', label: 'Marketing Spend', value: 310000, unit: 'currency' },
  { key: 'NewDeals', label: 'Closed New Deals', value: 250, unit: 'count' },
  { key: 'ActiveSubscribers', label: 'Active Accounts', value: 3420, unit: 'count' }
];

type Token =
  | { type: 'num'; value: number }
  | { type: 'ident'; value: string }
  | { type: 'op'; value: '+' | '-' | '*' | '/' }
  | { type: 'lparen' }
  | { type: 'rparen' }
  | { type: 'comma' };

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      while (i < expr.length && /[0-9.]/.test(expr[i])) {
        numStr += expr[i++];
      }
      const parsed = Number(numStr);
      if (Number.isNaN(parsed)) {
        throw new Error(`Invalid number "${numStr}"`);
      }
      tokens.push({ type: 'num', value: parsed });
      continue;
    }
    if (/[a-zA-Z_]/.test(ch)) {
      let ident = '';
      while (i < expr.length && /[a-zA-Z0-9_]/.test(expr[i])) {
        ident += expr[i++];
      }
      tokens.push({ type: 'ident', value: ident });
      continue;
    }
    if (ch === '+' || ch === '-' || ch === '*' || ch === '/') {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }
    if (ch === ',') {
      tokens.push({ type: 'comma' });
      i++;
      continue;
    }
    throw new Error(`Unexpected character "${ch}"`);
  }

  return tokens;
}

export interface FormulaEvalResult {
  status: 'valid' | 'error';
  numericValue?: number;
  formattedOutput: string;
  errorMessage?: string;
}

export function evaluateFormulaExpression(
  expression: string,
  formulaName = '',
  overrides: Record<string, number> = {}
): FormulaEvalResult {
  const trimmed = expression.trim();
  if (!trimmed) {
    return { status: 'error', formattedOutput: 'Empty expression', errorMessage: 'Expression is empty' };
  }

  const varMap = new Map<string, number>();
  for (const v of LIVE_METRIC_VARIABLES) {
    varMap.set(v.key.toLowerCase(), v.value);
  }
  for (const [k, v] of Object.entries(overrides)) {
    varMap.set(k.toLowerCase(), v);
  }

  try {
    const tokens = tokenize(trimmed);
    if (tokens.length === 0) {
      return { status: 'error', formattedOutput: 'Empty expression', errorMessage: 'Empty expression' };
    }

    let pos = 0;
    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    function parseExpression(): number {
      let left = parseTerm();
      while (peek()?.type === 'op' && (peek() as { type: 'op'; value: string }).value.match(/^[+-]$/)) {
        const op = (consume() as { type: 'op'; value: '+' | '-' }).value;
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }

    function parseTerm(): number {
      let left = parseUnary();
      while (peek()?.type === 'op' && (peek() as { type: 'op'; value: string }).value.match(/^[*/]$/)) {
        const op = (consume() as { type: 'op'; value: '*' | '/' }).value;
        const right = parseUnary();
        if (op === '/') {
          if (right === 0) throw new Error('Division by zero');
          left = left / right;
        } else {
          left = left * right;
        }
      }
      return left;
    }

    function parseUnary(): number {
      const tok = peek();
      if (tok?.type === 'op' && (tok.value === '+' || tok.value === '-')) {
        consume();
        const val = parseUnary();
        return tok.value === '-' ? -val : val;
      }
      return parsePrimary();
    }

    function parsePrimary(): number {
      const tok = peek();
      if (!tok) throw new Error('Unexpected end of expression');

      if (tok.type === 'num') {
        consume();
        return tok.value;
      }

      if (tok.type === 'lparen') {
        consume();
        const val = parseExpression();
        if (peek()?.type !== 'rparen') throw new Error('Missing closing ")"');
        consume();
        return val;
      }

      if (tok.type === 'ident') {
        consume();
        // Function call
        if (peek()?.type === 'lparen') {
          consume();
          const args: number[] = [];
          if (peek()?.type !== 'rparen') {
            args.push(parseExpression());
            while (peek()?.type === 'comma') {
              consume();
              args.push(parseExpression());
            }
          }
          if (peek()?.type !== 'rparen') throw new Error(`Missing ")" after ${tok.value}(...)`);
          consume();

          const fn = tok.value.toUpperCase();
          if (args.length === 0) throw new Error(`${fn}() requires at least 1 argument`);
          switch (fn) {
            case 'SUM':
              return args.reduce((a, b) => a + b, 0);
            case 'AVG':
              return args.reduce((a, b) => a + b, 0) / args.length;
            case 'MIN':
              return Math.min(...args);
            case 'MAX':
              return Math.max(...args);
            case 'ROUND': {
              const digits = args[1] ?? 2;
              const factor = Math.pow(10, digits);
              return Math.round(args[0] * factor) / factor;
            }
            default:
              throw new Error(`Unknown function "${tok.value}"`);
          }
        }

        const resolved = varMap.get(tok.value.toLowerCase());
        if (resolved === undefined) {
          throw new Error(`Unknown metric "${tok.value}"`);
        }
        return resolved;
      }

      throw new Error('Invalid syntax');
    }

    const result = parseExpression();
    if (pos < tokens.length) {
      throw new Error('Unexpected trailing tokens');
    }
    if (!Number.isFinite(result)) {
      throw new Error('Result is not finite');
    }

    return {
      status: 'valid',
      numericValue: result,
      formattedOutput: formatFormulaResult(result, formulaName, trimmed)
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Syntax error';
    return {
      status: 'error',
      formattedOutput: `Err: ${msg}`,
      errorMessage: msg
    };
  }
}

export function formatFormulaResult(value: number, formulaName: string, expression: string): string {
  const hint = `${formulaName} ${expression}`.toLowerCase();
  if (hint.includes('runway') || hint.includes('payback') || hint.includes('month')) {
    return `${value.toFixed(1)} Months`;
  }
  if (hint.includes('pct') || hint.includes('rate') || hint.includes('ratio') || hint.includes('margin')) {
    const pct = Math.abs(value) <= 2 ? value * 100 : value;
    return `${pct.toFixed(1)}%`;
  }
  if (Math.abs(value) >= 1000) {
    return `$${Math.round(value).toLocaleString('en-US')}`;
  }
  return Number.isInteger(value) ? `$${value.toLocaleString('en-US')}` : `$${value.toFixed(2)}`;
}
