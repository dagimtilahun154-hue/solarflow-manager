import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, Pencil, Plus, Wallet } from "lucide-react";

interface Worker {
  id: number;
  name: string;
  role: string;
  salary: number;
}

const initialWorkers: Worker[] = [
  { id: 1, name: "Abebe Kebede", role: "Technician", salary: 12000 },
  { id: 2, name: "Hana Tesfaye", role: "Finance Officer", salary: 15000 },
];

export default function PayrollPage() {
  const [workers, setWorkers] = useState<Worker[]>(initialWorkers);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [salary, setSalary] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  const totalPayroll = useMemo(() => {
    return workers.reduce((sum, worker) => sum + worker.salary, 0);
  }, [workers]);

  const resetForm = () => {
    setName("");
    setRole("");
    setSalary("");
    setEditingId(null);
  };

  const handleSubmit = () => {
    if (!name.trim() || !role.trim() || !salary.trim()) return;

    const parsedSalary = Number(salary);

    if (Number.isNaN(parsedSalary) || parsedSalary < 0) return;

    if (editingId !== null) {
      setWorkers((prev) =>
        prev.map((worker) =>
          worker.id === editingId
            ? { ...worker, name: name.trim(), role: role.trim(), salary: parsedSalary }
            : worker
        )
      );
    } else {
      const newWorker: Worker = {
        id: Date.now(),
        name: name.trim(),
        role: role.trim(),
        salary: parsedSalary,
      };
      setWorkers((prev) => [...prev, newWorker]);
    }

    resetForm();
  };

  const handleEdit = (worker: Worker) => {
    setName(worker.name);
    setRole(worker.role);
    setSalary(String(worker.salary));
    setEditingId(worker.id);
  };

  const handleDelete = (id: number) => {
    setWorkers((prev) => prev.filter((worker) => worker.id !== id));

    if (editingId === id) {
      resetForm();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
          <Wallet className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Payroll Management</h1>
          <p className="text-sm text-muted-foreground">
            Add, edit, and delete workers and manage salary records.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>{editingId !== null ? "Edit Worker" : "Add Worker"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="worker-name">Worker Name</Label>
              <Input
                id="worker-name"
                placeholder="Enter worker name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="worker-role">Job Role</Label>
              <Input
                id="worker-role"
                placeholder="Enter job role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="worker-salary">Monthly Salary (ETB)</Label>
              <Input
                id="worker-salary"
                type="number"
                placeholder="Enter salary"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSubmit} className="flex-1">
                {editingId !== null ? (
                  <>
                    <Pencil className="mr-2 h-4 w-4" />
                    Update Worker
                  </>
                ) : (
                  <>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Worker
                  </>
                )}
              </Button>

              {editingId !== null && (
                <Button variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Total Monthly Payroll</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">ETB {totalPayroll.toLocaleString()}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Workers Salary List</CardTitle>
            </CardHeader>
            <CardContent>
              {workers.length === 0 ? (
                <p className="text-sm text-muted-foreground">No workers added yet.</p>
              ) : (
                <div className="space-y-3">
                  {workers.map((worker) => (
                    <div
                      key={worker.id}
                      className="flex flex-col gap-3 rounded-xl border p-4 md:flex-row md:items-center md:justify-between"
                    >
                      <div>
                        <h3 className="font-semibold">{worker.name}</h3>
                        <p className="text-sm text-muted-foreground">{worker.role}</p>
                        <p className="mt-1 text-sm font-medium">
                          Salary: ETB {worker.salary.toLocaleString()}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <Button variant="outline" onClick={() => handleEdit(worker)}>
                          <Pencil className="mr-2 h-4 w-4" />
                          Edit
                        </Button>
                        <Button variant="destructive" onClick={() => handleDelete(worker.id)}>
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Job Descriptions</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border p-4">
                <h3 className="mb-2 font-semibold">Admin Job Description</h3>
                <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                  <li>Manage users and access permissions</li>
                  <li>Maintain system settings and security</li>
                  <li>Monitor inventory, products, and reports</li>
                  <li>Support daily operation of the solar pump system</li>
                  <li>Keep records organized and updated</li>
                </ul>
              </div>

              <div className="rounded-xl border p-4">
                <h3 className="mb-2 font-semibold">Finance Job Description</h3>
                <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                  <li>Record income, expenses, and sales transactions</li>
                  <li>Manage payroll and worker salary details</li>
                  <li>Track VAT history and financial reports</li>
                  <li>Check profit and business performance</li>
                  <li>Help maintain accurate financial records</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}