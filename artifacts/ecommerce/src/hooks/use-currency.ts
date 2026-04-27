import { useState, useEffect } from 'react';

export interface CurrencyInfo {
  code: string;
  symbol: string;
  country: string;
}

export const CURRENCY_MAP: Record<string, CurrencyInfo> = {
  US: { code: 'USD', symbol: '$', country: 'United States' },
  GB: { code: 'GBP', symbol: '£', country: 'United Kingdom' },
  DE: { code: 'EUR', symbol: '€', country: 'Germany' },
  FR: { code: 'EUR', symbol: '€', country: 'France' },
  IT: { code: 'EUR', symbol: '€', country: 'Italy' },
  ES: { code: 'EUR', symbol: '€', country: 'Spain' },
  NL: { code: 'EUR', symbol: '€', country: 'Netherlands' },
  BE: { code: 'EUR', symbol: '€', country: 'Belgium' },
  AT: { code: 'EUR', symbol: '€', country: 'Austria' },
  CA: { code: 'CAD', symbol: 'C$', country: 'Canada' },
  AU: { code: 'AUD', symbol: 'A$', country: 'Australia' },
  JP: { code: 'JPY', symbol: '¥', country: 'Japan' },
  CH: { code: 'CHF', symbol: 'CHF', country: 'Switzerland' },
  SE: { code: 'SEK', symbol: 'kr', country: 'Sweden' },
  NO: { code: 'NOK', symbol: 'kr', country: 'Norway' },
  DK: { code: 'DKK', symbol: 'kr', country: 'Denmark' },
  IN: { code: 'INR', symbol: '₹', country: 'India' },
  SG: { code: 'SGD', symbol: 'S$', country: 'Singapore' },
  HK: { code: 'HKD', symbol: 'HK$', country: 'Hong Kong' },
  CN: { code: 'CNY', symbol: '¥', country: 'China' },
  BR: { code: 'BRL', symbol: 'R$', country: 'Brazil' },
  MX: { code: 'MXN', symbol: '$', country: 'Mexico' },
  AR: { code: 'ARS', symbol: '$', country: 'Argentina' },
  ZA: { code: 'ZAR', symbol: 'R', country: 'South Africa' },
  NZ: { code: 'NZD', symbol: 'NZ$', country: 'New Zealand' },
  KR: { code: 'KRW', symbol: '₩', country: 'South Korea' },
  TH: { code: 'THB', symbol: '฿', country: 'Thailand' },
  MY: { code: 'MYR', symbol: 'RM', country: 'Malaysia' },
  PH: { code: 'PHP', symbol: '₱', country: 'Philippines' },
  ID: { code: 'IDR', symbol: 'Rp', country: 'Indonesia' },
  VN: { code: 'VND', symbol: '₫', country: 'Vietnam' },
  EG: { code: 'EGP', symbol: 'E£', country: 'Egypt' },
  NG: { code: 'NGN', symbol: '₦', country: 'Nigeria' },
  KE: { code: 'KES', symbol: 'KSh', country: 'Kenya' },
  GH: { code: 'GHS', symbol: 'GH₵', country: 'Ghana' },
  IL: { code: 'ILS', symbol: '₪', country: 'Israel' },
  AE: { code: 'AED', symbol: 'د.إ', country: 'United Arab Emirates' },
  SA: { code: 'SAR', symbol: '﷼', country: 'Saudi Arabia' },
  RU: { code: 'RUB', symbol: '₽', country: 'Russia' },
  TR: { code: 'TRY', symbol: '₺', country: 'Turkey' },
  PL: { code: 'PLN', symbol: 'zł', country: 'Poland' },
  CZ: { code: 'CZK', symbol: 'Kč', country: 'Czech Republic' },
  HU: { code: 'HUF', symbol: 'Ft', country: 'Hungary' },
  RO: { code: 'RON', symbol: 'lei', country: 'Romania' },
  BG: { code: 'BGN', symbol: 'лв', country: 'Bulgaria' },
  HR: { code: 'HRK', symbol: 'kn', country: 'Croatia' },
  GR: { code: 'EUR', symbol: '€', country: 'Greece' },
  PT: { code: 'EUR', symbol: '€', country: 'Portugal' },
  FI: { code: 'EUR', symbol: '€', country: 'Finland' },
  IE: { code: 'EUR', symbol: '€', country: 'Ireland' },
  LU: { code: 'EUR', symbol: '€', country: 'Luxembourg' },
  SK: { code: 'EUR', symbol: '€', country: 'Slovakia' },
  SI: { code: 'EUR', symbol: '€', country: 'Slovenia' },
  EE: { code: 'EUR', symbol: '€', country: 'Estonia' },
  LV: { code: 'EUR', symbol: '€', country: 'Latvia' },
  LT: { code: 'EUR', symbol: '€', country: 'Lithuania' },
  CY: { code: 'EUR', symbol: '€', country: 'Cyprus' },
  MT: { code: 'EUR', symbol: '€', country: 'Malta' },
};

