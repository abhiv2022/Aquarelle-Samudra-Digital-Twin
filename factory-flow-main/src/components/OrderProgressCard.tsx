import { OrderProgress } from "@/types/factory";

interface OrderProgressCardProps {
  order: OrderProgress;
}

const OrderProgressCard = ({ order }: OrderProgressCardProps) => {
  const { ocNo, styleNo, lines, totalProduction, orderQty } = order;

  const pct = orderQty > 0 ? Math.min(100, Math.round((totalProduction / orderQty) * 100)) : 0;

  // ✅ Color based on completion %
  const barColor =
    pct >= 100
      ? "bg-green-500"
      : pct >= 60
      ? "bg-yellow-400"
      : "bg-red-400";

  const pctText =
    pct >= 100
      ? "text-green-600"
      : pct >= 60
      ? "text-yellow-500"
      : "text-red-500";

  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-sm flex flex-col gap-3">
      {/* Top row — OC No + Percentage */}
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
            OC No
          </div>
          <div className="text-sm font-bold text-foreground truncate max-w-[140px]">
            {ocNo || "—"}
          </div>
          <div className="text-xs text-muted-foreground mt-0.5 truncate max-w-[140px]">
            {styleNo || "—"}
          </div>
        </div>

        <div className={`text-2xl font-extrabold ${pctText}`}>
          {pct}%
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full h-2.5 rounded-full bg-muted overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Bottom row — Lines + Cum.Output / Order Qty */}
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <div>
          <span className="font-medium text-foreground">
            {lines.length > 0 ? lines.join(", ") : "—"}
          </span>
          <div className="text-[10px]">Line(s)</div>
        </div>

        <div className="text-right">
          <span className="font-semibold text-foreground">
            {totalProduction.toLocaleString()}
          </span>
          <span className="mx-1">/</span>
          <span>{orderQty.toLocaleString()}</span>
          <div className="text-[10px]">Cum.Output / Order Qty</div>
        </div>
      </div>
    </div>
  );
};

export default OrderProgressCard;
