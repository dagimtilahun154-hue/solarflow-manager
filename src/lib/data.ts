// Shared data types and mock data for the solar pump management system

export interface Customer {
  id: string;
  name: string;
  phone: string;
  location: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  quantity: number;
  costPrice: number;
  sellPrice: number;
  unit: string;
  image?: string;
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  cost: number;
}

export interface Sale {
  id: string;
  date: string;
  customer: Customer;
  items: SaleItem[];
  totalSell: number;
  totalCost: number;
  profit: number;
  vatIncluded: boolean;
  vatAmount: number;
  netAmount: number;
}


export const PRODUCT_CATEGORIES = [
  "Pump Equipment",
  "Solar Panels",
  "Installation Materials",
  "HDPE Fittings",
  "GS Fittings",
  "Foot Valves",
  "Accessories",
  "Pipes",
];

// POS category groups for easier selection
export const POS_CATEGORY_GROUPS = [
  {
    group: "Pump Equipment",
    categories: ["Pump Equipment", "Solar Panels"],
  },
  {
    group: "Installation Materials",
    categories: ["Installation Materials", "Pipes"],
  },
  {
    group: "Accessories & Fittings",
    categories: ["HDPE Fittings", "GS Fittings", "Foot Valves", "Accessories"],
  },
];

export const initialProducts: Product[] = [
  { id: "1", name: "PUMP CONTROLLER 5500W DC 300V-780V", category: "Pump Equipment", quantity: 2, costPrice: 450, sellPrice: 650, unit: "Piece" },
  { id: "2", name: "PUMP CONTROLLER 1500W DC 80V-420V", category: "Pump Equipment", quantity: 1, costPrice: 280, sellPrice: 420, unit: "Piece" },
  { id: "3", name: "PUMP CONTROLLER 7500W DC 300V-780V", category: "Pump Equipment", quantity: 0, costPrice: 520, sellPrice: 780, unit: "Piece" },
  { id: "4", name: "SOLAR PANEL 330W", category: "Solar Panels", quantity: 7, costPrice: 120, sellPrice: 185, unit: "Piece" },
  { id: "5", name: "SOLAR PANEL ROD", category: "Solar Panels", quantity: 1, costPrice: 35, sellPrice: 55, unit: "Pack" },
  { id: "6", name: "HDPE ELBOW 4 INCH", category: "HDPE Fittings", quantity: 4, costPrice: 8, sellPrice: 14, unit: "Piece" },
  { id: "7", name: "HDPE ELBOW 3 INCH", category: "HDPE Fittings", quantity: 4, costPrice: 6, sellPrice: 11, unit: "Piece" },
  { id: "8", name: "HDPE ELBOW 2 INCH", category: "HDPE Fittings", quantity: 9, costPrice: 4, sellPrice: 7, unit: "Piece" },
  { id: "9", name: "HDPE MALE ADAPTOR 3 INCH", category: "HDPE Fittings", quantity: 2, costPrice: 7, sellPrice: 12, unit: "Piece" },
  { id: "10", name: "HDPE MALE ADAPTOR 2 INCH", category: "HDPE Fittings", quantity: 5, costPrice: 5, sellPrice: 9, unit: "Piece" },
  { id: "11", name: "HDPE FEMALE ADAPTOR 3 INCH", category: "HDPE Fittings", quantity: 1, costPrice: 7, sellPrice: 12, unit: "Piece" },
  { id: "12", name: "HDPE SOCKET 2 INCH", category: "HDPE Fittings", quantity: 7, costPrice: 3, sellPrice: 6, unit: "Piece" },
  { id: "13", name: "HDPE TEE ½ INCH", category: "HDPE Fittings", quantity: 1, costPrice: 4, sellPrice: 7, unit: "Piece" },
  { id: "14", name: "GS UNION 4 INCH", category: "GS Fittings", quantity: 5, costPrice: 12, sellPrice: 20, unit: "Piece" },
  { id: "15", name: "GS UNION 2½ INCH", category: "GS Fittings", quantity: 1, costPrice: 8, sellPrice: 14, unit: "Piece" },
  { id: "16", name: "GS SOCKET 4 INCH", category: "GS Fittings", quantity: 2, costPrice: 10, sellPrice: 16, unit: "Piece" },
  { id: "17", name: "GS SOCKET 3 INCH", category: "GS Fittings", quantity: 2, costPrice: 8, sellPrice: 13, unit: "Piece" },
  { id: "18", name: "GS NIPPLES 4 INCH", category: "GS Fittings", quantity: 6, costPrice: 5, sellPrice: 9, unit: "Piece" },
  { id: "19", name: "GS NIPPLES 3 INCH", category: "GS Fittings", quantity: 2, costPrice: 4, sellPrice: 7, unit: "Piece" },
  { id: "20", name: "GS BALL VALVE 4 INCH", category: "GS Fittings", quantity: 2, costPrice: 18, sellPrice: 28, unit: "Piece" },
  { id: "21", name: "GS GATE VALVE 3 INCH", category: "GS Fittings", quantity: 1, costPrice: 15, sellPrice: 24, unit: "Piece" },
  { id: "22", name: "IRON FOOT VALVE 3 INCH", category: "Foot Valves", quantity: 4, costPrice: 12, sellPrice: 20, unit: "Piece" },
  { id: "23", name: "IRON FOOT VALVE 2 INCH", category: "Foot Valves", quantity: 9, costPrice: 8, sellPrice: 14, unit: "Piece" },
  { id: "24", name: "PLASTIC FOOT VALVE 3 INCH", category: "Foot Valves", quantity: 5, costPrice: 6, sellPrice: 10, unit: "Piece" },
  { id: "25", name: "PLASTIC FOOT VALVE 2 INCH", category: "Foot Valves", quantity: 8, costPrice: 4, sellPrice: 7, unit: "Piece" },
  { id: "26", name: "HDPE FOOT VALVE 1 INCH", category: "Foot Valves", quantity: 5, costPrice: 3, sellPrice: 6, unit: "Piece" },
  { id: "27", name: "IRON FLOAT SWITCH", category: "Accessories", quantity: 10, costPrice: 15, sellPrice: 25, unit: "Piece" },
  { id: "28", name: "PLASTIC FLOAT SWITCH", category: "Accessories", quantity: 6, costPrice: 8, sellPrice: 14, unit: "Piece" },
  { id: "29", name: "FASHETA 4 INCH", category: "Accessories", quantity: 39, costPrice: 2, sellPrice: 4, unit: "Piece" },
  { id: "30", name: "FLEXIBLE HOSE 4 INCH", category: "Pipes", quantity: 1, costPrice: 25, sellPrice: 40, unit: "Piece" },
  { id: "31", name: "FLEXIBLE HOSE 2 INCH", category: "Pipes", quantity: 1, costPrice: 18, sellPrice: 28, unit: "Piece" },
  { id: "32", name: "HDPE PIPE 1.5 INCH (10m)", category: "Pipes", quantity: 1, costPrice: 22, sellPrice: 35, unit: "Piece" },
];

