import { useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index";
import LinePage from "./pages/LinePage";
import NotFound from "./pages/NotFound";
import { createInitialData } from "./data/factoryData";
import { Workstation, OrderProgress, SubFactory } from "./types/factory";

interface LineMetrics {
  wip: number;
  efficiency: number;
  rft: number;
  sam: number;
  production: number;
  target: number;
}

const App = () => {
  const [lines, setLines]   = useState(() => createInitialData());
  const [orders, setOrders] = useState<OrderProgress[]>([]);

  // ✅ Overall totals from WIP Total row
  const [wipTotals, setWipTotals] = useState<LineMetrics | null>(null);

  // ✅ Sub-factory metrics from Line Group column
  const [subFactoryMetrics, setSubFactoryMetrics] = useState<
    Record<string, LineMetrics>
  >({});

  const handleUpdateLine = (lineId: string, workstations: Workstation[]) => {
    setLines((prev) =>
      prev.map((l) => (l.id === lineId ? { ...l, workstations } : l))
    );
  };

  const handleUpdateAllLines = (
    data: Record<string, Workstation[]>,
    productionByLine: Record<string, number>
  ) => {
    setLines((prev) =>
      prev.map((l) => {
        const ws = data[l.id];
        if (!ws) return l;
        return { ...l, workstations: ws };
      })
    );
  };

  // ✅ Updated: accepts subFactory metrics, updates lines + totals + subFactory
  const handleUpdateWip = (
    metricsByLine: Record<string, LineMetrics>,
    totalMetrics: LineMetrics | null,
    metricsBySubFactory: Record<string, LineMetrics>
  ) => {
    // Update overall totals
    if (totalMetrics) setWipTotals(totalMetrics);

    // Update sub-factory metrics
    if (Object.keys(metricsBySubFactory).length > 0) {
      setSubFactoryMetrics(metricsBySubFactory);
    }

    // Update per-line metrics (efficiency, rft, wip, sam, production, target)
    if (Object.keys(metricsByLine).length > 0) {
      setLines((prev) =>
        prev.map((l) => {
          const m = metricsByLine[l.id];
          if (!m) return l;
          return {
            ...l,
            wip:        m.wip,
            efficiency: m.efficiency,
            rft:        m.rft,
            sam:        m.sam,
            production: m.production,
            target:     m.target,
          };
        })
      );
    }
  };

  const handleUpdateOrders = (newOrders: OrderProgress[]) => {
    setOrders(newOrders);
  };

  // ✅ Overall totals — from WIP Total row if available
  const getTotals = () => ({
    efficiency: wipTotals
      ? wipTotals.efficiency
      : lines.length > 0
      ? Math.round(lines.reduce((s, l) => s + l.efficiency, 0) / lines.length)
      : 0,
    rft: wipTotals
      ? wipTotals.rft
      : lines.length > 0
      ? Math.round(lines.reduce((s, l) => s + l.rft, 0) / lines.length)
      : 0,
    wip:        wipTotals ? wipTotals.wip        : lines.reduce((s, l) => s + l.wip, 0),
    sam:        wipTotals ? wipTotals.sam        : lines.reduce((s, l) => s + l.sam, 0),
    production: wipTotals ? wipTotals.production : lines.reduce((s, l) => s + l.production, 0),
    target:     wipTotals ? wipTotals.target     : lines.reduce((s, l) => s + l.target, 0),
  });

  return (
    <TooltipProvider>
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <Index
                lines={lines}
                orders={orders}
                totals={getTotals()}
                subFactoryMetrics={subFactoryMetrics}
                onUploadAll={handleUpdateAllLines}
                onUploadWip={handleUpdateWip}
                onUploadOrders={handleUpdateOrders}
              />
            }
          />
          <Route
            path="/line/:lineId"
            element={<LinePage lines={lines} onUpdateLine={handleUpdateLine} />}
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  );
};

export default App;
