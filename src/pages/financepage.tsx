import { useMemo, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle2, XCircle, Wallet, Receipt, Landmark, ClipboardList } from "lucide-react";

type RequestStatus = "pending" | "approved" | "rejected";

interface FinanceItem {
  id: number;
  title: string;
  source: string;
  amount: number;
  status: RequestStatus;
}

export default function FinancePage() {
  const [costs, setCosts] = useState<FinanceItem[]>([
    { id: 1, title: "Inventory Purchase", source: "Inventory", amount: 35000, status: "pending" },
    { id: 2, title: "Field Installation Materials", source: "Field Work", amount: 18000, status: "approved" },
    { id: 3, title: "VAT Payment", source: "VAT", amount: 7200, status: "pending" },
  ]);

  const [expenses, setExpenses] = useState<FinanceItem[]>([
    { id: 11, title: "Worker Per Diem", source: "Cash Expense", amount: 2500, status: "pending" },
    { id: 12, title: "Transport Expense", source: "Cash Expense", amount: 1600, status: "approved" },
  ]);

  const [budgetDaily, setBudgetDaily] = useState("20000");
  const [budgetMonthly, setBudgetMonthly] = useState("300000");
  const [budgetYearly, setBudgetYearly] = useState("3600000");
  const [newExpenseTitle, setNewExpenseTitle] = useState("");
  const [newExpenseAmount, setNewExpenseAmount] = useState("");

  const updateStatus = (
    setter: React.Dispatch<React.SetStateAction<FinanceItem[]>>,
    id: number,
    status: RequestStatus
  ) => {
    setter((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
  };

  const addExpense = () => {
    if (!newExpenseTitle.trim() || !newExpenseAmount.trim()) return;

    const amount = Number(newExpenseAmount);
    if (Number.isNaN(amount) || amount <= 0) return;

    setExpenses((prev) => [
      {
        id: Date.now(),
        title: newExpenseTitle.trim(),
        source: "Manual Expense",
        amount,
        status: "pending",
      },
      ...prev,
    ]);

    setNewExpenseTitle("");
    setNewExpenseAmount("");
  };

  const totalApprovedCosts = useMemo(
    () => costs.filter((item) => item.status === "approved").reduce((sum, item) => sum + item.amount, 0),
    [costs]
  );

  const totalApprovedExpenses = useMemo(
    () => expenses.filter((item) => item.status === "approved").reduce((sum, item) => sum + item.amount, 0),
    [expenses]
  );

  const pendingRequests = [...costs, ...expenses].filter((item) => item.status === "pending").length;

  const FinanceTable = ({
    title,
    items,
    onApprove,
    onReject,
  }: {
    title: string;
    items: FinanceItem[];
    onApprove: (id: number) => void;
    onReject: (id: number) => void;
  }) => (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">No records found.</p>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 rounded-xl border p-4 md:flex-row md:items-center md:justify-between"
              >
                <div>
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">Source: {item.source}</p>
                  <p className="text-sm font-medium mt-1">ETB {item.amount.toLocaleString()}</p>
                  <p className="text-xs mt-1 capitalize">
                    Status:{" "}
                    <span
                      className={
                        item.status === "approved"
                          ? "text-green-600"
                          : item.status === "rejected"
                          ? "text-red-600"
                          : "text-yellow-600"
                      }
                    >
                      {item.status}
                    </span>
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => onApprove(item.id)}>
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Approve
                  </Button>
                  <Button variant="destructive" onClick={() => onReject(item.id)}>
                    <XCircle className="mr-2 h-4 w-4" />
                    Reject
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
          <Wallet className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Finance Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Approve costs, manage expenses, and control budget.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-primary" />
              <span className="text-sm text-muted-foreground">Pending Requests</span>
            </div>
            <p className="text-2xl font-bold mt-2">{pendingRequests}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2">
              <Receipt className="h-4 w-4 text-primary" />
              <span className="text-sm text-muted-foreground">Approved Costs</span>
            </div>
            <p className="text-2xl font-bold mt-2">ETB {totalApprovedCosts.toLocaleString()}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-primary" />
              <span className="text-sm text-muted-foreground">Approved Expenses</span>
            </div>
            <p className="text-2xl font-bold mt-2">ETB {totalApprovedExpenses.toLocaleString()}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2">
              <Landmark className="h-4 w-4 text-primary" />
              <span className="text-sm text-muted-foreground">Monthly Budget</span>
            </div>
            <p className="text-2xl font-bold mt-2">ETB {Number(budgetMonthly).toLocaleString()}</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="cost" className="space-y-4">
        <TabsList>
          <TabsTrigger value="cost">Cost</TabsTrigger>
          <TabsTrigger value="expense">Expense</TabsTrigger>
          <TabsTrigger value="budget">Budget</TabsTrigger>
        </TabsList>

        <TabsContent value="cost">
          <FinanceTable
            title="Cost Approval"
            items={costs}
            onApprove={(id) => updateStatus(setCosts, id, "approved")}
            onReject={(id) => updateStatus(setCosts, id, "rejected")}
          />
        </TabsContent>

        <TabsContent value="expense" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Add Expense Request</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-3">
              <Input
                placeholder="Expense title"
                value={newExpenseTitle}
                onChange={(e) => setNewExpenseTitle(e.target.value)}
              />
              <Input
                type="number"
                placeholder="Amount"
                value={newExpenseAmount}
                onChange={(e) => setNewExpenseAmount(e.target.value)}
              />
              <Button onClick={addExpense}>Add Expense</Button>
            </CardContent>
          </Card>

          <FinanceTable
            title="Expense Approval"
            items={expenses}
            onApprove={(id) => updateStatus(setExpenses, id, "approved")}
            onReject={(id) => updateStatus(setExpenses, id, "rejected")}
          />
        </TabsContent>

        <TabsContent value="budget">
          <Card>
            <CardHeader>
              <CardTitle>Budget Planning</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <label className="text-sm font-medium">Daily Budget</label>
                <Input value={budgetDaily} onChange={(e) => setBudgetDaily(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Monthly Budget</label>
                <Input value={budgetMonthly} onChange={(e) => setBudgetMonthly(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Yearly Budget</label>
                <Input value={budgetYearly} onChange={(e) => setBudgetYearly(e.target.value)} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}