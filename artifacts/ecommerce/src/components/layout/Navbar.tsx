import { Link, useLocation } from "wouter";
import { ShoppingBag, Heart, User as UserIcon, Menu, Search, Package, LogOut } from "lucide-react";
import { useGetCart, useGetWishlist } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { CurrencySelector } from "@/components/CurrencySelector";
import { SearchBar } from "@/components/SearchBar";

export function Navbar() {
  const [location] = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  
  const { data: cart } = useGetCart({
    query: { 
      enabled: isAuthenticated,
      queryKey: ['cart']
    }
  });
  
  const { data: wishlist } = useGetWishlist({
    query: { 
      enabled: isAuthenticated,
      queryKey: ['wishlist']
    }
  });

  const cartItemCount = cart?.itemCount || 0;
  const wishlistItemCount = wishlist?.length || 0;

  const NavLinks = () => (
    <>
      <Link href="/products" className={`text-sm font-medium transition-colors hover:text-primary ${location === '/products' ? 'text-primary' : 'text-muted-foreground'}`}>Shop All</Link>
      <Link href="/products?categoryId=1" className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">New Arrivals</Link>
      <Link href="/products?categoryId=2" className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">Essentials</Link>
    </>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px] sm:w-[400px]">
              <div className="flex flex-col gap-6 pt-10">
                <Link href="/" className="font-display text-2xl font-bold text-primary">ShopEase</Link>
                <SearchBar className="flex md:hidden" />
                <div className="flex flex-col gap-4">
                  <NavLinks />
                </div>
              </div>
            </SheetContent>
          </Sheet>
          
          <Link href="/" className="hidden md:block font-display text-2xl font-bold tracking-tight text-primary">
            ShopEase
          </Link>
          
          <nav className="hidden md:flex items-center gap-6 ml-6">
            <NavLinks />
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <CurrencySelector variant="compact" className="hidden sm:flex" />
          <SearchBar className="hidden sm:flex" />

          {isAuthenticated ? (
            <>
              <Link href="/wishlist">
                <Button variant="ghost" size="icon" className="relative text-foreground">
                  <Heart className="h-5 w-5" />
                  {wishlistItemCount > 0 && (
                    <span className="absolute 1 top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                      {wishlistItemCount}
                    </span>
                  )}
                </Button>
              </Link>
              
              <Link href="/cart">
                <Button variant="ghost" size="icon" className="relative text-foreground">
                  <ShoppingBag className="h-5 w-5" />
                  {cartItemCount > 0 && (
                    <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                      {cartItemCount}
                    </span>
                  )}
                </Button>
              </Link>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full bg-secondary">
                    <UserIcon className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="flex items-center justify-start gap-2 p-2">
                    <div className="flex flex-col space-y-1 leading-none">
                      <p className="font-medium">{user?.name}</p>
                      <p className="w-[200px] truncate text-sm text-muted-foreground">{user?.email}</p>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <Link href="/orders">
                    <DropdownMenuItem className="cursor-pointer">
                      <Package className="mr-2 h-4 w-4" />
                      <span>My Orders</span>
                    </DropdownMenuItem>
                  </Link>
                  {user?.role === 'admin' && (
                    <Link href="/admin">
                      <DropdownMenuItem className="cursor-pointer">
                        <UserIcon className="mr-2 h-4 w-4" />
                        <span>Admin Dashboard</span>
                      </DropdownMenuItem>
                    </Link>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="cursor-pointer text-destructive focus:text-destructive" onClick={() => logout()}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" className="hidden sm:inline-flex">Log in</Button>
              </Link>
              <Link href="/register">
                <Button>Sign up</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
