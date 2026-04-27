import { Link, useLocation } from "wouter";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAddToCart, useAddToWishlist, useRemoveFromWishlist, useGetWishlist, getGetCartQueryKey, getGetWishlistQueryKey } from "@workspace/api-client-react";
import type { Product } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { useCurrency } from "@/hooks/use-currency";
import { useExchangeRates } from "@/services/exchange-rates";
import { formatCurrency } from "@/lib/currency";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { currency } = useCurrency();
  const { convertCurrency, isLoading: isRatesLoading } = useExchangeRates();

  const { data: wishlist } = useGetWishlist({
    query: { 
      enabled: isAuthenticated,
      queryKey: ['wishlist']
    }
  });
  
  const isInWishlist = wishlist?.some(item => item.productId === product.id);

  const { mutate: addToCart, isPending: isAddingToCart } = useAddToCart({
    mutation: {
      onSuccess: () => {
        toast({ title: "Added to cart", description: `${product.name} added to your bag.` });
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      },
      onError: () => {
        toast({ title: "Failed to add to cart", variant: "destructive" });
      }
    }
  });

  const { mutate: addToWishlist } = useAddToWishlist({
    mutation: {
      onSuccess: () => {
        toast({ title: "Saved to wishlist" });
        queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey() });
      }
    }
  });

  const { mutate: removeFromWishlist } = useRemoveFromWishlist({
    mutation: {
      onSuccess: () => {
        toast({ title: "Removed from wishlist" });
        queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey() });
      }
    }
  });

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setLocation("/login");
      return;
    }
    addToCart({ data: { productId: product.id, quantity: 1 } });
  };

  const toggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setLocation("/login");
      return;
    }
    if (isInWishlist) {
      removeFromWishlist({ productId: product.id });
    } else {
      addToWishlist({ productId: product.id });
    }
  };

  return (
    <Link href={`/products/${product.id}`} className="group flex flex-col gap-4">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-secondary/30">
        {/* Placeholder image if imageUrl is missing */}
        <img
          src={product.imageUrl || `https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=800&fit=crop`}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />
        
        {/* Actions Overlay */}
        <div className="absolute inset-0 flex items-end justify-between p-4 opacity-0 bg-gradient-to-t from-black/50 to-transparent transition-opacity duration-300 group-hover:opacity-100">
          <Button 
            size="icon" 
            variant="secondary" 
            className="h-10 w-10 rounded-full shadow-lg"
            onClick={toggleWishlist}
          >
            <Heart className={cn("h-5 w-5 transition-colors", isInWishlist ? "fill-primary text-primary" : "text-foreground")} />
          </Button>
          <Button 
            className="h-10 rounded-full px-6 shadow-lg bg-primary hover:bg-primary/90"
            onClick={handleAddToCart}
            disabled={isAddingToCart || product.stock === 0}
          >
            {product.stock === 0 ? "Out of Stock" : (
              <>
                <ShoppingBag className="mr-2 h-4 w-4" />
                Add
              </>
            )}
          </Button>
        </div>
      </div>
      
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <h3 className="font-medium text-foreground line-clamp-1">{product.name}</h3>
          <span className="font-semibold text-primary">
            {isRatesLoading ? (
              `$${product.price.toFixed(2)}`
            ) : (
              formatCurrency(
                convertCurrency(Number(product.price), 'USD', currency.code),
                currency
              )
            )}
          </span>
        </div>
        <div className="flex items-center text-sm text-muted-foreground">
          <Star className="mr-1 h-3.5 w-3.5 fill-accent text-accent" />
          <span>{product.averageRating?.toFixed(1) || "5.0"}</span>
          <span className="mx-1.5">&middot;</span>
          <span>{product.reviewCount || 0} reviews</span>
        </div>
      </div>
    </Link>
  );
}
