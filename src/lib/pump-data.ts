import { formatCurrency } from "./data";

export interface EquipmentItem {
  productId?: string; // links to inventory product
  name: string;
  quantity: number;
  unit: string;
  price: number; // ETB
}

export interface PumpModel {
  id: string;
  model: string;
  power: string;
  voltage: string;
  description: string;
  image?: string;
  controllerImage?: string;
  panelImage?: string;
  performanceData: { head: number; flow: number }[];
  equipment: EquipmentItem[];
}

export interface PumpCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  models: PumpModel[];
}

export const pumpCategories: PumpCategory[] = [
  {
    id: "ac-dc-solar",
    name: "AC/DC SOLAR PUMP",
    description: "High-efficiency AC/DC solar submersible pumps for agricultural and residential water supply systems.",
    icon: "sun",
    models: [
      {
        id: "PM1",
        model: "4DGS3-100/5-2200S-A/D",
        power: "2200W",
        voltage: "DC 80V-420V",
        description: "Solar submersible pump for medium depth wells, ideal for small to medium irrigation systems.",
        performanceData: [
          { head: 111.38, flow: 1 },
          { head: 106.28, flow: 2.01 },
          { head: 99.75, flow: 3 },
          { head: 89.85, flow: 4.02 },
        ],
        equipment: [
          { name: "Pump 2200W", quantity: 1, unit: "Piece", price: 35000 },
          { name: "Pump Controller 2200W", quantity: 1, unit: "Piece", price: 8000 },
          { name: "Solar Panel 330W", quantity: 8, unit: "Piece", price: 6500 },
          { name: "Solar Panel Rod", quantity: 1, unit: "Pack", price: 2500 },
          { name: "HDPE Pipe 1.5 inch", quantity: 1, unit: "Roll (20m)", price: 3000 },
          { name: "Iron Foot Valve 4 inch", quantity: 1, unit: "Piece", price: 800 },
          { name: "HDPE Elbow 2 inch", quantity: 2, unit: "Piece", price: 350 },
          { name: "HDPE Socket 2 inch", quantity: 2, unit: "Piece", price: 250 },
          { name: "GS Union 4 inch", quantity: 1, unit: "Piece", price: 900 },
          { name: "Float Switch", quantity: 1, unit: "Piece", price: 600 },
        ],
      },
      {
        id: "PM2",
        model: "4DGS3-137/7-3000-A/D",
        power: "3000W",
        voltage: "DC 120V-500V",
        description: "High-efficiency solar pump for deeper wells with consistent flow rate.",
        performanceData: [
          { head: 137, flow: 1.0 },
          { head: 125, flow: 2.0 },
          { head: 110, flow: 3.0 },
          { head: 90, flow: 4.0 },
        ],
        equipment: [
          { name: "Pump 3000W", quantity: 1, unit: "Piece", price: 42000 },
          { name: "Pump Controller 3000W", quantity: 1, unit: "Piece", price: 10000 },
          { name: "Solar Panel 330W", quantity: 10, unit: "Piece", price: 6500 },
          { name: "Solar Panel Rod", quantity: 1, unit: "Pack", price: 2500 },
          { name: "HDPE Pipe 2 inch", quantity: 1, unit: "Roll (20m)", price: 4000 },
          { name: "Iron Foot Valve 4 inch", quantity: 1, unit: "Piece", price: 800 },
          { name: "HDPE Elbow 2 inch", quantity: 2, unit: "Piece", price: 350 },
          { name: "HDPE Socket 2 inch", quantity: 2, unit: "Piece", price: 250 },
          { name: "GS Union 4 inch", quantity: 1, unit: "Piece", price: 900 },
          { name: "Float Switch", quantity: 1, unit: "Piece", price: 600 },
        ],
      },
      {
        id: "PM3",
        model: "4DGS3-175/9-4000-A/D",
        power: "4000W",
        voltage: "DC 200V-600V",
        description: "Powerful solar pump designed for agricultural and large-scale irrigation needs.",
        performanceData: [
          { head: 175, flow: 1.0 },
          { head: 160, flow: 2.0 },
          { head: 142, flow: 3.0 },
          { head: 118, flow: 4.0 },
        ],
        equipment: [
          { name: "Pump 4000W", quantity: 1, unit: "Piece", price: 52000 },
          { name: "Pump Controller 4000W", quantity: 1, unit: "Piece", price: 14000 },
          { name: "Solar Panel 330W", quantity: 14, unit: "Piece", price: 6500 },
          { name: "Solar Panel Rod", quantity: 2, unit: "Pack", price: 2500 },
          { name: "HDPE Pipe 2 inch", quantity: 2, unit: "Roll (20m)", price: 4000 },
          { name: "Iron Foot Valve 4 inch", quantity: 1, unit: "Piece", price: 800 },
          { name: "HDPE Elbow 3 inch", quantity: 2, unit: "Piece", price: 500 },
          { name: "HDPE Socket 3 inch", quantity: 2, unit: "Piece", price: 400 },
          { name: "GS Union 4 inch", quantity: 2, unit: "Piece", price: 900 },
          { name: "Float Switch", quantity: 1, unit: "Piece", price: 600 },
        ],
      },
      {
        id: "PM4",
        model: "4DGS3-251/13-5500-A/D",
        power: "5500W",
        voltage: "DC 300V-780V",
        description: "Heavy-duty solar pump for deep well applications with excellent head performance.",
        performanceData: [
          { head: 251, flow: 1.0 },
          { head: 230, flow: 2.0 },
          { head: 200, flow: 3.0 },
          { head: 165, flow: 4.0 },
        ],
        equipment: [
          { name: "Pump 5500W", quantity: 1, unit: "Piece", price: 65000 },
          { name: "Pump Controller 5500W", quantity: 1, unit: "Piece", price: 18000 },
          { name: "Solar Panel 330W", quantity: 18, unit: "Piece", price: 6500 },
          { name: "Solar Panel Rod", quantity: 2, unit: "Pack", price: 2500 },
          { name: "HDPE Pipe 3 inch", quantity: 2, unit: "Roll (20m)", price: 5500 },
          { name: "Iron Foot Valve 4 inch", quantity: 1, unit: "Piece", price: 800 },
          { name: "HDPE Elbow 3 inch", quantity: 2, unit: "Piece", price: 500 },
          { name: "HDPE Socket 3 inch", quantity: 2, unit: "Piece", price: 400 },
          { name: "GS Union 4 inch", quantity: 2, unit: "Piece", price: 900 },
          { name: "Float Switch", quantity: 1, unit: "Piece", price: 600 },
        ],
      },
      {
        id: "PM5",
        model: "4DGS3-335/16-7500-A/D",
        power: "7500W",
        voltage: "DC 300V-780V",
        description: "Premium solar pump system for high-demand deep well installations.",
        performanceData: [
          { head: 335, flow: 1.0 },
          { head: 310, flow: 2.0 },
          { head: 275, flow: 3.0 },
          { head: 230, flow: 4.0 },
        ],
        equipment: [
          { name: "Pump 7500W", quantity: 1, unit: "Piece", price: 78000 },
          { name: "Pump Controller 7500W", quantity: 1, unit: "Piece", price: 22000 },
          { name: "Solar Panel 330W", quantity: 24, unit: "Piece", price: 6500 },
          { name: "Solar Panel Rod", quantity: 3, unit: "Pack", price: 2500 },
          { name: "HDPE Pipe 3 inch", quantity: 3, unit: "Roll (20m)", price: 5500 },
          { name: "Iron Foot Valve 4 inch", quantity: 1, unit: "Piece", price: 800 },
          { name: "HDPE Elbow 4 inch", quantity: 2, unit: "Piece", price: 650 },
          { name: "HDPE Socket 4 inch", quantity: 2, unit: "Piece", price: 550 },
          { name: "GS Union 4 inch", quantity: 2, unit: "Piece", price: 900 },
          { name: "Float Switch", quantity: 1, unit: "Piece", price: 600 },
        ],
      },
      {
        id: "PM6",
        model: "4DGS3-400/20-11000-A/D",
        power: "11000W",
        voltage: "DC 400V-850V",
        description: "Industrial-grade solar pump for the deepest wells and highest flow requirements.",
        performanceData: [
          { head: 400, flow: 1.0 },
          { head: 370, flow: 2.0 },
          { head: 330, flow: 3.0 },
          { head: 280, flow: 4.0 },
        ],
        equipment: [
          { name: "Pump 11000W", quantity: 1, unit: "Piece", price: 95000 },
          { name: "Pump Controller 11000W", quantity: 1, unit: "Piece", price: 28000 },
          { name: "Solar Panel 330W", quantity: 34, unit: "Piece", price: 6500 },
          { name: "Solar Panel Rod", quantity: 4, unit: "Pack", price: 2500 },
          { name: "HDPE Pipe 4 inch", quantity: 3, unit: "Roll (20m)", price: 7000 },
          { name: "Iron Foot Valve 4 inch", quantity: 1, unit: "Piece", price: 800 },
          { name: "HDPE Elbow 4 inch", quantity: 2, unit: "Piece", price: 650 },
          { name: "HDPE Socket 4 inch", quantity: 2, unit: "Piece", price: 550 },
          { name: "GS Union 4 inch", quantity: 2, unit: "Piece", price: 900 },
          { name: "Float Switch", quantity: 1, unit: "Piece", price: 600 },
        ],
      },
      {
        id: "PM7",
        model: "4DGS3-450/25-15000-A/D",
        power: "15000W",
        voltage: "DC 500V-950V",
        description: "Maximum capacity solar pump for commercial and large-scale agricultural deep well systems.",
        performanceData: [
          { head: 450, flow: 1.0 },
          { head: 420, flow: 2.0 },
          { head: 380, flow: 3.0 },
          { head: 320, flow: 4.0 },
        ],
        equipment: [
          { name: "Pump 15000W", quantity: 1, unit: "Piece", price: 120000 },
          { name: "Pump Controller 15000W", quantity: 1, unit: "Piece", price: 35000 },
          { name: "Solar Panel 330W", quantity: 46, unit: "Piece", price: 6500 },
          { name: "Solar Panel Rod", quantity: 5, unit: "Pack", price: 2500 },
          { name: "HDPE Pipe 4 inch", quantity: 4, unit: "Roll (20m)", price: 7000 },
          { name: "Iron Foot Valve 4 inch", quantity: 1, unit: "Piece", price: 800 },
          { name: "HDPE Elbow 4 inch", quantity: 3, unit: "Piece", price: 650 },
          { name: "HDPE Socket 4 inch", quantity: 3, unit: "Piece", price: 550 },
          { name: "GS Union 4 inch", quantity: 3, unit: "Piece", price: 900 },
          { name: "Flexible Hose 4 inch", quantity: 1, unit: "Piece", price: 1500 },
          { name: "Float Switch", quantity: 1, unit: "Piece", price: 600 },
        ],
      },
    ],
  },
];

// Helper to get all models across categories
export function getAllPumpModels(): PumpModel[] {
  return pumpCategories.flatMap((c) => c.models);
}

// Get a specific model by ID
export function getPumpModel(id: string): PumpModel | undefined {
  return getAllPumpModels().find((m) => m.id === id);
}

// Get total equipment cost for a model
export function getEquipmentTotal(equipment: EquipmentItem[]): number {
  return equipment.reduce((sum, e) => sum + e.price * e.quantity, 0);
}
