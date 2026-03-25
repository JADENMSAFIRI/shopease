import { Layout } from "@/components/layout/Layout";
import { ProductCard } from "@/components/ProductCard";
import { useGetWishlist } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Heart } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Wishlist() {
  const { isAuthenticated } = useAuth();
  const { data: wishlist, isLoading } = useGetWishlist({
    query: { enabled: isAuthenticated }
  });

  if (!isAuthenticated) return null;

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 md:py-20">
        <h1 className="font-display text-4xl font-bold tracking-tight mb-10">Your Wishlist</h1>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {[1,2,3,4].map(i => <div key={i} className="aspect-[4/5] bg-secondary/50 rounded-2xl animate-pulse"></div>)}
          </div>
        ) : !wishlist?.length ? (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-secondary/20 rounded-3xl border border-border/50">
            <Heart className="h-16 w-16 text-muted-foreground mb-6" />
            <h2 className="text-2xl font-semibold">Your wishlist is empty</h2>
            <p className="mt-2 text-muted-foreground">Save items you love to find them later.</p>
            <Link href="/products">
              <Button className="mt-6 rounded-full px-8">Discover Products</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {wishlist.map(item => item.product && (
              <ProductCard key={item.id} product={item.product} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
