import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { Filter, Search as SearchIcon, X } from "lucide-react";
import { useGetProducts, useGetCategories } from "@workspace/api-client-react";
import { Layout } from "@/components/layout/Layout";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export default function Products() {
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [categoryId, setCategoryId] = useState<number | undefined>(
    searchParams.get("categoryId") ? Number(searchParams.get("categoryId")) : undefined
  );
  const [sortBy, setSortBy] = useState<any>(searchParams.get("sortBy") || "createdAt");
  const [sortOrder, setSortOrder] = useState<any>(searchParams.get("sortOrder") || "desc");

  const { data: categories } = useGetCategories();
  
  // Debounce search
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 500);
    return () => clearTimeout(timer);
  }, [search]);

  const { data: productsData, isLoading } = useGetProducts({
    search: debouncedSearch || undefined,
    categoryId,
    sortBy,
    sortOrder,
    limit: 24
  });

  const clearFilters = () => {
    setSearch("");
    setCategoryId(undefined);
    setSortBy("createdAt");
    setSortOrder("desc");
  };

  const FilterContent = () => (
    <div className="flex flex-col gap-6">
      <div className="space-y-2">
        <label className="text-sm font-semibold">Search</label>
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input 
            placeholder="Search products..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-semibold">Category</label>
        <div className="flex flex-col gap-2">
          <Button 
            variant={categoryId === undefined ? "default" : "outline"} 
            className="justify-start"
            onClick={() => setCategoryId(undefined)}
          >
            All Categories
          </Button>
          {categories?.map(c => (
            <Button 
              key={c.id}
              variant={categoryId === c.id ? "default" : "outline"} 
              className="justify-start"
              onClick={() => setCategoryId(c.id)}
            >
              {c.name}
            </Button>
          ))}
        </div>
      </div>

      <Button variant="ghost" onClick={clearFilters} className="text-muted-foreground w-full">
        Clear Filters
      </Button>
    </div>
  );

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-4xl font-bold tracking-tight text-foreground">Shop All</h1>
            <p className="mt-2 text-muted-foreground">Discover our entire collection.</p>
          </div>
          
          <div className="flex items-center gap-2">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="md:hidden">
                  <Filter className="mr-2 h-4 w-4" /> Filters
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <SheetHeader className="mb-6">
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                <FilterContent />
              </SheetContent>
            </Sheet>

            <Select value={`${sortBy}-${sortOrder}`} onValueChange={(val) => {
              const [s, o] = val.split('-');
              setSortBy(s);
              setSortOrder(o);
            }}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="createdAt-desc">Newest First</SelectItem>
                <SelectItem value="price-asc">Price: Low to High</SelectItem>
                <SelectItem value="price-desc">Price: High to Low</SelectItem>
                <SelectItem value="rating-desc">Highest Rated</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Desktop Sidebar Filters */}
          <div className="hidden md:block w-64 shrink-0">
            <div className="sticky top-24">
              <FilterContent />
            </div>
          </div>

          {/* Product Grid */}
          <div className="flex-1">
            {isLoading ? (
              <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:gap-x-8">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="animate-pulse space-y-4">
                    <div className="aspect-[4/5] rounded-2xl bg-secondary/50"></div>
                    <div className="h-4 w-2/3 rounded bg-secondary/50"></div>
                    <div className="h-4 w-1/3 rounded bg-secondary/50"></div>
                  </div>
                ))}
              </div>
            ) : productsData?.products?.length ? (
              <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:gap-x-8">
                {productsData.products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-secondary">
                  <SearchIcon className="h-10 w-10 text-muted-foreground" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-foreground">No products found</h3>
                <p className="mt-2 text-sm text-muted-foreground max-w-sm">
                  We couldn't find anything matching your current filters. Try adjusting your search or category.
                </p>
                <Button variant="outline" className="mt-6" onClick={clearFilters}>
                  Clear all filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
