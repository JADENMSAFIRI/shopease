import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useGetProducts, useDeleteProduct, getGetProductsQueryKey, useCreateProduct } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Plus } from "lucide-react";
import { useForm } from "react-hook-form";

export default function Admin() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);

  const { data: productsData } = useGetProducts();
  
  const { mutate: deleteProduct } = useDeleteProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: "Product deleted" });
        queryClient.invalidateQueries({ queryKey: getGetProductsQueryKey() });
      }
    }
  });

  const { mutate: createProduct, isPending } = useCreateProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: "Product created" });
        queryClient.invalidateQueries({ queryKey: getGetProductsQueryKey() });
        setIsOpen(false);
      }
    }
  });

  const form = useForm({
    defaultValues: { name: "", price: 0, stock: 10, description: "", imageUrl: "", categoryId: 1 }
  });

  if (user?.role !== 'admin') {
    return <Layout><div className="p-20 text-center text-red-500">Access Denied. Admins only.</div></Layout>;
  }

  const onSubmit = (data: any) => {
    createProduct({ data: { ...data, price: Number(data.price), stock: Number(data.stock), categoryId: Number(data.categoryId) } });
  };

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="flex justify-between items-center mb-8">
          <h1 className="font-display text-3xl font-bold">Admin Dashboard</h1>
          
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="mr-2 h-4 w-4" /> Add Product</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add New Product</DialogTitle></DialogHeader>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <Input placeholder="Name" {...form.register("name")} required />
                <Input type="number" step="0.01" placeholder="Price" {...form.register("price")} required />
                <Input type="number" placeholder="Stock" {...form.register("stock")} required />
                <Input placeholder="Image URL" {...form.register("imageUrl")} />
                <Input placeholder="Category ID (e.g. 1)" type="number" {...form.register("categoryId")} required />
                <Button type="submit" disabled={isPending} className="w-full">Create</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="bg-card rounded-xl border border-border/50 overflow-hidden shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {productsData?.products?.map(p => (
                <TableRow key={p.id}>
                  <TableCell>{p.id}</TableCell>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell>${p.price}</TableCell>
                  <TableCell>{p.stock}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={() => {
                      if(confirm("Are you sure?")) deleteProduct({ id: p.id });
                    }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </Layout>
  );
}
