import { Link } from "wouter";
import { ArrowRight, Truck, ShieldCheck, RefreshCw } from "lucide-react";
import { useGetProducts } from "@workspace/api-client-react";
import { Layout } from "@/components/layout/Layout";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";

export default function Home() {
  const { data: featuredData, isLoading } = useGetProducts({ limit: 4, sortBy: "rating", sortOrder: "desc" });

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative h-[80vh] min-h-[600px] w-full overflow-hidden bg-secondary/50">
        <img 
          src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
          alt="Curated Collection" 
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative mx-auto flex h-full max-w-7xl items-center px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl text-white">
            <h1 className="font-display text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
              Elevate your <br/> everyday life.
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-white/90 max-w-xl leading-relaxed">
              Discover our carefully curated collection of premium essentials designed to bring beauty and function to your modern lifestyle.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link href="/products">
                <Button size="lg" className="h-14 px-8 text-base rounded-full bg-white text-black hover:bg-white/90">
                  Shop Collection
                </Button>
              </Link>
              <Link href="/products?categoryId=1">
                <Button size="lg" variant="outline" className="h-14 px-8 text-base rounded-full border-white text-white hover:bg-white/10 hover:text-white backdrop-blur-sm">
                  New Arrivals
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-b border-border/50 bg-background py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-primary">
                <Truck className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold">Free Shipping</h3>
                <p className="text-sm text-muted-foreground">On all orders over $100</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-primary">
                <RefreshCw className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold">30-Day Returns</h3>
                <p className="text-sm text-muted-foreground">No questions asked</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-primary">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold">Secure Checkout</h3>
                <p className="text-sm text-muted-foreground">100% protected payments</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Featured Favorites</h2>
              <p className="mt-2 text-muted-foreground">Our most loved pieces right now.</p>
            </div>
            <Link href="/products" className="hidden sm:flex items-center text-sm font-semibold text-primary hover:text-primary/80 transition-colors">
              View all <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 xl:gap-x-8">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="animate-pulse space-y-4">
                  <div className="aspect-[4/5] rounded-2xl bg-secondary/50"></div>
                  <div className="h-4 w-2/3 rounded bg-secondary/50"></div>
                  <div className="h-4 w-1/3 rounded bg-secondary/50"></div>
                </div>
              ))
            ) : featuredData?.products?.length ? (
              featuredData.products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))
            ) : (
              <p className="col-span-full text-center text-muted-foreground">No featured products found.</p>
            )}
          </div>
          
          <div className="mt-10 sm:hidden">
            <Link href="/products">
              <Button variant="outline" className="w-full rounded-full">
                View all products
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Promo Banner */}
      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-secondary/50 shadow-sm">
            <div className="absolute inset-0">
              <img
                src={`${import.meta.env.BASE_URL}images/promo-1.png`}
                alt="Promo"
                className="h-full w-full object-cover object-center opacity-80 mix-blend-multiply"
              />
            </div>
            <div className="relative flex flex-col items-center justify-center px-6 py-24 text-center sm:px-12 sm:py-32">
              <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">The Organic Collection</h2>
              <p className="mx-auto mt-4 max-w-2xl text-lg text-foreground/80">
                Crafted with sustainable materials and timeless design principles. Discover the pieces that make a house feel like a home.
              </p>
              <Link href="/products?categoryId=2">
                <Button className="mt-8 rounded-full h-12 px-8 text-base shadow-lg">
                  Explore Collection
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
