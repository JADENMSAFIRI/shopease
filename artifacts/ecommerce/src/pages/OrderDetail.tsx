import { useParams, Link } from "wouter";
import { Package, Truck, ArrowLeft } from "lucide-react";
import { useGetOrder } from "@workspace/api-client-react";
import { Layout } from "@/components/layout/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

export default function OrderDetail() {
  const { id } = useParams();
  const { data: order, isLoading, isError } = useGetOrder(Number(id));

  if (isLoading) return <Layout><div className="p-20 text-center">Loading...</div></Layout>;
  if (isError || !order) return <Layout><div className="p-20 text-center">Order not found</div></Layout>;

  return (
    <Layout>
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12">
        <Link href="/orders">
          <Button variant="ghost" className="mb-6 -ml-4 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Orders
          </Button>
        </Link>
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold">Order #{order.id}</h1>
            <p className="text-muted-foreground mt-1">Placed on {format(new Date(order.createdAt), "MMMM d, yyyy 'at' h:mm a")}</p>
          </div>
          <Badge className="w-fit text-sm px-4 py-1 uppercase tracking-wider">{order.status}</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-6">
            <div className="bg-card rounded-2xl border border-border/50 p-6 shadow-sm">
              <h2 className="font-bold text-lg mb-6 flex items-center"><Package className="mr-2 h-5 w-5" /> Items</h2>
              <div className="space-y-6">
                {order.items?.map(item => (
                  <div key={item.id} className="flex items-center gap-4">
                    <div className="h-16 w-16 rounded-xl bg-secondary overflow-hidden shrink-0">
                      <img src={item.product?.imageUrl || `https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&h=100&fit=crop`} className="w-full h-full object-cover" alt="" />
                    </div>
                    <div className="flex-1">
                      <Link href={`/products/${item.productId}`} className="font-medium hover:underline">{item.product?.name}</Link>
                      <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-medium">${(item.priceAtPurchase * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-secondary/20 rounded-2xl border border-border/50 p-6">
              <h2 className="font-bold text-lg mb-4">Summary</h2>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex justify-between"><span>Subtotal</span><span>${order.total.toFixed(2)}</span></div>
                <div className="flex justify-between"><span>Shipping</span><span className="text-green-600">Free</span></div>
                <div className="flex justify-between font-bold text-lg text-foreground pt-4 border-t border-border/50 mt-4">
                  <span>Total</span><span className="text-primary">${order.total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-2xl border border-border/50 p-6 shadow-sm">
              <h2 className="font-bold text-lg mb-4 flex items-center"><Truck className="mr-2 h-5 w-5" /> Shipping Address</h2>
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {order.shippingAddress}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
