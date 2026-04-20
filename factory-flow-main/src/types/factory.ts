export const SECTIONS = ["FRONT", "BACK", "SLEEVE", "COLLAR", "CUFF", "MATCHING", "ASSEMBLY"] as const;
export type Section = typeof SECTIONS[number];

export const EFFICIENCY_RANGES = [
  { label: "<30%", min: 0, max: 30 },
  { label: "30-40%", min: 30, max: 40 },
  { label: "40-50%", min: 40, max: 50 },
  { label: "50-60%", min: 50, max: 60 },
  { label: "60-100%", min: 60, max: 100 },
] as const;

export interface Workstation {
  id: number;
  wsNumber: number | null;
  wsCount: number;
  operatorName: string;
  operationName: string;
  operatorGrade: string;
  operationGrade: string;
  efficiency: number;
  rft: number;
  sam: number;
  target: number;
  production: number;
  wip: number;
  hourlyTarget: number;
  ocNo: string;
  color: string;
  section: Section;
}

export interface ProductionLine {
  id: string;
  name: string;
  efficiency: number;
  production: number;
  target: number;
  wip: number;
  rft: number;
  sam: number;
  workstations: Workstation[];
}

// ✅ Sub-factory grouping
export const SUB_FACTORIES = ["FACTORY-1", "FACTORY-2", "FACTORY-3"] as const;
export type SubFactory = typeof SUB_FACTORIES[number];

export const LINE_TO_SUBFACTORY: Record<string, SubFactory> = {
  S1: "FACTORY-1", S2: "FACTORY-1", S3: "FACTORY-1", S4: "FACTORY-1",
  S5: "FACTORY-2", S6: "FACTORY-2", S7: "FACTORY-2", S8: "FACTORY-2",
  S9: "FACTORY-3", S10: "FACTORY-3",
};

export interface SubFactoryMetrics {
  id: SubFactory;
  efficiency: number;
  rft: number;
  production: number;
  target: number;
  wip: number;
  sam: number;
}

export interface OrderProgress {
  ocNo: string;
  styleNo: string;
  lines: string[];
  totalProduction: number;
  orderQty: number;
  wip: number;
}
