import { QuarterData, Company } from '@/types';
import { sampleCompanies } from './sampleData';

const STORAGE_KEY_PREFIX = 'fvpl-fvoci-';

function getStorageKey(year: number, quarter: number): string {
  return `${STORAGE_KEY_PREFIX}${year}-${quarter}Q`;
}

export function loadQuarterData(year: number, quarter: number): QuarterData {
  if (typeof window === 'undefined') {
    return { year, quarter, companies: [], lastModified: new Date().toISOString() };
  }

  const key = getStorageKey(year, quarter);
  const stored = localStorage.getItem(key);

  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      // corrupted data, return fresh
    }
  }

  // For 2025 4Q, load sample data
  if (year === 2025 && quarter === 4) {
    const data: QuarterData = {
      year,
      quarter,
      companies: sampleCompanies,
      lastModified: new Date().toISOString(),
    };
    saveQuarterData(data);
    return data;
  }

  return { year, quarter, companies: [], lastModified: new Date().toISOString() };
}

export function saveQuarterData(data: QuarterData): void {
  if (typeof window === 'undefined') return;
  const key = getStorageKey(data.year, data.quarter);
  data.lastModified = new Date().toISOString();
  localStorage.setItem(key, JSON.stringify(data));
}

export function generateId(): string {
  return `c-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function computeNetBookValue(company: Company): number {
  return Math.round(company.totalEquity * company.shareholdingRatio / 100);
}
