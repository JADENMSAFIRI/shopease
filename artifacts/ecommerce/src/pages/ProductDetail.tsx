import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { Star, Truck, RefreshCw, Heart, Plus, Minus, ShieldCheck } from "lucide-react";
import { useGetProduct, useAddToCart, useAddToWishlist, useGetWishlist, getGetCartQueryKey, getGetWishlistQueryKey, useGetProductReviews, useCreateReview } from "@workspace/api-client-react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useCurrency } from "@/hooks/use-currency";
import { useExchangeRates } from "@/services/exchange-rates";
import { formatCurrency } from "@/lib/currency";
import { ReviewForm } from "@/components/ReviewForm";
import { ReviewCard } from "@/components/ReviewCard";

export default function ProductDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const { currency } = useCurrency();
  const { convertCurrency, isLoading: isRatesLoading } = useExchangeRates();
  
  const [quantity, setQuantity] = useState(1);

  const { data: product, isLoading, isError } = useGetProduct(Number(id));
  const { data: wishlist } = useGetWishlist({ 
    query: { 
      enabled: isAuthenticated,
      queryKey: ['wishlist']
    }
  });
  const { data: reviews, isLoading: reviewsLoading } = useGetProductReviews(Number(id), {
    query: { 
      enabled: !!Number(id),
      queryKey: ['reviews', Number(id)]
    }
  });
  
  const isInWishlist = wishlist?.some(item => item.productId === Number(id));

  const { mutate: addToCart, isPending: isAddingToCart } = useAddToCart({
    mutation: {
      onSuccess: () => {
        toast({ title: "Added to cart", description: `${product?.name} added to your bag.` });
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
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

  const handleAddToCart = () => {
    if (!isAuthenticated) return setLocation("/login");
    addToCart({ data: { productId: Number(id), quantity } });
  };

  const handleWishlist = () => {
    if (!isAuthenticated) return setLocation("/login");
    if (!isInWishlist) addToWishlist({ productId: Number(id) });
  };

  if (isLoading) return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-12 animate-pulse grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="aspect-square bg-secondary/50 rounded-3xl"></div>
        <div className="space-y-6 pt-8">
          <div className="h-10 bg-secondary/50 rounded w-2/3"></div>
          <div className="h-6 bg-secondary/50 rounded w-1/4"></div>
          <div className="h-24 bg-secondary/50 rounded w-full"></div>
          <div className="h-12 bg-secondary/50 rounded w-full mt-10"></div>
        </div>
      </div>
    </Layout>
  );

  if (isError || !product) return (
    <Layout>
      <div className="py-32 text-center">
        <h2 className="text-2xl font-bold">Product not found</h2>
        <Button onClick={() => setLocation('/products')} className="mt-4">Back to Shop</Button>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
          {/* Image Gallery */}
          <div className="flex flex-col gap-4">
            <div className="aspect-[4/5] sm:aspect-square w-full overflow-hidden rounded-3xl bg-secondary/20">
              <img
                src={product.imageUrl || `https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=1000&fit=crop`}
                alt={product.name}
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>

          {/* Details */}
          <div className="flex flex-col pt-4 sm:pt-8">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-medium text-primary uppercase tracking-wider">{product.category?.name}</span>
            </div>
            
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground">
              {product.name}
            </h1>
            
            <div className="mt-4 flex items-center gap-4">
              <p className="text-2xl font-semibold text-foreground">
                {isRatesLoading ? (
                  `$${product.price.toFixed(2)}`
                ) : (
                  formatCurrency(
                    convertCurrency(Number(product.price), 'USD', currency.code),
                    currency
                  )
                )}
              </p>
              <div className="flex items-center gap-1 bg-secondary/50 px-2 py-1 rounded-full text-sm">
                <Star className="h-4 w-4 fill-accent text-accent" />
                <span className="font-medium">{product.averageRating?.toFixed(1) || "5.0"}</span>
                <span className="text-muted-foreground">({product.reviewCount || 0})</span>
              </div>
            </div>

            <p className="mt-6 text-base text-muted-foreground leading-relaxed">
              {product.description || "A beautiful essential designed for everyday use. Crafted with care and built to last."}
            </p>

            <div className="mt-10 flex flex-col gap-6">
              <div className="flex items-center gap-4">
                <span className="font-semibold">Quantity</span>
                <div className="flex items-center rounded-full border border-border p-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => setQuantity(Math.max(1, quantity - 1))}>
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-8 text-center font-medium">{quantity}</span>
                  <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <span className="text-sm text-muted-foreground ml-2">{product.stock} available</span>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-border/50">
                <Button 
                  size="lg" 
                  className="flex-1 rounded-full h-14 text-base shadow-lg bg-primary hover:bg-primary/90"
                  onClick={handleAddToCart}
                  disabled={isAddingToCart || product.stock === 0}
                >
                  {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className={cn("rounded-full h-14 w-full sm:w-14 sm:px-0 flex-shrink-0", isInWishlist && "border-primary text-primary")}
                  onClick={handleWishlist}
                >
                  <Heart className={cn("h-5 w-5", isInWishlist && "fill-primary")} />
                  <span className="sm:hidden ml-2">{isInWishlist ? "Saved" : "Save to Wishlist"}</span>
                </Button>
              </div>
            </div>

            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-border/50 pt-8">
              <div className="flex items-start gap-3">
                <Truck className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <h4 className="font-semibold text-sm">Free Delivery</h4>
                  <p className="text-xs text-muted-foreground">On orders over $100</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <RefreshCw className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <h4 className="font-semibold text-sm">30 Days Return</h4>
                  <p className="text-xs text-muted-foreground">Easy, hassle-free returns</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <h4 className="font-semibold text-sm">2 Year Warranty</h4>
                  <p className="text-xs text-muted-foreground">Guaranteed quality</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-24 pt-16 border-t border-border/50">
          <h2 className="font-display text-3xl font-bold mb-8">Customer Reviews</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Review Form */}
            <div className="lg:col-span-1">
              <ReviewForm 
                productId={Number(id)} 
                onSuccess={() => {
                  queryClient.invalidateQueries({ queryKey: ['reviews', Number(id)] });
                }}
              />
            </div>

            {/* Reviews List */}
            <div className="lg:col-span-2">
              {reviewsLoading ? (
                <div className="space-y-8">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex gap-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <div key={i} className="h-4 w-4 bg-gray-200 rounded"></div>
                          ))}
                        </div>
                        <div className="h-4 w-24 bg-gray-200 rounded"></div>
                      </div>
                      <div className="h-3 w-32 bg-gray-200 rounded mb-1"></div>
                      <div className="h-16 w-full bg-gray-200 rounded mb-3"></div>
                    </div>
                  ))}
                </div>
              ) : reviews && reviews.length > 0 ? (
                <div className="space-y-8">
                  {reviews.map((review) => (
                    <ReviewCard key={review.id} review={review} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted-foreground text-lg">No reviews yet.</p>
                  <p className="text-muted-foreground">Be the first to review this product!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
