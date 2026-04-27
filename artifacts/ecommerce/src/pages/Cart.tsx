import { Link, useLocation } from "wouter";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react";
import { useGetCart, useUpdateCartItem, useRemoveFromCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useCurrency } from "@/hooks/use-currency";
import { useExchangeRates } from "@/services/exchange-rates";
import { formatCurrency } from "@/lib/currency";

export default function Cart() {
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const { currency } = useCurrency();
  const { convertCurrency, isLoading: isRatesLoading } = useExchangeRates();

  const { data: cart, isLoading } = useGetCart({
    query: { 
      enabled: isAuthenticated,
      queryKey: ['cart']
    }
  });

  const { mutate: updateItem } = useUpdateCartItem({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() })
    }
  });

  const { mutate: removeItem } = useRemoveFromCart({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() })
    }
  });

  if (!isAuthenticated) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-32 text-center px-4">
          <ShoppingBag className="h-16 w-16 text-muted-foreground mb-6" />
          <h2 className="font-display text-2xl font-bold">Sign in to view your cart</h2>
          <Button onClick={() => setLocation("/login")} className="mt-6 rounded-full px-8">Log In</Button>
        </div>
      </Layout>
    );
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 py-16 animate-pulse space-y-8">
          <div className="h-8 bg-secondary/50 w-48 rounded"></div>
          <div className="h-32 bg-secondary/50 rounded-2xl w-full"></div>
          <div className="h-32 bg-secondary/50 rounded-2xl w-full"></div>
        </div>
      </Layout>
    );
  }

  const isEmpty = !cart?.items?.length;

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 md:py-20">
        <h1 className="font-display text-4xl font-bold tracking-tight mb-10">Shopping Cart</h1>
        
        {isEmpty ? (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-secondary/20 rounded-3xl border border-border/50">
            <ShoppingBag className="h-16 w-16 text-muted-foreground mb-6" />
            <h2 className="text-2xl font-semibold">Your cart is empty</h2>
            <p className="mt-2 text-muted-foreground max-w-sm">Looks like you haven't added anything yet.</p>
            <Link href="/products">
              <Button size="lg" className="mt-8 rounded-full shadow-lg">Start Shopping</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-8 space-y-6">
              {cart.items.map((item) => (
                <div key={item.id} className="flex flex-col sm:flex-row items-start sm:items-center gap-6 p-6 bg-card rounded-2xl border border-border/50 shadow-sm">
                  <Link href={`/products/${item.productId}`} className="shrink-0">
                    <div className="h-24 w-24 sm:h-32 sm:w-32 rounded-xl bg-secondary/30 overflow-hidden">
                      <img 
                        src={item.product?.imageUrl || `https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop`} 
                        alt={item.product?.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </Link>
                  
                  <div className="flex-1 flex flex-col sm:flex-row justify-between w-full">
                    <div className="space-y-1">
                      <Link href={`/products/${item.productId}`} className="font-semibold hover:text-primary transition-colors text-lg">
                        {item.product?.name}
                      </Link>
                      <p className="text-primary font-medium">
                      {isRatesLoading ? (
                        `$${item.product?.price.toFixed(2)}`
                      ) : (
                        formatCurrency(
                          convertCurrency(Number(item.product?.price || 0), 'USD', currency.code),
                          currency
                        )
                      )}
                    </p>
                    </div>
                    
                    <div className="flex items-center justify-between sm:justify-end gap-6 mt-4 sm:mt-0 w-full sm:w-auto">
                      <div className="flex items-center rounded-full border border-border p-1 bg-background">
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => updateItem({ productId: item.productId, data: { quantity: Math.max(1, item.quantity - 1) } })}>
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => updateItem({ productId: item.productId, data: { quantity: item.quantity + 1 } })}>
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      
                      <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 hover:text-destructive rounded-full" onClick={() => removeItem({ productId: item.productId })}>
                        <Trash2 className="h-5 w-5" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4 bg-secondary/20 rounded-3xl p-8 border border-border/50 sticky top-24">
              <h3 className="font-display text-2xl font-bold mb-6">Order Summary</h3>
              
              <div className="space-y-4 text-sm mb-6">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal ({cart.itemCount} items)</span>
                  <span className="font-medium">
                    {isRatesLoading ? (
                      `$${cart.total.toFixed(2)}`
                    ) : (
                      formatCurrency(
                        convertCurrency(Number(cart.total), 'USD', currency.code),
                        currency
                      )
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="font-medium text-green-600">Free</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax</span>
                  <span className="font-medium">Calculated at checkout</span>
                </div>
              </div>
              
              <div className="border-t border-border/50 pt-4 mb-8 flex justify-between items-center">
                <span className="font-bold text-lg">Total</span>
                <span className="font-display font-bold text-2xl text-primary">
                  {isRatesLoading ? (
                    `$${cart.total.toFixed(2)}`
                  ) : (
                    formatCurrency(
                      convertCurrency(Number(cart.total), 'USD', currency.code),
                      currency
                    )
                  )}
                </span>
              </div>
              
              <Link href="/checkout">
                <Button size="lg" className="w-full rounded-full h-14 text-base shadow-lg">
                  Proceed to Checkout <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
