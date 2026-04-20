import { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import WorkstationCard from "@/components/WorkstationCard";
import EfficiencyGauge from "@/components/EfficiencyGauge";
import { ProductionLine, Workstation, SECTIONS, EFFICIENCY_RANGES } from "@/types/factory";

interface LinePageProps {
  lines: ProductionLine[];
  onUpdateLine: (lineId: string, workstations: Workstation[]) => void;
}

// ✅ Grade rank — higher number = higher skill
const OPERATOR_GRADE_RANK: Record<string, number> = {
  "COMMANDO": 5,
  "A+": 4,
  "A": 3,
  "B+": 2,
  "B": 1,
  "C": 0,
};

const OPERATION_GRADE_RANK: Record<string, number> = {
  "A": 2,
  "B": 1,
  "C": 0,
};

// ✅ Grade alignment logic
type GradeAlignment = "SKILL_MATCHED" | "UPGRADATION" | "MISALLOCATION";

const getGradeAlignment = (operatorGrade: string, operationGrade: string): GradeAlignment => {
  const opRank  = OPERATOR_GRADE_RANK[operatorGrade.toUpperCase().trim()] ?? -1;
  const oprRank = OPERATION_GRADE_RANK[operationGrade.toUpperCase().trim()] ?? -1;

  const expectedOprRank =
    opRank >= 3 ? 2 :  // Commando, A+, A → A
    opRank >= 1 ? 1 :  // B+, B           → B
    0;                 // C               → C

  if (oprRank === expectedOprRank) return "SKILL_MATCHED";
  if (oprRank < expectedOprRank)  return "MISALLOCATION";  // ✅ operator doing BELOW their grade = misallocation
  return "UPGRADATION";                                     // ✅ operator doing ABOVE their grade = upgradation
};

const DropdownFilter = ({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}) => {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((p) => !p)}
        className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
          value !== "ALL"
            ? "bg-primary text-primary-foreground border-primary"
            : "bg-muted text-muted-foreground border-border hover:border-primary/50"
        }`}
      >
        {selected?.label ?? label}
        <ChevronDown
          className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-8 z-20 min-w-[220px] max-h-64 overflow-y-auto rounded-lg border border-border bg-card shadow-lg py-1">
            {options.map((opt) => (
              <button
                key={opt.value}
                onClick={() => { onChange(opt.value); setOpen(false); }}
                className={`w-full text-left px-3 py-1.5 text-xs hover:bg-muted transition-colors ${
                  value === opt.value
                    ? "font-bold text-primary"
                    : "text-foreground"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

const LinePage = ({ lines, onUpdateLine }: LinePageProps) => {
  const { lineId } = useParams();
  const navigate   = useNavigate();
  const line       = lines.find((l) => l.id === lineId);

  const [activeSection,    setActiveSection]    = useState<string>("ALL");
  const [activeEffRange,   setActiveEffRange]   = useState<string>("ALL");
  const [activeOperation,  setActiveOperation]  = useState<string>("ALL");
  const [activeWipFilter,  setActiveWipFilter]  = useState<string>("ALL");
  const [activeGradeAlign, setActiveGradeAlign] = useState<string>("ALL");

  if (!line) return (
    <div className="flex h-screen items-center justify-center text-foreground">
      Line not found
    </div>
  );

  const wipStatus = (ws: Workstation): "RED" | "GREEN" =>
    ws.wip === 0 || ws.wip > 3 * ws.hourlyTarget ? "RED" : "GREEN";

  // ✅ Grade alignment counts for the whole line (for percentages)
  const gradeAlignmentCounts = useMemo(() => {
    const total = line.workstations.length;
    let matched = 0, upgradation = 0, misallocation = 0;
    line.workstations.forEach((ws) => {
      const alignment = getGradeAlignment(ws.operatorGrade, ws.operationGrade);
      if (alignment === "SKILL_MATCHED")  matched++;
      if (alignment === "UPGRADATION")    upgradation++;
      if (alignment === "MISALLOCATION")  misallocation++;
    });
    const pct = (n: number) =>
      total > 0 ? Math.round((n / total) * 100) : 0;
    return { matched, upgradation, misallocation, total, pct };
  }, [line.workstations]);

  const { pct, upgradation, matched, misallocation } = gradeAlignmentCounts;

  const gradeAlignOptions = [
    { value: "ALL",           label: `All Grade Alignment` },
    { value: "UPGRADATION",   label: `Operator Upgradation [${pct(upgradation)}%]` },
    { value: "SKILL_MATCHED", label: `Skill Matched [${pct(matched)}%]` },
    { value: "MISALLOCATION", label: `Misallocation [${pct(misallocation)}%]` },
  ];

  // ✅ Operation options — section-aware + workstation sequence order
  const operationOptions = useMemo(() => {
    const sectionFiltered =
      activeSection === "ALL"
        ? line.workstations
        : line.workstations.filter((ws) => ws.section === activeSection);

    const seen = new Set<string>();
    const ops: string[] = [];
    sectionFiltered.forEach((ws) => {
      if (ws.operationName && !seen.has(ws.operationName)) {
        seen.add(ws.operationName);
        ops.push(ws.operationName);
      }
    });

    return [
      { value: "ALL", label: "All Operations" },
      ...ops.map((op) => ({ value: op, label: op })),
    ];
  }, [line.workstations, activeSection]);

  const validOperation = operationOptions.some((o) => o.value === activeOperation)
    ? activeOperation
    : "ALL";

  const wipOptions = [
    { value: "ALL",   label: "All WIP" },
    { value: "RED",   label: "🔴 Red (Over / Zero)" },
    { value: "GREEN", label: "🟢 Green (Normal)" },
  ];

  const filtered = line.workstations.filter((ws) => {
    if (activeSection !== "ALL" && ws.section !== activeSection) return false;
    if (activeEffRange !== "ALL") {
      const range = EFFICIENCY_RANGES.find((r) => r.label === activeEffRange);
      if (range && (ws.efficiency < range.min || ws.efficiency >= range.max))
        return false;
    }
    if (validOperation !== "ALL" && ws.operationName !== validOperation)
      return false;
    if (activeWipFilter !== "ALL" && wipStatus(ws) !== activeWipFilter)
      return false;
    if (
      activeGradeAlign !== "ALL" &&
      getGradeAlignment(ws.operatorGrade, ws.operationGrade) !== activeGradeAlign
    ) return false;
    return true;
  });

  const grouped =
    activeSection === "ALL"
      ? SECTIONS.reduce(
          (acc, sec) => {
            const items = filtered.filter((ws) => ws.section === sec);
            if (items.length > 0) acc.push({ section: sec, items });
            return acc;
          },
          [] as { section: string; items: Workstation[] }[]
        )
      : [{ section: activeSection, items: filtered }];

  const effRangeColor = (label: string) => {
    if (label === "<30%")   return "bg-destructive/15 text-destructive border-destructive/30";
    if (label === "30-40%") return "bg-destructive/10 text-destructive border-destructive/20";
    if (label === "40-50%") return "bg-warning/15 text-warning border-warning/30";
    if (label === "50-60%") return "bg-warning/10 text-warning border-warning/20";
    return "bg-success/15 text-success border-success/30";
  };

  const handleSectionChange = (sec: string) => {
    setActiveSection(sec);
    setActiveOperation("ALL");
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b border-border bg-card/80 backdrop-blur-md">
        <div className="container mx-auto px-4 py-4">

          {/* Top row — back + title + gauge */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-foreground">
                  Line {line.name}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {line.workstations.length} Workstations
                </p>
              </div>
            </div>
            <EfficiencyGauge value={line.efficiency} size={90} />
          </div>

          {/* Filter row 1 — Section + Operation */}
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="text-xs text-muted-foreground mr-1">Section:</span>
            {["ALL", ...SECTIONS].map((sec) => (
              <button
                key={sec}
                onClick={() => handleSectionChange(sec)}
                className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                  activeSection === sec
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-muted text-muted-foreground border-border hover:border-primary/50"
                }`}
              >
                {sec}
              </button>
            ))}
            <span className="text-xs text-muted-foreground ml-2 mr-1">Operation:</span>
            <DropdownFilter
              label="All Operations"
              value={validOperation}
              options={operationOptions}
              onChange={setActiveOperation}
            />
          </div>

          {/* Filter row 2 — Efficiency + WIP + Grade Alignment */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted-foreground mr-1">Efficiency:</span>
            <button
              onClick={() => setActiveEffRange("ALL")}
              className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                activeEffRange === "ALL"
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-muted text-muted-foreground border-border hover:border-primary/50"
              }`}
            >
              ALL
            </button>
            {EFFICIENCY_RANGES.map((r) => (
              <button
                key={r.label}
                onClick={() => setActiveEffRange(r.label)}
                className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                  activeEffRange === r.label
                    ? effRangeColor(r.label)
                    : "bg-muted text-muted-foreground border-border hover:border-primary/50"
                }`}
              >
                {r.label}
              </button>
            ))}

            <span className="text-xs text-muted-foreground ml-2 mr-1">WIP:</span>
            <DropdownFilter
              label="All WIP"
              value={activeWipFilter}
              options={wipOptions}
              onChange={setActiveWipFilter}
            />

            {/* ✅ Grade Alignment dropdown */}
            <span className="text-xs text-muted-foreground ml-2 mr-1">Grade:</span>
            <DropdownFilter
              label="All Grade Alignment"
              value={activeGradeAlign}
              options={gradeAlignOptions}
              onChange={setActiveGradeAlign}
            />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {grouped.map((group) => (
          <div key={group.section} className="mb-8">
            <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
              <span className="rounded bg-primary/10 px-2 py-0.5 text-sm text-primary">
                {group.section}
              </span>
              <span className="text-sm text-muted-foreground">
                ({group.items.length})
              </span>
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8 gap-3">
              {group.items.map((ws, i) => (
                <WorkstationCard key={ws.id} ws={ws} index={i} />
              ))}
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            No workstations match the selected filters.
          </div>
        )}
      </main>
    </div>
  );
};

export default LinePage;
