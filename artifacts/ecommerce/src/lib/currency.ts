import type { CurrencyInfo } from '@/hooks/use-currency';

interface FormatCurrencyOptions {
  showCurrencyCode?: boolean;
  showSymbol?: boolean;
  compact?: boolean;
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
}

export function formatCurrency(
  amount: number,
  currency: CurrencyInfo,
  options: FormatCurrencyOptions = {}
): string {
  const {
    showCurrencyCode = false,
    showSymbol = true,
    compact = false,
    minimumFractionDigits = 2,
    maximumFractionDigits = 2
  } = options;

  // Handle very small or very large numbers
  if (compact) {
    if (amount >= 1000000) {
      return `${showSymbol ? currency.symbol : ''}${(amount / 1000000).toFixed(maximumFractionDigits)}M${showCurrencyCode ? ` ${currency.code}` : ''}`;
    }
    if (amount >= 1000) {
      return `${showSymbol ? currency.symbol : ''}${(amount / 1000).toFixed(maximumFractionDigits)}K${showCurrencyCode ? ` ${currency.code}` : ''}`;
    }
  }

  // Special formatting for specific currencies
  switch (currency.code) {
    case 'JPY':
    case 'KRW':
    case 'VND':
    case 'CLP':
    case 'COP':
    case 'PYG':
      // These currencies typically don't show decimal places
      return `${showSymbol ? currency.symbol : ''}${Math.round(amount).toLocaleString()}${showCurrencyCode ? ` ${currency.code}` : ''}`;
    
    case 'EUR':
      return `${showSymbol ? currency.symbol : ''}${amount.toFixed(maximumFractionDigits).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.')}${showCurrencyCode ? ` ${currency.code}` : ''}`;
    
    case 'INR':
      // Indian numbering system
      const formattedINR = amount.toLocaleString('en-IN', {
        minimumFractionDigits,
        maximumFractionDigits
      });
      return `${showSymbol ? currency.symbol : ''}${formattedINR}${showCurrencyCode ? ` ${currency.code}` : ''}`;
    
    case 'BRL':
      // Brazilian real format
      const formattedBRL = amount.toLocaleString('pt-BR', {
        minimumFractionDigits,
        maximumFractionDigits
      });
      return `${showSymbol ? currency.symbol : ''}${formattedBRL}${showCurrencyCode ? ` ${currency.code}` : ''}`;
    
    default:
      // Standard formatting for most currencies
      const formattedAmount = amount.toLocaleString('en-US', {
        minimumFractionDigits,
        maximumFractionDigits
      });
      
      if (showSymbol && showCurrencyCode) {
        return `${currency.symbol}${formattedAmount} ${currency.code}`;
      } else if (showSymbol) {
        return `${currency.symbol}${formattedAmount}`;
      } else if (showCurrencyCode) {
        return `${formattedAmount} ${currency.code}`;
      } else {
        return formattedAmount;
      }
  }
}

export function formatPriceRange(
  minPrice: number,
  maxPrice: number,
  currency: CurrencyInfo,
  options: FormatCurrencyOptions = {}
): string {
  if (minPrice === maxPrice) {
    return formatCurrency(minPrice, currency, options);
  }
  
  const formattedMin = formatCurrency(minPrice, currency, options);
  const formattedMax = formatCurrency(maxPrice, currency, options);
  
  return `${formattedMin} - ${formattedMax}`;
}

export function parseCurrencyValue(
  value: string,
  currency: CurrencyInfo
): number {
  // Remove currency symbol and code
  let cleanValue = value
    .replace(new RegExp(`[${currency.symbol.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}]`, 'g'), '')
    .replace(new RegExp(`\\b${currency.code}\\b`, 'gi'), '')
    .trim();

  // Handle different decimal separators
  cleanValue = cleanValue.replace(/,/g, '.');
  
  const parsed = parseFloat(cleanValue);
  return isNaN(parsed) ? 0 : parsed;
}

export function getCurrencySymbol(currencyCode: string): string {
  const symbols: Record<string, string> = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    JPY: '¥',
    CNY: '¥',
    KRW: '₩',
    INR: '₹',
    AUD: 'A$',
    CAD: 'C$',
    NZD: 'NZ$',
    SGD: 'S$',
    HKD: 'HK$',
    CHF: 'CHF',
    SEK: 'kr',
    NOK: 'kr',
    DKK: 'kr',
    PLN: 'zł',
    CZK: 'Kč',
    HUF: 'Ft',
    RON: 'lei',
    BGN: 'лв',
    HRK: 'kn',
    RUB: '₽',
    TRY: '₺',
    BRL: 'R$',
    MXN: '$',
    ARS: '$',
    ZAR: 'R',
    THB: '฿',
    MYR: 'RM',
    PHP: '₱',
    IDR: 'Rp',
    VND: '₫',
    EGP: 'E£',
    NGN: '₦',
    KES: 'KSh',
    GHS: 'GH₵',
    ILS: '₪',
    AED: 'د.إ',
    SAR: '﷼',
    LBP: 'ل.ل',
  };

  return symbols[currencyCode] || currencyCode;
}

export function isRightToLeftCurrency(currencyCode: string): boolean {
  const rtlCurrencies = ['AED', 'SAR', 'IRR', 'IQD', 'JOD', 'KWD', 'LBP', 'OMR', 'QAR', 'SYP', 'YER'];
  return rtlCurrencies.includes(currencyCode);
}

export function getCurrencyLocale(currencyCode: string): string {
  const localeMap: Record<string, string> = {
    USD: 'en-US',
    EUR: 'de-DE',
    GBP: 'en-GB',
    JPY: 'ja-JP',
    CNY: 'zh-CN',
    KRW: 'ko-KR',
    INR: 'en-IN',
    AUD: 'en-AU',
    CAD: 'en-CA',
    NZD: 'en-NZ',
    SGD: 'en-SG',
    HKD: 'zh-HK',
    CHF: 'de-CH',
    SEK: 'sv-SE',
    NOK: 'nb-NO',
    DKK: 'da-DK',
    PLN: 'pl-PL',
    CZK: 'cs-CZ',
    HUF: 'hu-HU',
    RON: 'ro-RO',
    BGN: 'bg-BG',
    HRK: 'hr-HR',
    RUB: 'ru-RU',
    TRY: 'tr-TR',
    BRL: 'pt-BR',
    MXN: 'es-MX',
    ARS: 'es-AR',
    ZAR: 'en-ZA',
    THB: 'th-TH',
    MYR: 'ms-MY',
    PHP: 'en-PH',
    IDR: 'id-ID',
    VND: 'vi-VN',
    EGP: 'ar-EG',
    NGN: 'en-NG',
    KES: 'en-KE',
    GHS: 'en-GH',
    ILS: 'he-IL',
    AED: 'ar-AE',
    SAR: 'ar-SA',
    LBP: 'ar-LB',
  };

  return localeMap[currencyCode] || 'en-US';
}
