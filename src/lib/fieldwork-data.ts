export interface FieldWorkEquipment {
  name: string;
  quantityTaken: number;
  quantityReturned: number;
  quantityUsed: number;
  unit: string;
}

export interface FieldWorker {
  name: string;
  id: string;
  behaviorRating: 1 | 2 | 3 | 4 | 5;
  perDiem: number;
  payment: number;
}

export interface ReturnForm {
  id: string;
  fieldWorkId: string;
  workerName: string;
  date: string;
  returnedMaterials: { name: string; quantity: number; condition: string }[];
  comments: string;
  otherNotes: string;
  status: "pending" | "reviewed" | "approved";
}

export interface FieldWork {
  id: string;
  startDate: string;
  endDate: string;
  workers: FieldWorker[];
  pumpModel: string;
  location: string;
  status: "in-progress" | "completed";
  equipment: FieldWorkEquipment[];
  notes: string;
  returnForms?: ReturnForm[];
}

export const BEHAVIOR_LABELS: Record<number, string> = {
  1: "Very Poor",
  2: "Poor",
  3: "Average",
  4: "Good",
  5: "Excellent",
};

export const mockFieldWork: FieldWork[] = [
  {
    id: "FW001",
    startDate: "2026-03-05",
    endDate: "2026-03-07",
    workers: [
      { name: "Abebe Tadesse", id: "WK-101", behaviorRating: 5, perDiem: 1500, payment: 3000 },
      { name: "Dawit Mesfin", id: "WK-105", behaviorRating: 4, perDiem: 1200, payment: 2400 },
    ],
    pumpModel: "4DGS3-100/5-2200S-A/D",
    location: "Hawassa",
    status: "completed",
    equipment: [
      { name: "Pump 2200W", quantityTaken: 1, quantityReturned: 0, quantityUsed: 1, unit: "Piece" },
      { name: "Solar Panel 330W", quantityTaken: 8, quantityReturned: 0, quantityUsed: 8, unit: "Piece" },
      { name: "HDPE Pipe 1.5 inch", quantityTaken: 2, quantityReturned: 1, quantityUsed: 1, unit: "Roll" },
      { name: "HDPE Elbow 2 inch", quantityTaken: 4, quantityReturned: 2, quantityUsed: 2, unit: "Piece" },
    ],
    notes: "Installation completed successfully. Customer satisfied.",
    returnForms: [
      {
        id: "RF001",
        fieldWorkId: "FW001",
        workerName: "Abebe Tadesse",
        date: "2026-03-07",
        returnedMaterials: [
          { name: "HDPE Pipe 1.5 inch", quantity: 1, condition: "Good" },
          { name: "HDPE Elbow 2 inch", quantity: 2, condition: "Good" },
        ],
        comments: "All unused materials returned in good condition.",
        otherNotes: "",
        status: "approved",
      },
    ],
  },
  {
    id: "FW002",
    startDate: "2026-03-08",
    endDate: "2026-03-12",
    workers: [
      { name: "Mulugeta Kebede", id: "WK-102", behaviorRating: 3, perDiem: 2000, payment: 5000 },
    ],
    pumpModel: "4DGS3-251/13-5500-A/D",
    location: "Dire Dawa",
    status: "in-progress",
    equipment: [
      { name: "Pump 5500W", quantityTaken: 1, quantityReturned: 0, quantityUsed: 0, unit: "Piece" },
      { name: "Solar Panel 330W", quantityTaken: 18, quantityReturned: 0, quantityUsed: 0, unit: "Piece" },
      { name: "HDPE Pipe 3 inch", quantityTaken: 3, quantityReturned: 0, quantityUsed: 0, unit: "Roll" },
    ],
    notes: "Travel day. Installation starts tomorrow.",
  },
];