const DEFAULT_CURRENCY: CurrencyInfo = {
  code: 'USD',
  symbol: '$',
  country: 'United States'
};

export function useCurrency() {
  const [currency, setCurrency] = useState<CurrencyInfo>(DEFAULT_CURRENCY);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const detectCurrency = async () => {
      try {
        // Try to get currency from localStorage first
        const savedCurrency = localStorage.getItem('user-currency');
        if (savedCurrency) {
          const parsed = JSON.parse(savedCurrency);
          setCurrency(parsed);
          setIsLoading(false);
          return;
        }

        // Detect from browser locale
        const browserLocale = navigator.language || 'en-US';
        const localeCurrency = getCurrencyFromLocale(browserLocale);
        
        if (localeCurrency) {
          setCurrency(localeCurrency);
          localStorage.setItem('user-currency', JSON.stringify(localeCurrency));
          setIsLoading(false);
          return;
        }

        // Fallback to geolocation API
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            timeout: 10000,
            maximumAge: 3600000, // 1 hour
          });
        });

        // Use a reverse geocoding service to get country
        const response = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${position.coords.latitude}&longitude=${position.coords.longitude}&localityLanguage=en`
        );
        
        if (response.ok) {
          const data = await response.json();
          const countryCode = data.countryCode;
          const detectedCurrency = CURRENCY_MAP[countryCode] || DEFAULT_CURRENCY;
          
          setCurrency(detectedCurrency);
          localStorage.setItem('user-currency', JSON.stringify(detectedCurrency));
        }
      } catch (error) {
        console.warn('Currency detection failed, using default:', error);
        // Fall back to browser locale detection
        const browserLocale = navigator.language || 'en-US';
        const localeCurrency = getCurrencyFromLocale(browserLocale) || DEFAULT_CURRENCY;
        setCurrency(localeCurrency);
        localStorage.setItem('user-currency', JSON.stringify(localeCurrency));
      } finally {
        setIsLoading(false);
      }
    };

    detectCurrency();
  }, []);

  return { currency, isLoading };
}

function getCurrencyFromLocale(locale: string): CurrencyInfo | null {
  const localeMap: Record<string, string> = {
    'en-US': 'US',
    'en-GB': 'GB',
    'en-CA': 'CA',
    'en-AU': 'AU',
    'en-NZ': 'NZ',
    'en-IE': 'IE',
    'en-ZA': 'ZA',
    'en-IN': 'IN',
    'en-SG': 'SG',
    'en-HK': 'HK',
    'en-MY': 'MY',
    'en-PH': 'PH',
    'fr-FR': 'FR',
    'fr-CA': 'CA',
    'de-DE': 'DE',
    'de-AT': 'AT',
    'de-CH': 'CH',
    'it-IT': 'IT',
    'it-CH': 'CH',
    'es-ES': 'ES',
    'es-MX': 'MX',
    'es-AR': 'AR',
    'pt-PT': 'PT',
    'pt-BR': 'BR',
    'nl-NL': 'NL',
    'nl-BE': 'BE',
    'sv-SE': 'SE',
    'da-DK': 'DK',
    'nb-NO': 'NO',
    'fi-FI': 'FI',
    'pl-PL': 'PL',
    'cs-CZ': 'CZ',
    'hu-HU': 'HU',
    'ro-RO': 'RO',
    'bg-BG': 'BG',
    'hr-HR': 'HR',
    'sk-SK': 'SK',
    'sl-SI': 'SI',
    'et-EE': 'EE',
    'lv-LV': 'LV',
    'lt-LT': 'LT',
    'el-GR': 'GR',
    'tr-TR': 'TR',
    'ru-RU': 'RU',
    'ja-JP': 'JP',
    'ko-KR': 'KR',
    'zh-CN': 'CN',
    'zh-HK': 'HK',
    'zh-TW': 'TW',
    'th-TH': 'TH',
    'vi-VN': 'VN',
    'id-ID': 'ID',
    'ms-MY': 'MY',
    'ar-AE': 'AE',
    'ar-SA': 'SA',
    'he-IL': 'IL',
    'hi-IN': 'IN',
    'bn-IN': 'IN',
    'ta-IN': 'IN',
    'te-IN': 'IN',
    'ml-IN': 'IN',
    'kn-IN': 'IN',
    'gu-IN': 'IN',
    'pa-IN': 'IN',
    'mr-IN': 'IN',
    'or-IN': 'IN',
    'as-IN': 'IN',
  };

  const countryCode = localeMap[locale];
  return countryCode ? CURRENCY_MAP[countryCode] : null;
}

export function setManualCurrency(currency: CurrencyInfo) {
  localStorage.setItem('user-currency', JSON.stringify(currency));
  window.location.reload();
}
