import { Link } from "wouter";
import { Package, ArrowRight } from "lucide-react";
import { useGetOrders } from "@workspace/api-client-react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { format } from "date-fns";

export default function Orders() {
  const { isAuthenticated } = useAuth();
  const { data: orders, isLoading } = useGetOrders({
    query: { enabled: isAuthenticated }
  });

  if (!isAuthenticated) return null;

  return (
    <Layout>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 md:py-20">
        <h1 className="font-display text-4xl font-bold tracking-tight mb-10">Order History</h1>

        {isLoading ? (
          <div className="space-y-6 animate-pulse">
            {[1, 2, 3].map(i => <div key={i} className="h-32 bg-secondary/50 rounded-2xl w-full"></div>)}
          </div>
        ) : !orders?.length ? (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-secondary/20 rounded-3xl border border-border/50">
            <Package className="h-16 w-16 text-muted-foreground mb-6" />
            <h2 className="text-2xl font-semibold">No orders yet</h2>
            <p className="mt-2 text-muted-foreground">When you place an order, it will appear here.</p>
            <Link href="/products">
              <Button className="mt-6 rounded-full px-8">Start Shopping</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map(order => (
              <div key={order.id} className="bg-card rounded-2xl border border-border/50 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <h3 className="font-bold text-lg">Order #{order.id}</h3>
                    <Badge variant={order.status === 'delivered' ? 'default' : 'secondary'} className="uppercase text-[10px] tracking-wider">
                      {order.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Placed on {format(new Date(order.createdAt), "MMMM d, yyyy")}
                  </p>
                  <p className="font-medium text-primary">${order.total.toFixed(2)}</p>
                </div>
                
                <Link href={`/orders/${order.id}`}>
                  <Button variant="outline" className="rounded-full shrink-0">
                    View Details <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
