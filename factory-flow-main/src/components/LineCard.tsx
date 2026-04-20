import { ProductionLine } from "@/types/factory";
import EfficiencyGauge from "./EfficiencyGauge";
import {
  Factory, Users, ArrowRight, Package,
  Target, CheckCircle, Clock,
} from "lucide-react";

interface LineCardProps {
  line: ProductionLine;
  onClick: () => void;
  index: number;
}

const LineCard = ({ line, onClick, index }: LineCardProps) => {
  return (
    <button
      onClick={onClick}
      className="group relative w-full overflow-hidden rounded-xl border border-border bg-card p-6 text-left shadow-lg transition-all duration-300 hover:shadow-xl hover:border-primary/50 hover:-translate-y-1"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="relative flex flex-col items-center gap-4">
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
              <Factory className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-foreground">
                Line {line.name}
              </h3>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Users className="h-3.5 w-3.5" />
                <span>{line.workstations.length} Operators</span>
              </div>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
        </div>

        <EfficiencyGauge value={line.efficiency} />
        <span className="text-sm font-medium text-muted-foreground">
          Line Efficiency
        </span>

        <div className="w-full grid grid-cols-2 gap-3 pt-2 border-t border-border">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-primary" />
            <div>
              <div className="text-sm font-bold text-foreground">
                {line.production.toLocaleString()}/{line.target.toLocaleString()}
              </div>
              <div className="text-[10px] text-muted-foreground">
                Production/Target
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-warning" />
            <div>
              <div className="text-sm font-bold text-foreground">
                {line.wip.toLocaleString()}
              </div>
              <div className="text-[10px] text-muted-foreground">WIP</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-success" />
            <div>
              <div className="text-sm font-bold text-foreground">
                {line.rft}%
              </div>
              <div className="text-[10px] text-muted-foreground">RFT</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-accent" />
            <div>
              <div className="text-sm font-bold text-foreground">
                {line.sam}
              </div>
              <div className="text-[10px] text-muted-foreground">SAM</div>
            </div>
          </div>
        </div>
      </div>
    </button>
  );
};

export default LineCard;
