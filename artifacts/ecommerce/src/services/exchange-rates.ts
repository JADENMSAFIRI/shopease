import { useQuery, useQueryClient } from '@tanstack/react-query';

interface ExchangeRateResponse {
  rates: Record<string, number>;
  base: string;
  date: string;
}

const EXCHANGE_RATES_CACHE_KEY = 'exchange-rates';
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

// Fallback rates for when API is unavailable
const FALLBACK_RATES: Record<string, number> = {
  USD: 1,
  EUR: 0.85,
  GBP: 0.73,
  CAD: 1.25,
  AUD: 1.35,
  JPY: 110.0,
  CHF: 0.92,
  SEK: 8.5,
  NOK: 8.8,
  DKK: 6.3,
  INR: 74.0,
  SGD: 1.35,
  HKD: 7.8,
  CNY: 6.45,
  BRL: 5.2,
  MXN: 20.0,
  ARS: 98.0,
  ZAR: 15.0,
  NZD: 1.4,
  KRW: 1180.0,
  THB: 32.0,
  MYR: 4.2,
  PHP: 50.0,
  IDR: 14000.0,
  VND: 23000.0,
  EGP: 15.7,
  NGN: 410.0,
  KES: 110.0,
  GHS: 6.0,
  ILS: 3.2,
  AED: 3.67,
  SAR: 3.75,
  RUB: 74.0,
  TRY: 8.5,
  PLN: 3.9,
  CZK: 21.5,
  HUF: 310.0,
  RON: 4.3,
  BGN: 1.66,
  HRK: 6.3,
  LBP: 1500.0,
};

// Free exchange rate APIs (you might need to sign up for API keys)
const EXCHANGE_API_PROVIDERS = [
  {
    name: 'exchangerate-api',
    url: 'https://api.exchangerate-api.com/v4/latest/USD',
    transform: (data: any) => ({ rates: data.rates, base: 'USD', date: new Date().toISOString() })
  },
  {
    name: 'fixer',
    url: `https://api.fixer.io/latest?base=USD&access_key=${import.meta.env.VITE_FIXER_API_KEY}`,
    transform: (data: any) => ({ rates: data.rates, base: data.base, date: data.date })
  },
  {
    name: 'openexchangerates',
    url: `https://openexchangerates.org/api/latest.json?app_id=${import.meta.env.VITE_OPENEXCHANGE_API_KEY}&base=USD`,
    transform: (data: any) => ({ rates: data.rates, base: data.base, date: data.timestamp })
  }
];

async function fetchExchangeRates(): Promise<ExchangeRateResponse> {
  // Check cache first
  const cached = localStorage.getItem(EXCHANGE_RATES_CACHE_KEY);
  if (cached) {
    const { data, timestamp } = JSON.parse(cached);
    if (Date.now() - timestamp < CACHE_DURATION) {
      return data;
    }
  }

  let lastError: Error | null = null;

  // Try each API provider
  for (const provider of EXCHANGE_API_PROVIDERS) {
    try {
      const response = await fetch(provider.url);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      const transformedData = provider.transform(data);

      // Cache the successful response
      localStorage.setItem(EXCHANGE_RATES_CACHE_KEY, JSON.stringify({
        data: transformedData,
        timestamp: Date.now()
      }));

      return transformedData;
    } catch (error) {
      console.warn(`Failed to fetch rates from ${provider.name}:`, error);
      lastError = error as Error;
      continue;
    }
  }

  // All APIs failed, use fallback rates
  console.warn('All exchange rate APIs failed, using fallback rates:', lastError);
  
  const fallbackData: ExchangeRateResponse = {
    rates: FALLBACK_RATES,
    base: 'USD',
    date: new Date().toISOString()
  };

  // Cache fallback rates for a shorter duration
  localStorage.setItem(EXCHANGE_RATES_CACHE_KEY, JSON.stringify({
    data: fallbackData,
    timestamp: Date.now() - (CACHE_DURATION - 5 * 60 * 1000) // Cache for 5 minutes
  }));

  return fallbackData;
}

export function useExchangeRates() {
  const queryClient = useQueryClient();

  const {
    data: exchangeRates,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['exchange-rates'],
    queryFn: fetchExchangeRates,
    staleTime: CACHE_DURATION,
    refetchInterval: CACHE_DURATION,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  const convertCurrency = (amount: number, fromCurrency: string, toCurrency: string): number => {
    if (!exchangeRates) return amount;

    // If currencies are the same, no conversion needed
    if (fromCurrency === toCurrency) return amount;

    // Convert to USD first (base currency)
    const usdAmount = fromCurrency === 'USD' ? amount : amount / (exchangeRates.rates[fromCurrency] || 1);
    
    // Then convert from USD to target currency
    const convertedAmount = toCurrency === 'USD' ? usdAmount : usdAmount * (exchangeRates.rates[toCurrency] || 1);
    
    return convertedAmount;
  };

  const refreshRates = () => {
    // Clear cache and refetch
    localStorage.removeItem(EXCHANGE_RATES_CACHE_KEY);
    queryClient.invalidateQueries({ queryKey: ['exchange-rates'] });
  };

  return {
    exchangeRates,
    isLoading,
    error,
    convertCurrency,
    refreshRates,
    lastUpdated: exchangeRates?.date
  };
}
