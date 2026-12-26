const MONTHS: Record<string, string> = {
  january: '01',
  february: '02',
  march: '03',
  april: '04',
  may: '05',
  june: '06',
  july: '07',
  august: '08',
  september: '09',
  october: '10',
  november: '11',
  december: '12',
};

/**
 * Converts editorial date strings like "December 12, 2026" or "December 2026"
 * into strict ISO 8601 calendar dates ("2026-12-12" or "2026-12-01").
 * Throws on invalid input rather than silently inventing a fixed date.
 */
export function parseEditorialDateToIso(input: string): string {
  const trimmed = input.trim();

  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }

  const fullMatch = trimmed.match(/^([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})$/);
  if (fullMatch) {
    const month = MONTHS[fullMatch[1].toLowerCase()];
    const dayNum = Number(fullMatch[2]);
    const year = fullMatch[3];
    if (!month || dayNum < 1 || dayNum > 31) {
      throw new Error(`Invalid editorial date: "${input}"`);
    }
    return `${year}-${month}-${String(dayNum).padStart(2, '0')}`;
  }

  const monthYearMatch = trimmed.match(/^([A-Za-z]+)\s+(\d{4})$/);
  if (monthYearMatch) {
    const month = MONTHS[monthYearMatch[1].toLowerCase()];
    const year = monthYearMatch[2];
    if (!month) {
      throw new Error(`Invalid editorial month/year: "${input}"`);
    }
    return `${year}-${month}-01`;
  }

  throw new Error(`Unrecognized editorial date format: "${input}"`);
}

export function maxIsoDate(dates: string[]): string {
  if (dates.length === 0) {
    throw new Error('maxIsoDate requires at least one date');
  }
  return [...dates].sort().at(-1)!;
}
