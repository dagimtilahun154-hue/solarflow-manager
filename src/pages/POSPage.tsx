import { useState, useMemo, useEffect, useRef } from "react";
import { format } from "date-fns";
import { useSearchParams } from "react-router-dom";
import { CalendarIcon, Plus, Trash2, Printer, ShoppingCart, Zap } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatCurrency, VAT_RATE, Sale, SaleItem, Customer, POS_CATEGORY_GROUPS } from "@/lib/data";
import { getAllPumpModels, getPumpModel } from "@/lib/pump-data";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { toast } from "sonner";

export default function POSPage() {
  const { products, addSale } = useStore();
  const [searchParams] = useSearchParams();
  const [customer, setCustomer] = useState<Customer>({ id: "", name: "", phone: "", location: "" });
  const [items, setItems] = useState<SaleItem[]>([]);
  const [vatIncluded, setVatIncluded] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("");
  const [qty, setQty] = useState(1);
  const [saleDate, setSaleDate] = useState<Date>(new Date());
  const [mode, setMode] = useState<"manual" | "model">("manual");
  const [selectedModelId, setSelectedModelId] = useState("");
  const [lastSale, setLastSale] = useState<Sale | null>(null);
  const invoiceRef = useRef<HTMLDivElement>(null);

  const pumpModels = getAllPumpModels();

  useEffect(() => {
    const modelParam = searchParams.get("model");
    if (modelParam) {
      setMode("model");
      setSelectedModelId(modelParam);
      loadModelEquipment(modelParam);
    }
  }, []);

  const loadModelEquipment = (modelId: string) => {
    const model = getPumpModel(modelId);
    if (!model) return;
    const equipmentItems: SaleItem[] = model.equipment.map((e, i) => ({
      productId: `eq-${modelId}-${i}`,
      productName: e.name,
      quantity: e.quantity,
      price: e.price,
      cost: Math.round(e.price * 0.7),
    }));
    setItems(equipmentItems);
    toast.success(`Loaded ${model.equipment.length} equipment items for ${model.model}`);
  };

  const categoryProducts = useMemo(() => {
    if (!selectedCategory) return [];
    return products.filter((p) => p.category === selectedCategory && p.quantity > 0);
  }, [products, selectedCategory]);

  const allCategories = useMemo(() => {
    const cats: string[] = [];
    POS_CATEGORY_GROUPS.forEach((g) => g.categories.forEach((c) => cats.push(c)));
    return cats;
  }, []);

  const addItem = () => {
    const product = products.find((p) => p.id === selectedProduct);
    if (!product) return;
    if (product.quantity < qty) { toast.error(`Only ${product.quantity} available in stock`); return; }
    const existing = items.find((i) => i.productId === product.id);
    if (existing) {
      setItems(items.map((i) => i.productId === product.id ? { ...i, quantity: i.quantity + qty } : i));
    } else {
      setItems([...items, { productId: product.id, productName: product.name, quantity: qty, price: product.sellPrice, cost: product.costPrice }]);
    }
    setSelectedProduct("");
    setQty(1);
  };

  const removeItem = (productId: string) => setItems(items.filter((i) => i.productId !== productId));

  const updateItemQty = (productId: string, newQty: number) => {
    if (newQty < 1) return;
    setItems(items.map((i) => i.productId === productId ? { ...i, quantity: newQty } : i));
  };

  const totals = useMemo(() => {
    const totalSell = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const totalCost = items.reduce((s, i) => s + i.cost * i.quantity, 0);
    const profit = totalSell - totalCost;
    const vatAmount = vatIncluded ? totalSell - (totalSell / (1 + VAT_RATE)) : 0;
    const netAmount = totalSell - vatAmount;
    return { totalSell, totalCost, profit, vatAmount, netAmount };
  }, [items, vatIncluded]);

  const completeSale = () => {
    if (!customer.name.trim()) { toast.error("Enter customer name"); return; }
    if (items.length === 0) { toast.error("Add at least one product"); return; }

    const sale: Sale = {
      id: `S${Date.now().toString().slice(-6)}`,
      date: format(saleDate, "yyyy-MM-dd"),
      customer: { ...customer, id: `C${Date.now()}` },
      items,
      totalSell: totals.totalSell,
      totalCost: totals.totalCost,
      profit: totals.profit,
      vatIncluded,
      vatAmount: totals.vatAmount,
      netAmount: totals.netAmount,
    };
    addSale(sale);
    setLastSale(sale);
    toast.success("Sale completed! Inventory updated.");
    setCustomer({ id: "", name: "", phone: "", location: "" });
    setItems([]);
    setVatIncluded(false);
    setSaleDate(new Date());
    setSelectedCategory("");
    setSelectedProduct("");
    setSelectedModelId("");
    setMode("manual");
  };

  const printInvoice = () => {
    if (lastSale) {
      window.print();
    } else {
      toast.error("Complete a sale first to print an invoice");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold font-heading">Point of Sale</h1>
        <p className="text-sm text-muted-foreground">Record a new solar pump installation sale.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Customer */}
          <Card>
            <CardHeader><CardTitle className="text-base font-heading">Customer Information</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <Label>Customer Name</Label>
                  <Input placeholder="Full name" value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Phone Number</Label>
                  <Input placeholder="+251..." value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Location</Label>
                  <Input placeholder="City" value={customer.location} onChange={(e) => setCustomer({ ...customer, location: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !saleDate && "text-muted-foreground")}>
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {saleDate ? format(saleDate, "PPP") : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar mode="single" selected={saleDate} onSelect={(d) => d && setSaleDate(d)} initialFocus className="p-3 pointer-events-auto" />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Mode Selector */}
          <Card>
            <CardHeader><CardTitle className="text-base font-heading">Add Products</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Button variant={mode === "manual" ? "default" : "outline"} size="sm" onClick={() => setMode("manual")}>
                  <Plus className="h-4 w-4 mr-1" /> Manual Selection
                </Button>
                <Button variant={mode === "model" ? "default" : "outline"} size="sm" onClick={() => setMode("model")}>
                  <Zap className="h-4 w-4 mr-1" /> By Pump Model
                </Button>
              </div>

              {mode === "model" ? (
                <div className="space-y-3">
                  <Label>Select Pump Model</Label>
                  <div className="flex gap-3 items-end">
                    <div className="flex-1">
                      <Select value={selectedModelId} onValueChange={setSelectedModelId}>
                        <SelectTrigger><SelectValue placeholder="Choose a pump model..." /></SelectTrigger>
                        <SelectContent>
                          {pumpModels.map((m) => (
                            <SelectItem key={m.id} value={m.id}>{m.model} ({m.power})</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button onClick={() => loadModelEquipment(selectedModelId)} disabled={!selectedModelId}>
                      <Zap className="h-4 w-4 mr-1" /> Load Equipment
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">Selecting a model automatically loads all required equipment. You can edit quantities below.</p>
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Category</Label>
                    <div className="flex flex-wrap gap-2">
                      {allCategories.map((cat) => (
                        <Button key={cat} variant={selectedCategory === cat ? "default" : "outline"} size="sm" className="text-xs"
                          onClick={() => { setSelectedCategory(cat); setSelectedProduct(""); }}>
                          {cat}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3 items-end">
                    <div className="flex-1 min-w-[200px] space-y-1.5">
                      <Label>Product</Label>
                      <Select value={selectedProduct} onValueChange={setSelectedProduct} disabled={!selectedCategory}>
                        <SelectTrigger><SelectValue placeholder={selectedCategory ? "Select product" : "Select a category first"} /></SelectTrigger>
                        <SelectContent>
                          {categoryProducts.map((p) => (
                            <SelectItem key={p.id} value={p.id}>{p.name} ({p.quantity} avail.)</SelectItem>
                          ))}
                          {categoryProducts.length === 0 && selectedCategory && (
                            <div className="px-3 py-2 text-sm text-muted-foreground">No products in stock</div>
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="w-24 space-y-1.5">
                      <Label>Qty</Label>
                      <Input type="number" min={1} value={qty} onChange={(e) => setQty(Number(e.target.value))} />
                    </div>
                    <Button onClick={addItem} disabled={!selectedProduct}><Plus className="h-4 w-4 mr-1" /> Add</Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Items Table */}
          {items.length > 0 && (
            <Card>
              <CardContent className="pt-6">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left text-muted-foreground">
                        <th className="pb-2 font-medium">Product</th>
                        <th className="pb-2 font-medium text-center">Qty</th>
                        <th className="pb-2 font-medium text-right">Price</th>
                        <th className="pb-2 font-medium text-right">Cost</th>
                        <th className="pb-2 font-medium text-right">Profit</th>
                        <th className="pb-2 font-medium text-right">Total Sell</th>
                        <th className="pb-2 font-medium text-right">Total Cost</th>
                        <th className="pb-2"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item) => (
                        <tr key={item.productId} className="border-b last:border-0">
                          <td className="py-3 font-medium">{item.productName}</td>
                          <td className="py-3 text-center">
                            <Input type="number" min={1} value={item.quantity}
                              onChange={(e) => updateItemQty(item.productId, Number(e.target.value))}
                              className="w-16 text-center mx-auto h-8" />
                          </td>
                          <td className="py-3 text-right">{formatCurrency(item.price)}</td>
                          <td className="py-3 text-right">{formatCurrency(item.cost)}</td>
                          <td className="py-3 text-right text-success">{formatCurrency((item.price - item.cost) * item.quantity)}</td>
                          <td className="py-3 text-right font-medium">{formatCurrency(item.price * item.quantity)}</td>
                          <td className="py-3 text-right">{formatCurrency(item.cost * item.quantity)}</td>
                          <td className="py-3 text-right">
                            <Button variant="ghost" size="icon" onClick={() => removeItem(item.productId)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right: Summary */}
        <div>
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle className="text-base font-heading flex items-center gap-2">
                <ShoppingCart className="h-4 w-4" /> Order Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Price</span><span className="font-medium">{formatCurrency(totals.totalSell)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Total Cost</span><span>{formatCurrency(totals.totalCost)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Profit</span><span className="text-success font-medium">{formatCurrency(totals.profit)}</span></div>
                {vatIncluded && (
                  <>
                    <div className="flex justify-between"><span className="text-muted-foreground">VAT (15%)</span><span className="text-destructive">{formatCurrency(totals.vatAmount)}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Net Price</span><span>{formatCurrency(totals.netAmount)}</span></div>
                  </>
                )}
                <div className="border-t pt-2 flex justify-between text-base font-bold">
                  <span>Total</span>
                  <span>{formatCurrency(totals.totalSell)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Checkbox id="vat" checked={vatIncluded} onCheckedChange={(c) => setVatIncluded(!!c)} />
                <Label htmlFor="vat" className="text-sm">Include VAT (15%)</Label>
              </div>

              <div className="flex flex-col gap-2">
                <Button onClick={completeSale} className="w-full">Complete Sale</Button>
                <Button variant="outline" className="w-full" onClick={printInvoice}>
                  <Printer className="h-4 w-4 mr-1" /> Print Invoice
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Printable Invoice (hidden, shown only on print) */}
      {lastSale && (
        <div ref={invoiceRef} className="hidden print:block print:p-8 bg-white text-black max-w-[800px] mx-auto">
          <div className="flex justify-between items-start border-b-2 border-black pb-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold">SolarPump</h1>
              <p className="text-sm text-gray-600">Management System</p>
            </div>
            <div className="text-right">
              <h2 className="text-xl font-bold">INVOICE</h2>
              <p className="text-sm">#{lastSale.id}</p>
              <p className="text-sm">Date: {lastSale.date}</p>
            </div>
          </div>
          <div className="mb-6">
            <h3 className="font-bold text-sm mb-1">Bill To:</h3>
            <p className="font-medium">{lastSale.customer.name}</p>
            {lastSale.customer.phone && <p className="text-sm">{lastSale.customer.phone}</p>}
            {lastSale.customer.location && <p className="text-sm">{lastSale.customer.location}</p>}
          </div>
          <table className="w-full text-sm mb-6">
            <thead>
              <tr className="border-b-2 border-black">
                <th className="text-left py-2 font-bold">#</th>
                <th className="text-left py-2 font-bold">Product</th>
                <th className="text-center py-2 font-bold">Qty</th>
                <th className="text-right py-2 font-bold">Unit Price</th>
                <th className="text-right py-2 font-bold">Total</th>
              </tr>
            </thead>
            <tbody>
              {lastSale.items.map((item, i) => (
                <tr key={item.productId} className="border-b border-gray-300">
                  <td className="py-2">{i + 1}</td>
                  <td className="py-2">{item.productName}</td>
                  <td className="py-2 text-center">{item.quantity}</td>
                  <td className="py-2 text-right">{formatCurrency(item.price)}</td>
                  <td className="py-2 text-right">{formatCurrency(item.price * item.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex justify-end">
            <div className="w-64 space-y-1 text-sm">
              <div className="flex justify-between"><span>Subtotal:</span><span>{formatCurrency(lastSale.totalSell)}</span></div>
              {lastSale.vatIncluded && (
                <>
                  <div className="flex justify-between"><span>VAT (15%):</span><span>{formatCurrency(lastSale.vatAmount)}</span></div>
                  <div className="flex justify-between"><span>Net Amount:</span><span>{formatCurrency(lastSale.netAmount)}</span></div>
                </>
              )}
              <div className="flex justify-between font-bold text-base border-t-2 border-black pt-2">
                <span>Total:</span><span>{formatCurrency(lastSale.totalSell)}</span>
              </div>
            </div>
          </div>
          <div className="mt-12 pt-4 border-t border-gray-300 text-center text-xs text-gray-500">
            <p>Thank you for your business!</p>
          </div>
        </div>
      )}
    </div>
  );
}
