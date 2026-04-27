import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ShieldCheck } from "lucide-react";
import { useGetCart, useCreateOrder, getGetCartQueryKey } from "@workspace/api-client-react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useCurrency } from "@/hooks/use-currency";
import { useExchangeRates } from "@/services/exchange-rates";
import { formatCurrency } from "@/lib/currency";

const checkoutSchema = z.object({
  fullName: z.string().min(2, "Name is required"),
  email: z.string().email(),
  shippingAddress: z.string().min(10, "Please provide a complete address"),
  city: z.string().min(2, "City is required"),
  zipCode: z.string().min(4, "Zip code is required"),
});

export default function Checkout() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const { currency } = useCurrency();
  const { convertCurrency, isLoading: isRatesLoading } = useExchangeRates();

  const { data: cart } = useGetCart({
    query: { 
      enabled: isAuthenticated,
      queryKey: ['cart']
    }
  });

  const { mutate: createOrder, isPending } = useCreateOrder({
    mutation: {
      onSuccess: (data) => {
        toast({ title: "Order Placed Successfully!", description: "We'll send you a confirmation email shortly." });
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        setLocation(`/orders/${data.id}`);
      },
      onError: () => {
        toast({ title: "Failed to place order", variant: "destructive" });
      }
    }
  });

  const form = useForm<z.infer<typeof checkoutSchema>>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: "",
      email: "",
      shippingAddress: "",
      city: "",
      zipCode: "",
    }
  });

  if (!isAuthenticated || !cart || cart.items.length === 0) {
    setLocation("/cart");
    return null;
  }

  function onSubmit(values: z.infer<typeof checkoutSchema>) {
    const fullAddress = `${values.fullName}, ${values.shippingAddress}, ${values.city}, ${values.zipCode}`;
    createOrder({ data: { shippingAddress: fullAddress } });
  }

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="font-display text-4xl font-bold tracking-tight mb-10">Checkout</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7">
            <div className="bg-card rounded-3xl p-8 border border-border/50 shadow-sm">
              <h2 className="text-xl font-bold mb-6">Shipping Details</h2>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="fullName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input placeholder="John Doe" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Address</FormLabel>
                          <FormControl>
                            <Input placeholder="john@example.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="shippingAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Street Address</FormLabel>
                        <FormControl>
                          <Textarea placeholder="123 Main St, Apt 4B" className="resize-none" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City</FormLabel>
                          <FormControl>
                            <Input placeholder="New York" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="zipCode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>ZIP / Postal Code</FormLabel>
                          <FormControl>
                            <Input placeholder="10001" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="pt-6 border-t border-border/50 mt-8">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
                      <ShieldCheck className="h-4 w-4 text-green-600" />
                      Payments are secure and encrypted
                    </div>
                    <Button type="submit" size="lg" className="w-full h-14 rounded-full text-base shadow-lg" disabled={isPending}>
                      {isPending ? "Processing..." : `Place Order • ${
                        isRatesLoading ? 
                          `$${cart.total.toFixed(2)}` : 
                          formatCurrency(convertCurrency(Number(cart.total), 'USD', currency.code), currency)
                      }`}
                    </Button>
                  </div>
                </form>
              </Form>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-secondary/20 rounded-3xl p-8 border border-border/50 sticky top-24">
              <h3 className="font-display text-xl font-bold mb-6">Order Summary</h3>
              <div className="space-y-4 mb-6 max-h-[400px] overflow-y-auto pr-2">
                {cart.items.map(item => (
                  <div key={item.id} className="flex gap-4">
                    <div className="h-16 w-16 rounded-md bg-secondary overflow-hidden shrink-0">
                      <img src={item.product?.imageUrl || `https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&h=100&fit=crop`} className="w-full h-full object-cover" alt="" />
                    </div>
                    <div className="flex-1 text-sm">
                      <p className="font-medium">{item.product?.name}</p>
                      <p className="text-muted-foreground">Qty: {item.quantity}</p>
                    </div>
                    <div className="font-medium">
                      {isRatesLoading ? 
                        `$${((item.product?.price || 0) * item.quantity).toFixed(2)}` : 
                        formatCurrency(
                          convertCurrency((item.product?.price || 0) * item.quantity, 'USD', currency.code),
                          currency
                        )
                      }
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="space-y-3 text-sm pt-6 border-t border-border/50">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>
                    {isRatesLoading ? 
                      `$${cart.total.toFixed(2)}` : 
                      formatCurrency(convertCurrency(Number(cart.total), 'USD', currency.code), currency)
                    }
                  </span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span className="text-green-600">Free</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-foreground pt-4 border-t border-border/50">
                  <span>Total</span>
                  <span className="text-primary">
                    {isRatesLoading ? 
                      `$${cart.total.toFixed(2)}` : 
                      formatCurrency(convertCurrency(Number(cart.total), 'USD', currency.code), currency)
                    }
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
