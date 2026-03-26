import { Currency } from '@/types';

export function formatNumber(value: number, currency: Currency = 'KRW'): string {
  if (value === 0) return '-';
  return value.toLocaleString('ko-KR');
}

export function formatCurrency(value: number, currency: Currency): string {
  if (value === 0) return '-';
  const prefix = currency === 'KRW' ? '' : currency === 'USD' ? '$' : 'HK$';
  const suffix = currency === 'KRW' ? '' : '';
  return `${prefix}${value.toLocaleString('ko-KR')}${suffix}`;
}

export function getCurrencyLabel(currency: Currency): string {
  switch (currency) {
    case 'KRW': return 'KRW';
    case 'USD': return 'USD';
    case 'HKD': return 'HKD';
  }
}
