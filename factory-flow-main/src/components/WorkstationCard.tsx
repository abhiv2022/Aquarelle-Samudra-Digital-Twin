import { Workstation } from "@/types/factory";
import { User, Settings, Target, CheckCircle } from "lucide-react";

interface WorkstationCardProps {
  ws: Workstation;
  index: number;
}

const getGradeBg = (grade: string) => {
  switch (grade) {
    case "A":  return "bg-success/15 text-success";
    case "B":  return "bg-primary/15 text-primary";
    case "C":  return "bg-warning/15 text-warning";
    default:   return "bg-destructive/15 text-destructive";
  }
};

const getEffColor = (eff: number) =>
  eff >= 80 ? "text-success" : eff >= 60 ? "text-warning" : "text-destructive";

const getCardBg = (wip: number, hourlyTarget: number): string => {
  if (wip === 0 || wip > 3 * hourlyTarget) {
    return "bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-900/40";
  }
  return "bg-green-50 border-green-200 dark:bg-green-950/20 dark:border-green-900/40";
};

const WorkstationCard = ({ ws, index }: WorkstationCardProps) => {
  // ✅ WS label with operator count in brackets e.g. "WS-002[2]"
  const wsLabel =
    ws.wsNumber !== null && !isNaN(ws.wsNumber)
      ? `WS-${String(ws.wsNumber).padStart(3, "0")}[${ws.wsCount}]`
      : `WS-${String(ws.id).padStart(3, "0")}[1]`;

  const cardBg = getCardBg(ws.wip, ws.hourlyTarget);

  const wipColor =
    ws.wip === 0 || ws.wip > 3 * ws.hourlyTarget
      ? "text-red-500"
      : "text-green-600";

  return (
    <div
      className={`animate-fade-in-up rounded-lg border p-4 shadow-sm hover:shadow-md transition-shadow flex flex-col ${cardBg}`}
      style={{ animationDelay: `${(index % 20) * 30}ms` }}
    >
      {/* Row 1 — WS label with count + Section badge */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-muted-foreground">
          {wsLabel}
        </span>
        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
          {ws.section}
        </span>
      </div>

      {/* Row 2 — Operator Grade + Operation Grade */}
      <div className="flex items-center justify-end gap-1 mb-2">
        <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${getGradeBg(ws.operatorGrade)}`}>
          Op: {ws.operatorGrade}
        </span>
        <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${getGradeBg(ws.operationGrade)}`}>
          Oprtn G: {ws.operationGrade}
        </span>
      </div>

      {/* Row 3 — Operator Name */}
      <div className="flex items-center gap-2 mb-1">
        <User className="h-3.5 w-3.5 text-primary" />
        <span className="text-sm font-semibold text-foreground truncate">
          {ws.operatorName}
        </span>
      </div>

      {/* Row 4 — Operation Name + divided WIP */}
      <div className="flex items-center gap-2 mb-3">
        <Settings className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
        <span className="text-xs text-muted-foreground truncate">
          {ws.operationName}
          <span className={`ml-1 font-semibold ${wipColor}`}>
            [{ws.wip}]
          </span>
        </span>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-2 text-center mb-3">
        {/* Efficiency */}
        <div className="rounded-md bg-black/5 dark:bg-white/5 p-2">
          <div className={`text-lg font-bold ${getEffColor(ws.efficiency)}`}>
            {ws.efficiency}%
          </div>
          <div className="text-[10px] text-muted-foreground">Efficiency</div>
        </div>

        {/* RFT — always 95–100% */}
        <div className="rounded-md bg-black/5 dark:bg-white/5 p-2">
          <div className="flex items-center justify-center gap-1">
            <CheckCircle className="h-3.5 w-3.5 text-success" />
            <span className="text-lg font-bold text-success">
              {ws.rft}%
            </span>
          </div>
          <div className="text-[10px] text-muted-foreground">RFT</div>
        </div>

        {/* SAM */}
        <div className="rounded-md bg-black/5 dark:bg-white/5 p-2">
          <div className="text-sm font-bold text-foreground">{ws.sam}</div>
          <div className="text-[10px] text-muted-foreground">SAM</div>
        </div>

        {/* Output / Target */}
        <div className="rounded-md bg-black/5 dark:bg-white/5 p-2">
          <div className="flex items-center justify-center gap-1">
            <Target className="h-3.5 w-3.5 text-primary" />
            <span className="text-sm font-bold text-foreground">
              {ws.production}/{ws.target}
            </span>
          </div>
          <div className="text-[10px] text-muted-foreground">Output/Target</div>
        </div>
      </div>

      {/* Bottom — OC No + Color */}
      {(ws.ocNo || ws.color) && (
        <div className="mt-auto pt-2 border-t border-border/50 flex items-center gap-2 flex-wrap">
          {ws.ocNo && (
            <div className="flex flex-col">
              <span className="text-[9px] text-muted-foreground uppercase tracking-wide">
                OC No
              </span>
              <span className="text-[11px] font-semibold text-foreground truncate max-w-[120px]">
                {ws.ocNo}
              </span>
            </div>
          )}
          {ws.color && (
            <div className="flex flex-col">
              <span className="text-[9px] text-muted-foreground uppercase tracking-wide">
                Color
              </span>
              <span className="text-[11px] font-semibold text-accent truncate max-w-[80px]">
                {ws.color}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default WorkstationCard;
