import { useState } from "react";
import { useStore } from "@/context/StoreContext";
import { formatCurrency, Product, PRODUCT_CATEGORIES } from "@/lib/data";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { SecurityCodeDialog } from "@/components/SecurityCodeDialog";
import { Plus, Pencil, Trash2, Search, Package } from "lucide-react";
import { toast } from "sonner";

function ProductForm({ product, onSave, onCancel }: { product?: Product; onSave: (p: Product) => void; onCancel: () => void }) {
  const [form, setForm] = useState<Product>(product || { id: `P${Date.now()}`, name: "", category: PRODUCT_CATEGORIES[0], quantity: 0, costPrice: 0, sellPrice: 0, unit: "Piece" });

  return (
    <div className="space-y-4">
      <div className="space-y-1.5"><Label>Product Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Category</Label>
          <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{PRODUCT_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5"><Label>Unit</Label><Input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} /></div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-1.5"><Label>Quantity</Label><Input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} /></div>
        <div className="space-y-1.5"><Label>Cost Price</Label><Input type="number" value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: Number(e.target.value) })} /></div>
        <div className="space-y-1.5"><Label>Sell Price</Label><Input type="number" value={form.sellPrice} onChange={(e) => setForm({ ...form, sellPrice: Number(e.target.value) })} /></div>
      </div>
      <div className="flex gap-2 justify-end">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={() => { if (!form.name.trim()) { toast.error("Enter product name"); return; } onSave(form); }}>Save</Button>
      </div>
    </div>
  );
}

export default function InventoryPage() {
  const { products, addProduct, updateProduct, deleteProduct } = useStore();
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [securityOpen, setSecurityOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  const requestSecurityCode = (action: () => void) => {
    setPendingAction(() => action);
    setSecurityOpen(true);
  };

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCategory === "all" || p.category === filterCategory;
    return matchSearch && matchCat;
  });

  const lowStockCount = products.filter((p) => p.quantity > 0 && p.quantity < 5).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <SecurityCodeDialog
        open={securityOpen}
        onOpenChange={setSecurityOpen}
        onVerified={() => { if (pendingAction) { pendingAction(); setPendingAction(null); } }}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-heading">Inventory</h1>
          <p className="text-sm text-muted-foreground">
            {products.length} products tracked
            {lowStockCount > 0 && <span className="text-warning ml-2">• {lowStockCount} low stock</span>}
          </p>
        </div>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-1" /> Add Product</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add New Product</DialogTitle></DialogHeader>
            <ProductForm onSave={(p) => { addProduct(p); setAddOpen(false); toast.success("Product added"); }} onCancel={() => setAddOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-3 mb-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input className="pl-9" placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {PRODUCT_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-2 font-medium">Product</th>
                  <th className="pb-2 font-medium">Category</th>
                  <th className="pb-2 font-medium text-center">Qty</th>
                  <th className="pb-2 font-medium text-right">Cost</th>
                  <th className="pb-2 font-medium text-right">Price</th>
                  <th className="pb-2 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id} className="border-b last:border-0">
                    <td className="py-3 font-medium flex items-center gap-2">
                      <Package className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span className="truncate max-w-[250px]">{p.name}</span>
                      {p.quantity > 0 && p.quantity < 5 && (
                        <span className="text-[10px] bg-warning/15 text-warning px-1.5 py-0.5 rounded-full shrink-0">Low</span>
                      )}
                    </td>
                    <td className="py-3 text-muted-foreground">{p.category}</td>
                    <td className={`py-3 text-center font-medium ${p.quantity === 0 ? "text-destructive" : p.quantity < 5 ? "text-warning" : ""}`}>
                      {p.quantity} {p.unit}
                    </td>
                    <td className="py-3 text-right">{formatCurrency(p.costPrice)}</td>
                    <td className="py-3 text-right font-medium">{formatCurrency(p.sellPrice)}</td>
                    <td className="py-3 text-right">
                      <div className="flex gap-1 justify-end">
                        <Dialog open={editProduct?.id === p.id} onOpenChange={(open) => !open && setEditProduct(null)}>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="icon" onClick={() => requestSecurityCode(() => setEditProduct(p))}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader><DialogTitle>Edit Product</DialogTitle></DialogHeader>
                            {editProduct && <ProductForm product={editProduct} onSave={(p) => { updateProduct(p); setEditProduct(null); toast.success("Updated"); }} onCancel={() => setEditProduct(null)} />}
                          </DialogContent>
                        </Dialog>
                        <Button variant="ghost" size="icon" onClick={() => requestSecurityCode(() => { deleteProduct(p.id); toast.success("Deleted"); })}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <p className="text-center py-8 text-muted-foreground">No products found.</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