export const mockSales: Sale[] = [
  {
    id: "S001",
    date: "2026-03-01",
    customer: { id: "C1", name: "Ahmed Hassan", phone: "+251911234567", location: "Addis Ababa" },
    items: [
      { productId: "1", productName: "PUMP CONTROLLER 5500W DC 300V-780V", quantity: 1, price: 650, cost: 450 },
      { productId: "4", productName: "SOLAR PANEL 330W", quantity: 4, price: 185, cost: 120 },
    ],
    totalSell: 1390,
    totalCost: 930,
    profit: 460,
    vatIncluded: true,
    vatAmount: 181.30,
    netAmount: 1208.70,
  },
  {
    id: "S002",
    date: "2026-03-03",
    customer: { id: "C2", name: "Fatima Ali", phone: "+251922345678", location: "Hawassa" },
    items: [
      { productId: "2", productName: "PUMP CONTROLLER 1500W DC 80V-420V", quantity: 1, price: 420, cost: 280 },
      { productId: "4", productName: "SOLAR PANEL 330W", quantity: 2, price: 185, cost: 120 },
    ],
    totalSell: 790,
    totalCost: 520,
    profit: 270,
    vatIncluded: true,
    vatAmount: 103.04,
    netAmount: 686.96,
  },
  {
    id: "S003",
    date: "2026-03-05",
    customer: { id: "C3", name: "Solomon Bekele", phone: "+251933456789", location: "Dire Dawa" },
    items: [
      { productId: "6", productName: "HDPE ELBOW 4 INCH", quantity: 2, price: 14, cost: 8 },
      { productId: "22", productName: "IRON FOOT VALVE 3 INCH", quantity: 1, price: 20, cost: 12 },
      { productId: "27", productName: "IRON FLOAT SWITCH", quantity: 2, price: 25, cost: 15 },
    ],
    totalSell: 98,
    totalCost: 58,
    profit: 40,
    vatIncluded: false,
    vatAmount: 0,
    netAmount: 98,
  },
];

export const VAT_RATE = 0.15;

export function formatCurrency(amount: number): string {
  return `${amount.toFixed(2)} ETB`;
}
