import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Globe } from 'lucide-react';
import { useCurrency, CURRENCY_MAP, setManualCurrency, type CurrencyInfo } from '@/hooks/use-currency';
import { cn } from '@/lib/utils';

interface CurrencySelectorProps {
  className?: string;
  variant?: 'default' | 'compact';
}

export function CurrencySelector({ className, variant = 'default' }: CurrencySelectorProps) {
  const { currency, isLoading } = useCurrency();
  const [isOpen, setIsOpen] = useState(false);

  // Popular currencies for quick access
  const popularCurrencies = [
    'USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CNY', 'INR'
  ];

  // Get all unique currencies from the map
  const allCurrencies = Array.from(
    new Map(
      Object.values(CURRENCY_MAP).map(curr => [curr.code, curr])
    ).values()
  ).sort((a, b) => a.code.localeCompare(b.code));

  const handleCurrencySelect = (selectedCurrency: CurrencyInfo) => {
    setManualCurrency(selectedCurrency);
    setIsOpen(false);
  };

  if (isLoading) {
    return (
      <div className={cn('animate-pulse', className)}>
        <div className="h-8 w-16 bg-muted rounded"></div>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className={cn('h-8 px-2', className)}>
            <Globe className="h-3 w-3 mr-1" />
            <span className="text-xs font-medium">{currency.code}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 max-h-80 overflow-y-auto">
          {allCurrencies.map(currencyInfo => (
            <DropdownMenuItem
              key={currencyInfo.code}
              onClick={() => handleCurrencySelect(currencyInfo)}
              className={cn(
                "cursor-pointer",
                currency.code === currencyInfo.code && "bg-accent text-accent-foreground"
              )}
            >
              <span className="mr-2">{currencyInfo.symbol}</span>
              <span>{currencyInfo.code}</span>
              <span className="ml-auto text-xs text-muted-foreground">
                {currencyInfo.country}
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className={cn('justify-start', className)}>
          <Globe className="h-4 w-4 mr-2" />
          <span className="mr-2">{currency.symbol}</span>
          <span className="font-medium">{currency.code}</span>
          <span className="ml-auto text-xs text-muted-foreground">
            {currency.country}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72 max-h-80 overflow-y-auto">
        <div className="px-2 py-1.5">
          <p className="text-xs font-medium text-muted-foreground mb-2">Popular Currencies</p>
          <div className="grid grid-cols-2 gap-1">
            {popularCurrencies.map(code => {
              const currencyInfo = CURRENCY_MAP[Object.keys(CURRENCY_MAP).find(k => CURRENCY_MAP[k].code === code) || 'US'];
              if (!currencyInfo) return null;
              
              return (
                <DropdownMenuItem
                  key={code}
                  onClick={() => handleCurrencySelect(currencyInfo)}
                  className={cn(
                    "cursor-pointer col-span-1",
                    currency.code === code && "bg-accent text-accent-foreground"
                  )}
                >
                  <span className="mr-2">{currencyInfo.symbol}</span>
                  <span>{code}</span>
                </DropdownMenuItem>
              );
            })}
          </div>
        </div>
        
        <div className="border-t border-border/50 my-2"></div>
        
        <div className="px-2 py-1.5">
          <p className="text-xs font-medium text-muted-foreground mb-2">All Currencies</p>
          {allCurrencies.map(currencyInfo => (
            <DropdownMenuItem
              key={currencyInfo.code}
              onClick={() => handleCurrencySelect(currencyInfo)}
              className={cn(
                "cursor-pointer",
                currency.code === currencyInfo.code && "bg-accent text-accent-foreground"
              )}
            >
              <span className="mr-2">{currencyInfo.symbol}</span>
              <span>{currencyInfo.code}</span>
              <span className="ml-auto text-xs text-muted-foreground">
                {currencyInfo.country}
              </span>
            </DropdownMenuItem>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
