import { ProductionLine, Workstation, SECTIONS } from "@/types/factory";

const operatorNames = [
  "GAYATHRI R (BF-6982)", "Priya M.", "Rahul K.", "Sneha D.", "Vikram P.",
  "Anita R.", "Suresh B.", "Kavitha L.", "Mohan T.", "Deepa N.",
  "Ravi G.", "Lakshmi V.", "Arjun H.", "Meena J.", "Kiran F.",
  "Sita W.", "Ganesh C.", "Revathi A.", "Prakash E.", "Divya I.",
];

const operations = [
  "Front Panel Stitch", "Back Panel Stitch", "Collar Attach", "Sleeve Attach",
  "Side Seam", "Hem Bottom", "Button Hole", "Button Attach", "Label Attach",
  "Pocket Attach", "Cuff Stitch", "Placket Attach", "Yoke Join", "Shoulder Join",
  "Zipper Attach", "Waistband Attach", "Inseam Stitch", "Outseam Stitch",
  "Bartack", "Thread Trim",
];

const grades = ["A", "B", "C", "D"];

function generateWorkstations(count: number): Workstation[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    wsNumber: null,
    wsCount: 1,
    operatorName: operatorNames[i % operatorNames.length],
    operationName: operations[i % operations.length],
    operatorGrade: grades[Math.floor(Math.random() * grades.length)],
    operationGrade: grades[Math.floor(Math.random() * grades.length)],
    efficiency: Math.round(50 + Math.random() * 45),
    rft: Math.round((95 + Math.random() * 5) * 10) / 10,
    sam: +(0.3 + Math.random() * 2.5).toFixed(2),
    target: Math.floor(40 + Math.random() * 80),
    production: 0,
    wip: 0,
    hourlyTarget: 0,
    ocNo: "",
    color: "",
    section: SECTIONS[i % SECTIONS.length],
  }));
}

function calcLineEfficiency(ws: Workstation[]): number {
  return Math.round(ws.reduce((s, w) => s + w.efficiency, 0) / ws.length);
}

export function createInitialData(): ProductionLine[] {
  // ✅ 10 lines: S1–S10
  const lineConfig: Record<string, number> = {
    S1: 120, S2: 130, S3: 140, S4: 125,
    S5: 135, S6: 128, S7: 142, S8: 118,
    S9: 150, S10: 110,
  };

  return Object.entries(lineConfig).map(([name, count]) => {
    const workstations = generateWorkstations(count);
    return {
      id: name,
      name,
      efficiency: calcLineEfficiency(workstations),
      production: 0,
      target: 0,
      wip: 0,
      rft: 0,
      sam: 0,
      workstations,
    };
  });
}
