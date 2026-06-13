import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getPumpModel, getEquipmentTotal, pumpCategories, EquipmentItem } from "@/lib/pump-data";
import { formatCurrency } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SecurityCodeDialog } from "@/components/SecurityCodeDialog";
import { ArrowLeft, Zap, Droplets, Gauge, Sun, ChevronRight, ShoppingCart, Package, Pencil, Plus, Trash2, Save } from "lucide-react";
import { toast } from "sonner";

export default function PumpDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const pump = getPumpModel(id || "");
  const parentCategory = pumpCategories.find((c) => c.models.some((m) => m.id === id));

  // Editing state
  const [editPerformance, setEditPerformance] = useState(false);
  const [editEquipment, setEditEquipment] = useState(false);
  const [securityOpen, setSecurityOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  // Editable data (local copies)
  const [perfData, setPerfData] = useState(pump?.performanceData || []);
  const [equipData, setEquipData] = useState<EquipmentItem[]>(pump?.equipment || []);

  const requestSecurity = (action: () => void) => {
    setPendingAction(() => action);
    setSecurityOpen(true);
  };

  if (!pump) {
    return (
      <div className="text-center py-20 space-y-4">
        <p className="text-muted-foreground">Pump model not found.</p>
        <Button variant="outline" onClick={() => navigate("/pumps")}><ArrowLeft className="h-4 w-4 mr-1" /> Back to Products</Button>
      </div>
    );
  }

  const totalEquipmentCost = getEquipmentTotal(equipData);

  const updatePerfRow = (index: number, field: "head" | "flow", value: number) => {
    setPerfData(perfData.map((r, i) => (i === index ? { ...r, [field]: value } : r)));
  };
  const addPerfRow = () => setPerfData([...perfData, { head: 0, flow: 0 }]);
  const removePerfRow = (index: number) => setPerfData(perfData.filter((_, i) => i !== index));

  const updateEquipRow = (index: number, field: keyof EquipmentItem, value: string | number) => {
    setEquipData(equipData.map((r, i) => (i === index ? { ...r, [field]: value } : r)));
  };
  const addEquipRow = () => setEquipData([...equipData, { name: "", quantity: 1, unit: "Piece", price: 0 }]);
  const removeEquipRow = (index: number) => setEquipData(equipData.filter((_, i) => i !== index));

  const savePerformance = () => {
    // In a real app, this would persist to DB
    toast.success("Performance data updated");
    setEditPerformance(false);
  };

  const saveEquipment = () => {
    toast.success("Equipment list updated");
    setEditEquipment(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <SecurityCodeDialog
        open={securityOpen}
        onOpenChange={setSecurityOpen}
        onVerified={() => { if (pendingAction) { pendingAction(); setPendingAction(null); } }}
      />

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground flex-wrap">
        <button onClick={() => navigate("/pumps")} className="hover:text-foreground transition-colors">Solar Pumps</button>
        <ChevronRight className="h-3 w-3" />
        <button onClick={() => navigate("/pumps")} className="hover:text-foreground transition-colors">{parentCategory?.name || "Category"}</button>
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground font-medium">{pump.model}</span>
      </div>

      <Button variant="ghost" onClick={() => navigate("/pumps")} className="mb-2">
        <ArrowLeft className="h-4 w-4 mr-1" /> Back to Models
      </Button>

      {/* Header with images and specs */}
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:w-1/2 space-y-4">
          <Card className="overflow-hidden">
            <div className="h-64 bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
              <div className="text-center space-y-2">
                <Droplets className="h-16 w-16 text-primary mx-auto" />
                <p className="text-sm text-muted-foreground">Pump Image</p>
              </div>
            </div>
          </Card>
          <div className="grid grid-cols-2 gap-4">
            <Card className="overflow-hidden">
              <div className="h-32 bg-gradient-to-br from-info/10 to-primary/10 flex items-center justify-center">
                <div className="text-center space-y-1">
                  <Gauge className="h-8 w-8 text-info mx-auto" />
                  <p className="text-xs text-muted-foreground">Controller</p>
                </div>
              </div>
            </Card>
            <Card className="overflow-hidden">
              <div className="h-32 bg-gradient-to-br from-success/10 to-accent/10 flex items-center justify-center">
                <div className="text-center space-y-1">
                  <Sun className="h-8 w-8 text-success mx-auto" />
                  <p className="text-xs text-muted-foreground">Solar Panel</p>
                </div>
              </div>
            </Card>
          </div>
        </div>

        <div className="lg:w-1/2 space-y-4">
          <div>
            <h1 className="text-2xl font-bold font-heading">{pump.model}</h1>
            <p className="text-muted-foreground mt-1">{pump.description}</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Badge className="bg-primary/10 text-primary border-primary/20"><Zap className="h-3 w-3 mr-1" /> {pump.power}</Badge>
            <Badge variant="outline">{pump.voltage}</Badge>
            <Badge variant="outline"><Droplets className="h-3 w-3 mr-1" /> Max {perfData[0]?.head}m</Badge>
          </div>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm font-heading">Specifications</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="space-y-1"><p className="text-muted-foreground text-xs">Power</p><p className="font-medium">{pump.power}</p></div>
                <div className="space-y-1"><p className="text-muted-foreground text-xs">Voltage Range</p><p className="font-medium">{pump.voltage}</p></div>
                <div className="space-y-1"><p className="text-muted-foreground text-xs">Max Head</p><p className="font-medium">{perfData[0]?.head}m</p></div>
                <div className="space-y-1"><p className="text-muted-foreground text-xs">Max Flow</p><p className="font-medium">{perfData[perfData.length - 1]?.flow} m³/h</p></div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Equipment Cost</p>
                  <p className="text-2xl font-bold font-heading text-primary">{totalEquipmentCost.toLocaleString()} ETB</p>
                </div>
                <Button onClick={() => navigate(`/pos?model=${pump.id}`)}><ShoppingCart className="h-4 w-4 mr-1" /> Sell This Model</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Performance Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-heading">Performance Data</CardTitle>
            {!editPerformance ? (
              <Button variant="outline" size="sm" onClick={() => requestSecurity(() => setEditPerformance(true))}>
                <Pencil className="h-4 w-4 mr-1" /> Edit
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button size="sm" onClick={savePerformance}><Save className="h-4 w-4 mr-1" /> Save</Button>
                <Button variant="outline" size="sm" onClick={() => { setPerfData(pump.performanceData); setEditPerformance(false); }}>Cancel</Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-2 font-medium">Head (m)</th>
                  <th className="pb-2 font-medium text-right">Flow (m³/h)</th>
                  {editPerformance && <th className="pb-2 w-12"></th>}
                </tr>
              </thead>
              <tbody>
                {perfData.map((row, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="py-3">
                      {editPerformance ? (
                        <Input type="number" value={row.head} onChange={(e) => updatePerfRow(i, "head", Number(e.target.value))} className="w-28 h-8" />
                      ) : (
                        <span className="font-medium">{row.head}</span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      {editPerformance ? (
                        <Input type="number" step="0.01" value={row.flow} onChange={(e) => updatePerfRow(i, "flow", Number(e.target.value))} className="w-28 h-8 ml-auto" />
                      ) : (
                        row.flow
                      )}
                    </td>
                    {editPerformance && (
                      <td className="py-3">
                        <Button variant="ghost" size="icon" onClick={() => removePerfRow(i)} className="h-8 w-8">
                          <Trash2 className="h-3 w-3 text-destructive" />
                        </Button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {editPerformance && (
              <Button variant="outline" size="sm" className="mt-2" onClick={addPerfRow}>
                <Plus className="h-3 w-3 mr-1" /> Add Row
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Equipment List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-heading flex items-center gap-2">
              <Package className="h-4 w-4" /> Equipment Used for This Model
            </CardTitle>
            {!editEquipment ? (
              <Button variant="outline" size="sm" onClick={() => requestSecurity(() => setEditEquipment(true))}>
                <Pencil className="h-4 w-4 mr-1" /> Edit
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button size="sm" onClick={saveEquipment}><Save className="h-4 w-4 mr-1" /> Save</Button>
                <Button variant="outline" size="sm" onClick={() => { setEquipData(pump.equipment); setEditEquipment(false); }}>Cancel</Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-2 font-medium">Product</th>
                  <th className="pb-2 font-medium text-center">Quantity</th>
                  <th className="pb-2 font-medium text-center">Unit</th>
                  <th className="pb-2 font-medium text-right">Unit Price</th>
                  <th className="pb-2 font-medium text-right">Total</th>
                  {editEquipment && <th className="pb-2 w-12"></th>}
                </tr>
              </thead>
              <tbody>
                {equipData.map((item, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="py-3">
                      {editEquipment ? (
                        <Input value={item.name} onChange={(e) => updateEquipRow(i, "name", e.target.value)} className="h-8" />
                      ) : (
                        <span className="font-medium">{item.name}</span>
                      )}
                    </td>
                    <td className="py-3 text-center">
                      {editEquipment ? (
                        <Input type="number" value={item.quantity} onChange={(e) => updateEquipRow(i, "quantity", Number(e.target.value))} className="w-20 h-8 mx-auto text-center" />
                      ) : (
                        item.quantity
                      )}
                    </td>
                    <td className="py-3 text-center">
                      {editEquipment ? (
                        <Input value={item.unit} onChange={(e) => updateEquipRow(i, "unit", e.target.value)} className="w-24 h-8 mx-auto text-center" />
                      ) : (
                        <span className="text-muted-foreground">{item.unit}</span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      {editEquipment ? (
                        <Input type="number" value={item.price} onChange={(e) => updateEquipRow(i, "price", Number(e.target.value))} className="w-28 h-8 ml-auto" />
                      ) : (
                        <>{item.price.toLocaleString()} ETB</>
                      )}
                    </td>
                    <td className="py-3 text-right font-medium">{(item.price * item.quantity).toLocaleString()} ETB</td>
                    {editEquipment && (
                      <td className="py-3">
                        <Button variant="ghost" size="icon" onClick={() => removeEquipRow(i)} className="h-8 w-8">
                          <Trash2 className="h-3 w-3 text-destructive" />
                        </Button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2">
                  <td colSpan={4} className="py-3 font-bold text-right">Total Equipment Cost</td>
                  <td className="py-3 text-right font-bold text-primary">{totalEquipmentCost.toLocaleString()} ETB</td>
                  {editEquipment && <td></td>}
                </tr>
              </tfoot>
            </table>
            {editEquipment && (
              <Button variant="outline" size="sm" className="mt-2" onClick={addEquipRow}>
                <Plus className="h-3 w-3 mr-1" /> Add Equipment
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
