import { useState, useMemo } from "react";
import { format, differenceInDays, isAfter, parseISO } from "date-fns";
import { CalendarIcon, Plus, Trash2, Search, Wrench, ChevronDown, ChevronUp, UserCheck, Package, AlertTriangle, Star, Edit, RotateCcw } from "lucide-react";
import { getAllPumpModels } from "@/lib/pump-data";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { SecurityCodeDialog } from "@/components/SecurityCodeDialog";
import { toast } from "sonner";
import { useStore } from "@/context/StoreContext";
import { FieldWork, FieldWorkEquipment, FieldWorker, ReturnForm, BEHAVIOR_LABELS } from "@/lib/fieldwork-data";

export default function FieldWorkPage() {
  const { fieldWorks, setFieldWorks, addReturnForm } = useStore();
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [returnFormOpen, setReturnFormOpen] = useState(false);
  const [returnFormFW, setReturnFormFW] = useState<FieldWork | null>(null);
  const [editingFW, setEditingFW] = useState<FieldWork | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [securityOpen, setSecurityOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  const requestSecurity = (action: () => void) => {
    setPendingAction(() => action);
    setSecurityOpen(true);
  };

  const overdueAlerts = useMemo(() => {
    const today = new Date();
    return fieldWorks.filter(
      (fw) => fw.status === "in-progress" && isAfter(today, parseISO(fw.endDate))
    );
  }, [fieldWorks]);

  const filtered = fieldWorks.filter((fw) => {
    const workerNames = fw.workers.map((w) => w.name.toLowerCase()).join(" ");
    const matchSearch =
      workerNames.includes(search.toLowerCase()) ||
      fw.pumpModel.toLowerCase().includes(search.toLowerCase()) ||
      fw.location.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || fw.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const activeCount = fieldWorks.filter((fw) => fw.status === "in-progress").length;
  const totalPayments = fieldWorks.reduce((s, fw) => s + fw.workers.reduce((ws, w) => ws + w.perDiem + w.payment, 0), 0);

  const completeFieldWork = (id: string) => {
    setFieldWorks((prev) =>
      prev.map((fw) => (fw.id === id ? { ...fw, status: "completed" as const } : fw))
    );
    toast.success("Field work marked as completed");
  };

  const deleteFieldWork = (id: string) => {
    setFieldWorks((prev) => prev.filter((fw) => fw.id !== id));
    toast.success("Field work record deleted");
  };

  const openEdit = (fw: FieldWork) => {
    setEditingFW({ ...fw, workers: fw.workers.map((w) => ({ ...w })), equipment: fw.equipment.map((e) => ({ ...e })) });
    setEditOpen(true);
  };

  const openReturnForm = (fw: FieldWork) => {
    setReturnFormFW(fw);
    setReturnFormOpen(true);
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star key={i} className={cn("h-3 w-3", i < rating ? "fill-warning text-warning" : "text-muted-foreground/30")} />
    ));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <SecurityCodeDialog
        open={securityOpen}
        onOpenChange={setSecurityOpen}
        onVerified={() => { if (pendingAction) { pendingAction(); setPendingAction(null); } }}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-heading">Field Work</h1>
          <p className="text-sm text-muted-foreground">
            {fieldWorks.length} records
            {activeCount > 0 && <span className="text-warning ml-2">• {activeCount} active</span>}
          </p>
        </div>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-1" /> New Field Work</Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>New Field Work Record</DialogTitle></DialogHeader>
            <FieldWorkForm
              onSave={(fw) => { setFieldWorks((prev) => [fw, ...prev]); setAddOpen(false); toast.success("Field work created"); }}
              onCancel={() => setAddOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Overdue Alerts */}
      {overdueAlerts.length > 0 && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              <p className="font-medium text-destructive">Overdue Field Work Alerts</p>
            </div>
            <div className="space-y-1">
              {overdueAlerts.map((fw) => (
                <p key={fw.id} className="text-sm">
                  <span className="font-medium">{fw.id}</span> — {fw.workers.map((w) => w.name).join(", ")} at {fw.location}
                  (end date was {fw.endDate}, {differenceInDays(new Date(), parseISO(fw.endDate))} days overdue)
                </p>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Wrench className="h-8 w-8 text-primary opacity-60" />
            <div>
              <p className="text-xs text-muted-foreground">Total Records</p>
              <p className="text-xl font-bold font-heading">{fieldWorks.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <UserCheck className="h-8 w-8 text-warning opacity-60" />
            <div>
              <p className="text-xs text-muted-foreground">Active / In Progress</p>
              <p className="text-xl font-bold font-heading">{activeCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Package className="h-8 w-8 text-success opacity-60" />
            <div>
              <p className="text-xs text-muted-foreground">Total Payments</p>
              <p className="text-xl font-bold font-heading">{totalPayments.toLocaleString()} ETB</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-3 mb-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input className="pl-9" placeholder="Search worker, model, location..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Field Work List */}
          <div className="space-y-3">
            {filtered.map((fw) => {
              const isOverdue = fw.status === "in-progress" && isAfter(new Date(), parseISO(fw.endDate));
              const duration = differenceInDays(parseISO(fw.endDate), parseISO(fw.startDate));
              const totalPerDiem = fw.workers.reduce((s, w) => s + w.perDiem, 0);
              const totalPayment = fw.workers.reduce((s, w) => s + w.payment, 0);

              return (
                <div key={fw.id} className={cn("border rounded-lg overflow-hidden", isOverdue && "border-destructive/50")}>
                  <div
                    className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => setExpandedId(expandedId === fw.id ? null : fw.id)}
                  >
                    <div className="flex items-center gap-4 flex-wrap">
                      <div>
                        <p className="font-medium text-sm">{fw.workers.map((w) => w.name).join(", ")}</p>
                        <p className="text-xs text-muted-foreground">{fw.workers.length} worker(s)</p>
                      </div>
                      <Badge variant="outline" className="text-xs">{fw.pumpModel}</Badge>
                      <span className="text-xs text-muted-foreground">{fw.location}</span>
                      <span className="text-xs text-muted-foreground">{fw.startDate} → {fw.endDate}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {isOverdue && <Badge variant="destructive" className="text-xs">Overdue</Badge>}
                      <Badge className={fw.status === "in-progress" ? "bg-warning/15 text-warning border-warning/20" : "bg-success/15 text-success border-success/20"}>
                        {fw.status === "in-progress" ? "In Progress" : "Completed"}
                      </Badge>
                      {expandedId === fw.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </div>
                  </div>

                  {expandedId === fw.id && (
                    <div className="border-t p-4 bg-muted/20 space-y-4">
                      {/* Workers table */}
                      <div>
                        <p className="text-sm font-medium mb-2">Workers</p>
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="border-b text-left text-muted-foreground">
                                <th className="pb-2 font-medium">Name</th>
                                <th className="pb-2 font-medium">ID</th>
                                <th className="pb-2 font-medium">Behavior</th>
                                <th className="pb-2 font-medium text-right">Per Diem</th>
                                <th className="pb-2 font-medium text-right">Payment</th>
                              </tr>
                            </thead>
                            <tbody>
                              {fw.workers.map((w, i) => (
                                <tr key={i} className="border-b last:border-0">
                                  <td className="py-2 font-medium">{w.name}</td>
                                  <td className="py-2 text-muted-foreground">{w.id}</td>
                                  <td className="py-2">
                                    <div className="flex items-center gap-1">
                                      {renderStars(w.behaviorRating)}
                                      <span className="text-xs text-muted-foreground ml-1">{BEHAVIOR_LABELS[w.behaviorRating]}</span>
                                    </div>
                                  </td>
                                  <td className="py-2 text-right">{w.perDiem.toLocaleString()} ETB</td>
                                  <td className="py-2 text-right">{w.payment.toLocaleString()} ETB</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Equipment table */}
                      <div>
                        <p className="text-sm font-medium mb-2">Equipment Tracking</p>
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="border-b text-left text-muted-foreground">
                                <th className="pb-2 font-medium">Equipment</th>
                                <th className="pb-2 font-medium text-center">Taken</th>
                                <th className="pb-2 font-medium text-center">Returned</th>
                                <th className="pb-2 font-medium text-center">Used</th>
                                <th className="pb-2 font-medium text-center">Unit</th>
                              </tr>
                            </thead>
                            <tbody>
                              {fw.equipment.map((eq, i) => (
                                <tr key={i} className="border-b last:border-0">
                                  <td className="py-2 font-medium">{eq.name}</td>
                                  <td className="py-2 text-center">{eq.quantityTaken}</td>
                                  <td className="py-2 text-center text-primary">{eq.quantityReturned}</td>
                                  <td className="py-2 text-center text-success">{eq.quantityUsed}</td>
                                  <td className="py-2 text-center text-muted-foreground">{eq.unit}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Return Forms */}
                      {fw.returnForms && fw.returnForms.length > 0 && (
                        <div>
                          <p className="text-sm font-medium mb-2">Return Forms</p>
                          <div className="space-y-2">
                            {fw.returnForms.map((rf) => (
                              <div key={rf.id} className="rounded-lg border bg-card p-3 space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold">{rf.id}</span>
                                  <Badge className={
                                    rf.status === "approved" ? "bg-success/15 text-success border-success/20" :
                                    rf.status === "reviewed" ? "bg-info/15 text-info border-info/20" :
                                    "bg-warning/15 text-warning border-warning/20"
                                  }>
                                    {rf.status}
                                  </Badge>
                                </div>
                                <div className="text-xs space-y-1">
                                  <p><span className="text-muted-foreground">Worker:</span> {rf.workerName}</p>
                                  <p><span className="text-muted-foreground">Date:</span> {rf.date}</p>
                                  {rf.returnedMaterials.length > 0 && (
                                    <div>
                                      <span className="text-muted-foreground">Returned:</span>
                                      {rf.returnedMaterials.map((m, mi) => (
                                        <span key={mi} className="ml-1">{m.name} x{m.quantity} ({m.condition}){mi < rf.returnedMaterials.length - 1 ? "," : ""}</span>
                                      ))}
                                    </div>
                                  )}
                                  {rf.comments && <p><span className="text-muted-foreground">Comments:</span> {rf.comments}</p>}
                                  {rf.otherNotes && <p><span className="text-muted-foreground">Notes:</span> {rf.otherNotes}</p>}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex items-center gap-6 text-sm flex-wrap">
                        <div>
                          <span className="text-muted-foreground">Duration: </span>
                          <span className="font-medium">{duration} days</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Total Per Diem: </span>
                          <span className="font-medium">{totalPerDiem.toLocaleString()} ETB</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Total Payment: </span>
                          <span className="font-medium">{totalPayment.toLocaleString()} ETB</span>
                        </div>
                        {fw.notes && (
                          <div>
                            <span className="text-muted-foreground">Notes: </span>
                            <span>{fw.notes}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2 flex-wrap">
                        <Button size="sm" variant="outline" onClick={() => requestSecurity(() => openEdit(fw))}>
                          <Edit className="h-4 w-4 mr-1" /> Edit
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => openReturnForm(fw)}>
                          <RotateCcw className="h-4 w-4 mr-1" /> Add Return Form
                        </Button>
                        {fw.status === "in-progress" && (
                          <Button size="sm" onClick={() => completeFieldWork(fw.id)}>
                            <UserCheck className="h-4 w-4 mr-1" /> Mark Completed
                          </Button>
                        )}
                        <Button size="sm" variant="destructive" onClick={() => requestSecurity(() => deleteFieldWork(fw.id))}>
                          <Trash2 className="h-4 w-4 mr-1" /> Delete
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            {filtered.length === 0 && (
              <p className="text-center py-8 text-muted-foreground">No field work records found.</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Edit Field Work</DialogTitle></DialogHeader>
          {editingFW && (
            <FieldWorkForm
              initialData={editingFW}
              onSave={(fw) => {
                setFieldWorks((prev) => prev.map((f) => (f.id === fw.id ? fw : f)));
                setEditOpen(false);
                toast.success("Field work updated");
              }}
              onCancel={() => setEditOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Return Form Dialog */}
      <Dialog open={returnFormOpen} onOpenChange={setReturnFormOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Add Return Form</DialogTitle></DialogHeader>
          {returnFormFW && (
            <ReturnFormComponent
              fieldWork={returnFormFW}
              onSave={(form) => {
                addReturnForm(returnFormFW.id, form);
                setReturnFormOpen(false);
                toast.success("Return form added");
              }}
              onCancel={() => setReturnFormOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* Return Form Component */
function ReturnFormComponent({ fieldWork, onSave, onCancel }: {
  fieldWork: FieldWork;
  onSave: (form: ReturnForm) => void;
  onCancel: () => void;
}) {
  const [workerName, setWorkerName] = useState("");
  const [date, setDate] = useState<Date>(new Date());
  const [materials, setMaterials] = useState<{ name: string; quantity: number; condition: string }[]>([
    { name: "", quantity: 1, condition: "Good" },
  ]);
  const [comments, setComments] = useState("");
  const [otherNotes, setOtherNotes] = useState("");

  const addMaterial = () => {
    setMaterials([...materials, { name: "", quantity: 1, condition: "Good" }]);
  };

  const updateMaterial = (index: number, field: string, value: string | number) => {
    setMaterials(materials.map((m, i) => (i === index ? { ...m, [field]: value } : m)));
  };

  const removeMaterial = (index: number) => {
    setMaterials(materials.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    if (!workerName.trim()) { toast.error("Select a worker"); return; }
    const validMaterials = materials.filter((m) => m.name.trim());
    if (validMaterials.length === 0) { toast.error("Add at least one returned material"); return; }

    onSave({
      id: `RF${Date.now().toString().slice(-6)}`,
      fieldWorkId: fieldWork.id,
      workerName,
      date: format(date, "yyyy-MM-dd"),
      returnedMaterials: validMaterials,
      comments,
      otherNotes,
      status: "pending",
    });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label>Worker Name</Label>
        <Select value={workerName} onValueChange={setWorkerName}>
          <SelectTrigger><SelectValue placeholder="Select worker..." /></SelectTrigger>
          <SelectContent>
            {fieldWork.workers.map((w) => (
              <SelectItem key={w.id} value={w.name}>{w.name} ({w.id})</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label>Return Date</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-full justify-start text-left font-normal">
              <CalendarIcon className="mr-2 h-4 w-4" />
              {format(date, "PPP")}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar mode="single" selected={date} onSelect={(d) => d && setDate(d)} initialFocus className="p-3 pointer-events-auto" />
          </PopoverContent>
        </Popover>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium">Returned Materials</Label>
          <Button variant="outline" size="sm" onClick={addMaterial}>
            <Plus className="h-3 w-3 mr-1" /> Add
          </Button>
        </div>
        {materials.map((m, i) => (
          <div key={i} className="flex gap-2 items-center">
            <Select value={m.name} onValueChange={(v) => updateMaterial(i, "name", v)}>
              <SelectTrigger className="flex-1"><SelectValue placeholder="Material..." /></SelectTrigger>
              <SelectContent>
                {fieldWork.equipment.map((eq) => (
                  <SelectItem key={eq.name} value={eq.name}>{eq.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input className="w-16" type="number" min={1} value={m.quantity} onChange={(e) => updateMaterial(i, "quantity", Number(e.target.value))} />
            <Select value={m.condition} onValueChange={(v) => updateMaterial(i, "condition", v)}>
              <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Good">Good</SelectItem>
                <SelectItem value="Damaged">Damaged</SelectItem>
                <SelectItem value="Lost">Lost</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="ghost" size="icon" onClick={() => removeMaterial(i)} disabled={materials.length === 1}>
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ))}
      </div>

      <div className="space-y-1.5">
        <Label>Comments</Label>
        <Textarea value={comments} onChange={(e) => setComments(e.target.value)} placeholder="Work summary, observations..." />
      </div>

      <div className="space-y-1.5">
        <Label>Other Notes</Label>
        <Textarea value={otherNotes} onChange={(e) => setOtherNotes(e.target.value)} placeholder="Additional information..." />
      </div>

      <div className="flex gap-2 justify-end">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={handleSave}>Submit Return Form</Button>
      </div>
    </div>
  );
}

/* Field Work Form (unchanged logic) */
function FieldWorkForm({ onSave, onCancel, initialData }: {
  onSave: (fw: FieldWork) => void;
  onCancel: () => void;
  initialData?: FieldWork;
}) {
  const pumpModels = getAllPumpModels();
  const [startDate, setStartDate] = useState<Date>(initialData ? parseISO(initialData.startDate) : new Date());
  const [endDate, setEndDate] = useState<Date>(initialData ? parseISO(initialData.endDate) : new Date());
  const [workers, setWorkers] = useState<FieldWorker[]>(
    initialData?.workers || [{ name: "", id: "", behaviorRating: 3, perDiem: 0, payment: 0 }]
  );
  const [pumpModel, setPumpModel] = useState(initialData?.pumpModel || "");
  const [location, setLocation] = useState(initialData?.location || "");
  const [notes, setNotes] = useState(initialData?.notes || "");
  const [equipment, setEquipment] = useState<FieldWorkEquipment[]>(
    initialData?.equipment || [{ name: "", quantityTaken: 1, quantityReturned: 0, quantityUsed: 0, unit: "Piece" }]
  );

  const addWorker = () => {
    setWorkers([...workers, { name: "", id: "", behaviorRating: 3, perDiem: 0, payment: 0 }]);
  };

  const updateWorker = (index: number, field: keyof FieldWorker, value: string | number) => {
    setWorkers(workers.map((w, i) => (i === index ? { ...w, [field]: value } : w)));
  };

  const removeWorker = (index: number) => {
    setWorkers(workers.filter((_, i) => i !== index));
  };

  const addEquipmentRow = () => {
    setEquipment([...equipment, { name: "", quantityTaken: 1, quantityReturned: 0, quantityUsed: 0, unit: "Piece" }]);
  };

  const updateEquipment = (index: number, field: keyof FieldWorkEquipment, value: string | number) => {
    setEquipment(equipment.map((eq, i) => (i === index ? { ...eq, [field]: value } : eq)));
  };

  const removeEquipment = (index: number) => {
    setEquipment(equipment.filter((_, i) => i !== index));
  };

  const loadFromModel = (modelId: string) => {
    const model = pumpModels.find((m) => m.id === modelId);
    if (model) {
      setPumpModel(model.model);
      setEquipment(
        model.equipment.map((e) => ({
          name: e.name,
          quantityTaken: e.quantity,
          quantityReturned: 0,
          quantityUsed: 0,
          unit: e.unit,
        }))
      );
    }
  };

  const handleSave = () => {
    const validWorkers = workers.filter((w) => w.name.trim());
    if (validWorkers.length === 0) { toast.error("Add at least one worker"); return; }
    if (validWorkers.some((w) => !w.id.trim())) { toast.error("Enter ID for all workers"); return; }
    const validEquipment = equipment.filter((e) => e.name.trim());
    if (validEquipment.length === 0) { toast.error("Add at least one equipment"); return; }

    onSave({
      id: initialData?.id || `FW${Date.now().toString().slice(-6)}`,
      startDate: format(startDate, "yyyy-MM-dd"),
      endDate: format(endDate, "yyyy-MM-dd"),
      workers: validWorkers,
      pumpModel: pumpModel || "N/A",
      location,
      status: initialData?.status || "in-progress",
      equipment: validEquipment,
      notes,
    });
  };

  return (
    <div className="space-y-5">
      {/* Workers Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-base font-medium">Workers</Label>
          <Button variant="outline" size="sm" onClick={addWorker}>
            <Plus className="h-3 w-3 mr-1" /> Add Worker
          </Button>
        </div>
        {workers.map((w, i) => (
          <Card key={i} className="p-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Name</Label>
                <Input value={w.name} onChange={(e) => updateWorker(i, "name", e.target.value)} placeholder="Full name" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Worker ID</Label>
                <Input value={w.id} onChange={(e) => updateWorker(i, "id", e.target.value)} placeholder="WK-xxx" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Behavior Rating</Label>
                <Select value={String(w.behaviorRating)} onValueChange={(v) => updateWorker(i, "behaviorRating", Number(v))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5].map((r) => (
                      <SelectItem key={r} value={String(r)}>{r} — {BEHAVIOR_LABELS[r]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Per Diem (ETB)</Label>
                <Input type="number" value={w.perDiem} onChange={(e) => updateWorker(i, "perDiem", Number(e.target.value))} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Payment (ETB)</Label>
                <Input type="number" value={w.payment} onChange={(e) => updateWorker(i, "payment", Number(e.target.value))} />
              </div>
              <div className="flex items-end">
                <Button variant="ghost" size="icon" onClick={() => removeWorker(i)} disabled={workers.length === 1}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Dates & Location */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <Label>Start Date</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className={cn("w-full justify-start text-left font-normal")}>
                <CalendarIcon className="mr-2 h-4 w-4" />
                {format(startDate, "PPP")}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar mode="single" selected={startDate} onSelect={(d) => d && setStartDate(d)} initialFocus className="p-3 pointer-events-auto" />
            </PopoverContent>
          </Popover>
        </div>
        <div className="space-y-1.5">
          <Label>End Date</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className={cn("w-full justify-start text-left font-normal")}>
                <CalendarIcon className="mr-2 h-4 w-4" />
                {format(endDate, "PPP")}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar mode="single" selected={endDate} onSelect={(d) => d && setEndDate(d)} initialFocus className="p-3 pointer-events-auto" />
            </PopoverContent>
          </Popover>
        </div>
        <div className="space-y-1.5">
          <Label>Location</Label>
          <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City / Site" />
        </div>
      </div>

      {/* Pump Model */}
      <div className="space-y-1.5">
        <Label>Pump Model (optional — auto-loads equipment)</Label>
        <Select onValueChange={(v) => loadFromModel(v)}>
          <SelectTrigger><SelectValue placeholder="Select to auto-load equipment" /></SelectTrigger>
          <SelectContent>
            {pumpModels.map((m) => (
              <SelectItem key={m.id} value={m.id}>{m.model}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Equipment */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-base font-medium">Equipment</Label>
          <Button variant="outline" size="sm" onClick={addEquipmentRow}>
            <Plus className="h-3 w-3 mr-1" /> Add Equipment
          </Button>
        </div>
        <div className="space-y-2">
          {equipment.map((eq, i) => (
            <div key={i} className="flex gap-2 items-center">
              <Input className="flex-1" placeholder="Equipment name" value={eq.name} onChange={(e) => updateEquipment(i, "name", e.target.value)} />
              <Input className="w-16" type="number" placeholder="Taken" value={eq.quantityTaken} onChange={(e) => updateEquipment(i, "quantityTaken", Number(e.target.value))} />
              <Input className="w-16" type="number" placeholder="Ret." value={eq.quantityReturned} onChange={(e) => updateEquipment(i, "quantityReturned", Number(e.target.value))} />
              <Input className="w-16" type="number" placeholder="Used" value={eq.quantityUsed} onChange={(e) => updateEquipment(i, "quantityUsed", Number(e.target.value))} />
              <Input className="w-20" placeholder="Unit" value={eq.unit} onChange={(e) => updateEquipment(i, "unit", e.target.value)} />
              <Button variant="ghost" size="icon" onClick={() => removeEquipment(i)} disabled={equipment.length === 1}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Notes</Label>
        <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Additional notes..." />
      </div>

      <div className="flex gap-2 justify-end">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={handleSave}>{initialData ? "Update" : "Create"} Field Work</Button>
      </div>
    </div>
  );
}
