const MONTH_NAMES: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};

function buildDate(month: number, year: number): Date | null {
  if (month < 1 || month > 12) return null;
  if (year < 2000 || year > 2100) return null;
  const d = new Date(year, month - 1, 1);
  d.setMonth(d.getMonth() + 1);
  d.setDate(d.getDate() - 1);
  return d;
}

function normalizeYear(y: number): number {
  if (y >= 0 && y <= 99) {
    return y >= 30 ? 1900 + y : 2000 + y;
  }
  return y;
}

function isWithinFiveYears(date: Date): boolean {
  const fiveYearsFromNow = new Date();
  fiveYearsFromNow.setFullYear(fiveYearsFromNow.getFullYear() + 5);
  return date.getTime() <= fiveYearsFromNow.getTime();
}

interface ParsePattern {
  regex: RegExp;
  extract: (match: RegExpMatchArray) => Date | null;
}

const patterns: ParsePattern[] = [
  {
    // EXP: MM/YYYY or EXP: MM-YYYY or EXP MM/YYYY or EXP:12/2025
    regex: /exp[.:]\s*(\d{1,2})[\/\-](\d{4})/i,
    extract: (m) => buildDate(parseInt(m[1], 10), parseInt(m[2], 10)),
  },
  {
    // EXP MM/YY (2-digit year)
    regex: /exp[.:]\s*(\d{1,2})[\/\-](\d{2})(?!\d)/i,
    extract: (m) => buildDate(parseInt(m[1], 10), normalizeYear(parseInt(m[2], 10))),
  },
  {
    // MFD: MM/YY EXP: MM/YY — capture EXP part
    regex: /mfd[.:]\s*\d{1,2}[\/\-]\d{2,4}\s+exp[.:]\s*(\d{1,2})[\/\-](\d{2,4})/i,
    extract: (m) => {
      const yr = m[2].length === 2 ? normalizeYear(parseInt(m[2], 10)) : parseInt(m[2], 10);
      return buildDate(parseInt(m[1], 10), yr);
    },
  },
  {
    // Use before: MMM YYYY
    regex: /use\s+before[.:]\s*([a-z]{3})\s+(\d{4})/i,
    extract: (m) => {
      const mon = MONTH_NAMES[m[1].toLowerCase()];
      if (!mon) return null;
      return buildDate(mon, parseInt(m[2], 10));
    },
  },
  {
    // USE BY MM/YYYY
    regex: /use\s+by\s+(\d{1,2})[\/\-](\d{4})/i,
    extract: (m) => buildDate(parseInt(m[1], 10), parseInt(m[2], 10)),
  },
  {
    // MMYYYY (6 digits)
    regex: /\b(\d{2})(\d{4})\b/,
    extract: (m) => {
      const month = parseInt(m[1], 10);
      const year = parseInt(m[2], 10);
      if (month < 1 || month > 12) return null;
      return buildDate(month, year);
    },
  },
  {
    // MM/YYYY standalone
    regex: /\b(\d{1,2})\/(\d{4})\b/,
    extract: (m) => buildDate(parseInt(m[1], 10), parseInt(m[2], 10)),
  },
  {
    // MM-YYYY standalone
    regex: /\b(\d{1,2})-(\d{4})\b/,
    extract: (m) => buildDate(parseInt(m[1], 10), parseInt(m[2], 10)),
  },
  {
    // DD/MM/YYYY — parse as month/year when first two digits look like a day
    regex: /\b(\d{2})\/(\d{2})\/(\d{4})\b/,
    extract: (m) => {
      const first = parseInt(m[1], 10);
      const second = parseInt(m[2], 10);
      const year = parseInt(m[3], 10);
      // If first > 12 treat it as DD/MM/YYYY
      if (first > 12) return buildDate(second, year);
      return buildDate(second, year);
    },
  },
  {
    // MM/YY standalone (2-digit year)
    regex: /\b(\d{1,2})\/(\d{2})\b/,
    extract: (m) => buildDate(parseInt(m[1], 10), normalizeYear(parseInt(m[2], 10))),
  },
];

export function parseExpiryDate(text: string): Date | null {
  for (const pattern of patterns) {
    const match = text.match(pattern.regex);
    if (match !== null) {
      const date = pattern.extract(match);
      if (date !== null && isWithinFiveYears(date)) {
        return date;
      }
    }
  }
  return null;
}

export function formatExpiryForDisplay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${month}/${year}`;
}
