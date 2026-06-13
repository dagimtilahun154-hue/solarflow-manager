import { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "@/context/StoreContext";
import { formatCurrency, VAT_RATE } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  DollarSign, Package, Users, TrendingUp, Receipt, AlertTriangle, Clock,
  Wrench, ChevronRight, Eye, Trash2, X, ArrowUpRight, Activity, MapPin
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { BEHAVIOR_LABELS } from "@/lib/fieldwork-data";
import { differenceInDays, parseISO, isAfter } from "date-fns";

export default function Dashboard() {
  const { products, sales, fieldWorks } = useStore();
  const navigate = useNavigate();
  const [now, setNow] = useState(new Date());
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [txFilter, setTxFilter] = useState("all");

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const stats = useMemo(() => {
    const totalSales = sales.reduce((s, sale) => s + sale.totalSell, 0);
    const totalProfit = sales.reduce((s, sale) => s + sale.profit, 0);
    const totalVat = sales.reduce((s, sale) => s + sale.vatAmount, 0);
    const uniqueCustomers = new Set(sales.map((s) => s.customer.id)).size;
    return { totalSales, totalProfit, totalVat, uniqueCustomers, totalProducts: products.length };
  }, [sales, products]);

  const lowStock = useMemo(() => products.filter((p) => p.quantity <= 2 && p.quantity > 0), [products]);
  const outOfStock = useMemo(() => products.filter((p) => p.quantity === 0), [products]);

  const chartData = useMemo(() => {
    const byDate: Record<string, number> = {};
    sales.forEach((s) => { byDate[s.date] = (byDate[s.date] || 0) + s.totalSell; });
    return Object.entries(byDate).map(([date, amount]) => ({ date: date.slice(5), amount }));
  }, [sales]);

  const filteredTx = useMemo(() => {
    if (txFilter === "all") return sales;
    if (txFilter === "vat") return sales.filter((s) => s.vatIncluded);
    if (txFilter === "no-vat") return sales.filter((s) => !s.vatIncluded);
    return sales;
  }, [sales, txFilter]);

  const activeFieldWorks = fieldWorks.filter((fw) => fw.status === "in-progress");
  const overdueFieldWorks = fieldWorks.filter(
    (fw) => fw.status === "in-progress" && isAfter(new Date(), parseISO(fw.endDate))
  );

  const toggleCard = (key: string) => {
    setExpandedCard(expandedCard === key ? null : key);
  };

  const statCards = [
    {
      key: "sales",
      label: "Total Sales",
      value: formatCurrency(stats.totalSales),
      icon: DollarSign,
      gradient: "stat-gradient-sales",
      change: `${sales.length} transactions`,
    },
    {
      key: "products",
      label: "Total Products",
      value: stats.totalProducts,
      icon: Package,
      gradient: "stat-gradient-products",
      change: `${outOfStock.length} out of stock`,
    },
    {
      key: "customers",
      label: "Total Customers",
      value: stats.uniqueCustomers,
      icon: Users,
      gradient: "stat-gradient-customers",
      change: "Unique buyers",
    },
    {
      key: "profit",
      label: "Total Profit",
      value: formatCurrency(stats.totalProfit),
      icon: TrendingUp,
      gradient: "stat-gradient-profit",
      change: `${stats.totalSales > 0 ? ((stats.totalProfit / stats.totalSales) * 100).toFixed(1) : 0}% margin`,
    },
    {
      key: "vat",
      label: "VAT Payable",
      value: formatCurrency(stats.totalVat),
      icon: Receipt,
      gradient: "stat-gradient-vat",
      change: `${sales.filter((s) => s.vatIncluded).length} VAT sales`,
    },
  ];

  const renderExpandedContent = (key: string) => {
    switch (key) {
      case "sales":
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-semibold text-sm">All Sales Records</h3>
              <Button size="sm" variant="outline" onClick={() => navigate("/reports")}>
                <Eye className="h-3 w-3 mr-1" /> Full Report
              </Button>
            </div>
            <div className="overflow-x-auto max-h-64 overflow-y-auto">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-card">
                  <tr className="border-b text-muted-foreground">
                    <th className="pb-2 text-left font-medium">ID</th>
                    <th className="pb-2 text-left font-medium">Date</th>
                    <th className="pb-2 text-left font-medium">Customer</th>
                    <th className="pb-2 text-right font-medium">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.slice(0, 15).map((s) => (
                    <tr key={s.id} className="border-b last:border-0">
                      <td className="py-1.5 font-medium">{s.id}</td>
                      <td className="py-1.5 text-muted-foreground">{s.date}</td>
                      <td className="py-1.5">{s.customer.name}</td>
                      <td className="py-1.5 text-right font-medium">{formatCurrency(s.totalSell)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case "products":
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-semibold text-sm">Product List</h3>
              <Button size="sm" variant="outline" onClick={() => navigate("/inventory")}>
                <Eye className="h-3 w-3 mr-1" /> Inventory
              </Button>
            </div>
            <div className="overflow-x-auto max-h-64 overflow-y-auto">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-card">
                  <tr className="border-b text-muted-foreground">
                    <th className="pb-2 text-left font-medium">Name</th>
                    <th className="pb-2 text-left font-medium">Category</th>
                    <th className="pb-2 text-center font-medium">Stock</th>
                    <th className="pb-2 text-right font-medium">Price</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id} className="border-b last:border-0">
                      <td className="py-1.5 font-medium">{p.name}</td>
                      <td className="py-1.5 text-muted-foreground">{p.category}</td>
                      <td className={`py-1.5 text-center font-medium ${p.quantity === 0 ? "text-destructive" : p.quantity <= 2 ? "text-warning" : ""}`}>{p.quantity}</td>
                      <td className="py-1.5 text-right">{formatCurrency(p.sellPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case "customers":
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-semibold text-sm">Customer List</h3>
              <Button size="sm" variant="outline" onClick={() => navigate("/reports")}>
                <Eye className="h-3 w-3 mr-1" /> Reports
              </Button>
            </div>
            <div className="overflow-x-auto max-h-64 overflow-y-auto">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-card">
                  <tr className="border-b text-muted-foreground">
                    <th className="pb-2 text-left font-medium">Name</th>
                    <th className="pb-2 text-left font-medium">Phone</th>
                    <th className="pb-2 text-left font-medium">Location</th>
                    <th className="pb-2 text-right font-medium">Total Spent</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from(new Map(sales.map((s) => [s.customer.id, s.customer])).values()).map((c) => {
                    const totalSpent = sales.filter((s) => s.customer.id === c.id).reduce((sum, s) => sum + s.totalSell, 0);
                    return (
                      <tr key={c.id} className="border-b last:border-0">
                        <td className="py-1.5 font-medium">{c.name}</td>
                        <td className="py-1.5 text-muted-foreground">{c.phone}</td>
                        <td className="py-1.5">{c.location}</td>
                        <td className="py-1.5 text-right font-medium">{formatCurrency(totalSpent)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      case "profit":
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-semibold text-sm">Profit Details</h3>
              <Button size="sm" variant="outline" onClick={() => navigate("/reports")}>
                <Eye className="h-3 w-3 mr-1" /> Full Report
              </Button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-lg bg-muted/50 p-3 text-center">
                <p className="text-xs text-muted-foreground">Revenue</p>
                <p className="text-sm font-bold font-heading mt-1">{formatCurrency(stats.totalSales)}</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-3 text-center">
                <p className="text-xs text-muted-foreground">Total Cost</p>
                <p className="text-sm font-bold font-heading mt-1">{formatCurrency(sales.reduce((s, sale) => s + sale.totalCost, 0))}</p>
              </div>
              <div className="rounded-lg bg-success/10 p-3 text-center">
                <p className="text-xs text-muted-foreground">Net Profit</p>
                <p className="text-sm font-bold font-heading mt-1 text-success">{formatCurrency(stats.totalProfit)}</p>
              </div>
            </div>
            <div className="overflow-x-auto max-h-48 overflow-y-auto">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-card">
                  <tr className="border-b text-muted-foreground">
                    <th className="pb-2 text-left font-medium">Sale</th>
                    <th className="pb-2 text-right font-medium">Revenue</th>
                    <th className="pb-2 text-right font-medium">Cost</th>
                    <th className="pb-2 text-right font-medium">Profit</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.map((s) => (
                    <tr key={s.id} className="border-b last:border-0">
                      <td className="py-1.5 font-medium">{s.id} — {s.customer.name}</td>
                      <td className="py-1.5 text-right">{formatCurrency(s.totalSell)}</td>
                      <td className="py-1.5 text-right text-muted-foreground">{formatCurrency(s.totalCost)}</td>
                      <td className="py-1.5 text-right font-medium text-success">{formatCurrency(s.profit)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case "vat":
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-semibold text-sm">VAT Details</h3>
              <Button size="sm" variant="outline" onClick={() => navigate("/vat")}>
                <Eye className="h-3 w-3 mr-1" /> VAT History
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-muted/50 p-3 text-center">
                <p className="text-xs text-muted-foreground">VAT Collected</p>
                <p className="text-sm font-bold font-heading mt-1">{formatCurrency(stats.totalVat)}</p>
              </div>
              <div className="rounded-lg bg-destructive/10 p-3 text-center">
                <p className="text-xs text-muted-foreground">Payable to Gov</p>
                <p className="text-sm font-bold font-heading mt-1 text-destructive">{formatCurrency(stats.totalVat)}</p>
              </div>
            </div>
            <div className="overflow-x-auto max-h-48 overflow-y-auto">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-card">
                  <tr className="border-b text-muted-foreground">
                    <th className="pb-2 text-left font-medium">Sale</th>
                    <th className="pb-2 text-left font-medium">Customer</th>
                    <th className="pb-2 text-right font-medium">Amount</th>
                    <th className="pb-2 text-right font-medium">VAT</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.filter((s) => s.vatIncluded).map((s) => (
                    <tr key={s.id} className="border-b last:border-0">
                      <td className="py-1.5 font-medium">{s.id}</td>
                      <td className="py-1.5">{s.customer.name}</td>
                      <td className="py-1.5 text-right">{formatCurrency(s.totalSell)}</td>
                      <td className="py-1.5 text-right text-destructive font-medium">{formatCurrency(s.vatAmount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-heading">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Welcome back! Here's your business overview.</p>
        </div>
        <Card className="border-0 bg-muted/50">
          <CardContent className="p-3 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Clock className="h-5 w-5 text-primary" />
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">{now.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
              <p className="text-sm font-bold font-heading">{now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Overdue Alerts */}
      {overdueFieldWorks.length > 0 && (
        <Card className="border-destructive/30 bg-destructive/5">
          <CardContent className="p-4 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-destructive mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-destructive text-sm">Overdue Field Work</p>
              {overdueFieldWorks.map((fw) => (
                <p key={fw.id} className="text-xs text-muted-foreground mt-1">
                  <span className="font-medium text-foreground">{fw.id}</span> — {fw.workers.map((w) => w.name).join(", ")} at {fw.location} ({differenceInDays(new Date(), parseISO(fw.endDate))} days overdue)
                </p>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((card) => (
          <div key={card.key} className="space-y-0">
            <Card
              className={`${card.gradient} border-0 text-primary-foreground cursor-pointer transition-all hover:scale-[1.02] hover:shadow-lg ${expandedCard === card.key ? "ring-2 ring-ring" : ""}`}
              onClick={() => toggleCard(card.key)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium opacity-80">{card.label}</p>
                    <p className="text-xl font-bold font-heading mt-1">{card.value}</p>
                    <p className="text-[10px] opacity-60 mt-1 flex items-center gap-1">
                      <ArrowUpRight className="h-3 w-3" /> {card.change}
                    </p>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <card.icon className="h-8 w-8 opacity-30" />
                    <ChevronRight className={`h-3 w-3 opacity-50 transition-transform ${expandedCard === card.key ? "rotate-90" : ""}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ))}
      </div>

      {/* Expanded Detail Panel */}
      {expandedCard && (
        <Card className="animate-fade-in">
          <CardContent className="p-5">
            <div className="flex justify-end mb-2">
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setExpandedCard(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            {renderExpandedContent(expandedCard)}
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base font-heading">Sales Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" fontSize={12} stroke="hsl(var(--muted-foreground))" />
                  <YAxis fontSize={12} stroke="hsl(var(--muted-foreground))" />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "var(--radius)",
                    }}
                  />
                  <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Stock Alerts */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-heading flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-warning" />
              Stock Alerts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {outOfStock.map((p) => (
              <div key={p.id} className="flex items-center justify-between text-sm rounded-md bg-destructive/10 px-3 py-2">
                <span className="truncate font-medium text-xs">{p.name}</span>
                <Badge variant="destructive" className="text-[10px] shrink-0 ml-2">Out</Badge>
              </div>
            ))}
            {lowStock.map((p) => (
              <div key={p.id} className="flex items-center justify-between text-sm rounded-md bg-warning/10 px-3 py-2">
                <span className="truncate font-medium text-xs">{p.name}</span>
                <Badge className="bg-warning/20 text-warning border-warning/30 text-[10px] shrink-0 ml-2">{p.quantity} left</Badge>
              </div>
            ))}
            {outOfStock.length === 0 && lowStock.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">All stock levels healthy ✓</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Field Work Overview */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-heading flex items-center gap-2">
              <Wrench className="h-4 w-4 text-primary" />
              Active Field Work
            </CardTitle>
            <Button size="sm" variant="outline" onClick={() => navigate("/fieldwork")}>
              <Eye className="h-3 w-3 mr-1" /> View All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {activeFieldWorks.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {activeFieldWorks.map((fw) => {
                const isOverdue = isAfter(new Date(), parseISO(fw.endDate));
                return (
                  <div key={fw.id} className={`rounded-lg border p-3 space-y-2 ${isOverdue ? "border-destructive/50 bg-destructive/5" : "bg-muted/30"}`}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-heading">{fw.id}</span>
                      {isOverdue && <Badge variant="destructive" className="text-[10px]">Overdue</Badge>}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3" /> {fw.location}
                    </div>
                    <p className="text-xs font-medium">{fw.workers.map((w) => w.name).join(", ")}</p>
                    <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                      <span>{fw.pumpModel}</span>
                      <span>{fw.startDate} → {fw.endDate}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">No active field work</p>
          )}
        </CardContent>
      </Card>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="text-base font-heading flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              Recent Transactions
            </CardTitle>
            <div className="flex items-center gap-2">
              <Select value={txFilter} onValueChange={setTxFilter}>
                <SelectTrigger className="h-8 w-32 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="vat">With VAT</SelectItem>
                  <SelectItem value="no-vat">No VAT</SelectItem>
                </SelectContent>
              </Select>
              <Button size="sm" variant="outline" onClick={() => navigate("/pos")}>
                <Eye className="h-3 w-3 mr-1" /> POS
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-2 font-medium">ID</th>
                  <th className="pb-2 font-medium">Date</th>
                  <th className="pb-2 font-medium">Customer</th>
                  <th className="pb-2 font-medium">Location</th>
                  <th className="pb-2 font-medium text-right">Amount</th>
                  <th className="pb-2 font-medium text-right">Profit</th>
                  <th className="pb-2 font-medium text-center">VAT</th>
                </tr>
              </thead>
              <tbody>
                {filteredTx.slice(0, 10).map((sale) => (
                  <tr key={sale.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="py-3 font-medium">{sale.id}</td>
                    <td className="py-3 text-muted-foreground">{sale.date}</td>
                    <td className="py-3 font-medium">{sale.customer.name}</td>
                    <td className="py-3 text-muted-foreground">{sale.customer.location}</td>
                    <td className="py-3 text-right font-medium">{formatCurrency(sale.totalSell)}</td>
                    <td className="py-3 text-right text-success font-medium">{formatCurrency(sale.profit)}</td>
                    <td className="py-3 text-center">
                      {sale.vatIncluded ? (
                        <Badge className="bg-primary/10 text-primary border-primary/20 text-[10px]">{formatCurrency(sale.vatAmount)}</Badge>
                      ) : (
                        <span className="text-muted-foreground text-xs">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredTx.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-6">No transactions found</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
