import { parseExpiryDate, formatExpiryForDisplay } from '../lib/ocr/expiryParser';

describe('parseExpiryDate', () => {
  it('parses "EXP: 12/2025" correctly', () => {
    const result = parseExpiryDate('EXP: 12/2025');
    expect(result).not.toBeNull();
    expect(result!.getMonth()).toBe(11); // December = index 11
    expect(result!.getFullYear()).toBe(2025);
  });

  it('parses "EXP: 06-2026" correctly', () => {
    const result = parseExpiryDate('EXP: 06-2026');
    expect(result).not.toBeNull();
    expect(result!.getMonth()).toBe(5);
    expect(result!.getFullYear()).toBe(2026);
  });

  it('parses "EXP 03/27" (2-digit year)', () => {
    const result = parseExpiryDate('EXP 03/27');
    expect(result).not.toBeNull();
    expect(result!.getMonth()).toBe(2);
    expect(result!.getFullYear()).toBe(2027);
  });

  it('parses "MFD: 01/24 EXP: 01/26"', () => {
    const result = parseExpiryDate('MFD: 01/24 EXP: 01/26');
    expect(result).not.toBeNull();
    expect(result!.getMonth()).toBe(0);
    expect(result!.getFullYear()).toBe(2026);
  });

  it('parses "Use before: Dec 2025"', () => {
    const result = parseExpiryDate('Use before: Dec 2025');
    expect(result).not.toBeNull();
    expect(result!.getMonth()).toBe(11);
    expect(result!.getFullYear()).toBe(2025);
  });

  it('parses "USE BY 08/2026"', () => {
    const result = parseExpiryDate('USE BY 08/2026');
    expect(result).not.toBeNull();
    expect(result!.getMonth()).toBe(7);
    expect(result!.getFullYear()).toBe(2026);
  });

  it('parses "122025" (MMYYYY)', () => {
    const result = parseExpiryDate('122025');
    expect(result).not.toBeNull();
    expect(result!.getMonth()).toBe(11);
    expect(result!.getFullYear()).toBe(2025);
  });

  it('parses "06/28" (MM/YY)', () => {
    const result = parseExpiryDate('06/28');
    expect(result).not.toBeNull();
    expect(result!.getMonth()).toBe(5);
    expect(result!.getFullYear()).toBe(2028);
  });

  it('parses "EXP:12/2025" (no space)', () => {
    const result = parseExpiryDate('EXP:12/2025');
    expect(result).not.toBeNull();
    expect(result!.getMonth()).toBe(11);
    expect(result!.getFullYear()).toBe(2025);
  });

  it('parses "exp 12/2025" (lowercase)', () => {
    const result = parseExpiryDate('exp 12/2025');
    expect(result).not.toBeNull();
    expect(result!.getMonth()).toBe(11);
    expect(result!.getFullYear()).toBe(2025);
  });

  it('returns a past date (not null) for expired medicines', () => {
    const result = parseExpiryDate('EXP: 01/2020');
    // Past but within reasonable range; should return date object
    // The parser doesn't filter out past dates, only far future ones
    expect(result).not.toBeNull();
    expect(result!.getFullYear()).toBe(2020);
  });

  it('returns null for dates more than 5 years in the future', () => {
    const farFuture = new Date();
    farFuture.setFullYear(farFuture.getFullYear() + 10);
    const yr = farFuture.getFullYear();
    const result = parseExpiryDate(`EXP: 06/${yr}`);
    expect(result).toBeNull();
  });

  it('returns null for garbage text', () => {
    const result = parseExpiryDate('Hello world! No date here.');
    expect(result).toBeNull();
  });

  it('parses multiple dates and picks the first valid one', () => {
    const result = parseExpiryDate('Batch 001 EXP: 03/2025 also mentions EXP: 06/2026');
    expect(result).not.toBeNull();
    expect(result!.getMonth()).toBe(2);
    expect(result!.getFullYear()).toBe(2025);
  });

  it('parses "01-2026" (MM-YYYY standalone)', () => {
    const result = parseExpiryDate('01-2026');
    expect(result).not.toBeNull();
    expect(result!.getMonth()).toBe(0);
    expect(result!.getFullYear()).toBe(2026);
  });
});

describe('formatExpiryForDisplay', () => {
  it('formats date as MM/YYYY', () => {
    const date = new Date(2025, 11, 31); // December 2025
    expect(formatExpiryForDisplay(date)).toBe('12/2025');
  });

  it('pads single-digit months with zero', () => {
    const date = new Date(2026, 2, 31); // March 2026
    expect(formatExpiryForDisplay(date)).toBe('03/2026');
  });
});
