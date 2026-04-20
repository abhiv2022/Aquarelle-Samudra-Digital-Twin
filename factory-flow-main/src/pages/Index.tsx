import { useState } from "react";
import {
  ProductionLine,
  Workstation,
  OrderProgress,
  SUB_FACTORIES,
  SubFactory,
  LINE_TO_SUBFACTORY,
} from "@/types/factory";
import { useNavigate } from "react-router-dom";
import LineCard from "@/components/LineCard";
import EfficiencyGauge from "@/components/EfficiencyGauge";
import ExcelUpload from "@/components/ExcelUpload";
import WipUpload from "@/components/WipUpload";
import OrderUpload from "@/components/OrderUpload";
import OrderProgressCard from "@/components/OrderProgressCard";
import factoryHero from "@/assets/factory-hero.jpg";
import {
  Factory,
  Target,
  Package,
  TrendingUp,
  CheckCircle,
  Clock,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

interface LineMetrics {
  wip: number;
  efficiency: number;
  rft: number;
  sam: number;
  production: number;
  target: number;
}

interface Totals {
  efficiency: number;
  rft: number;
  production: number;
  target: number;
  wip: number;
  sam: number;
}

interface IndexProps {
  lines: ProductionLine[];
  orders: OrderProgress[];
  totals: Totals;
  subFactoryMetrics: Record<string, LineMetrics>;
  onUploadAll: (
    data: Record<string, Workstation[]>,
    productionByLine: Record<string, number>
  ) => void;
  onUploadWip: (
    metricsByLine: Record<string, LineMetrics>,
    totalMetrics: LineMetrics | null,
    metricsBySubFactory: Record<string, LineMetrics>
  ) => void;
  onUploadOrders: (orders: OrderProgress[]) => void;
}

// ✅ Sub-factory card component
const SubFactoryCard = ({
  name,
  metrics,
  lineCount,
  onClick,
  index,
}: {
  name: string;
  metrics: LineMetrics | null;
  lineCount: number;
  onClick: () => void;
  index: number;
}) => {
  const eff        = metrics?.efficiency ?? 0;
  const rft        = metrics?.rft ?? 0;
  const wip        = metrics?.wip ?? 0;
  const production = metrics?.production ?? 0;
  const target     = metrics?.target ?? 0;
  const sam        = metrics?.sam ?? 0;

  return (
    <button
      onClick={onClick}
      className="group relative w-full overflow-hidden rounded-xl border border-border bg-card p-6 text-left shadow-lg transition-all duration-300 hover:shadow-xl hover:border-primary/50 hover:-translate-y-1"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="relative flex flex-col items-center gap-4">

        {/* Header */}
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
              <Factory className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-foreground">{name}</h3>
              <div className="text-sm text-muted-foreground">
                {lineCount} Lines
              </div>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
        </div>

        <EfficiencyGauge value={eff} />
        <span className="text-sm font-medium text-muted-foreground">
          Overall Efficiency
        </span>

        <div className="w-full grid grid-cols-2 gap-3 pt-2 border-t border-border">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-primary" />
            <div>
              <div className="text-sm font-bold text-foreground">
                {production.toLocaleString()}/{target.toLocaleString()}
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
                {wip.toLocaleString()}
              </div>
              <div className="text-[10px] text-muted-foreground">WIP</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-success" />
            <div>
              <div className="text-sm font-bold text-foreground">{rft}%</div>
              <div className="text-[10px] text-muted-foreground">RFT</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-accent" />
            <div>
              <div className="text-sm font-bold text-foreground">{sam}</div>
              <div className="text-[10px] text-muted-foreground">SAM</div>
            </div>
          </div>
        </div>
      </div>
    </button>
  );
};

const Index = ({
  lines,
  orders,
  totals,
  subFactoryMetrics,
  onUploadAll,
  onUploadWip,
  onUploadOrders,
}: IndexProps) => {
  const navigate = useNavigate();

  // ✅ null = factory cards view, SubFactory = line cards view
  const [selectedFactory, setSelectedFactory] = useState<SubFactory | null>(null);

  // ✅ Safe line filtering — handles IDs not in LINE_TO_SUBFACTORY map
  const visibleLines = selectedFactory
    ? lines.filter((l) => (LINE_TO_SUBFACTORY[l.id] ?? null) === selectedFactory)
    : [];

  // ✅ Safe line count per factory
  const lineCountByFactory: Record<string, number> = {};
  SUB_FACTORIES.forEach((sf) => {
    lineCountByFactory[sf] = lines.filter(
      (l) => (LINE_TO_SUBFACTORY[l.id] ?? null) === sf
    ).length;
  });

  return (
    <div className="min-h-screen bg-background">

      {/* Hero */}
      <div className="relative h-64 md:h-80 overflow-hidden">
        <img
          src={factoryHero}
          alt="Apparel factory floor"
          className="h-full w-full object-cover"
          width={1920}
          height={800}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-factory-dark/80 to-factory-dark/60" />

        <div className="absolute inset-0 flex items-center">
          <div className="container mx-auto px-4">
            <div className="flex items-center gap-3 mb-2">
        <div className="relative h-64 md:h-80 overflow-hidden">
        <img
          src={aquarelle-logo}
          alt="Apparel factory floor"
          className="h-full w-full object-cover"
          width={192}
          height={20}
        />
              <Factory className="h-8 w-8 text-primary" />
              <h1 className="text-3xl md:text-4xl font-bold text-factory-dark-foreground">
                Aquarelle Samudra Digital Twin
              </h1>
            </div>
            <p className="text-lg text-factory-dark-foreground/80 mb-6">
              Sewing Production Monitoring
            </p>

            {/* Gauges + Upload buttons */}
            <div className="flex items-center gap-6 flex-wrap">
              <div className="flex flex-col items-center rounded-xl bg-card p-4 shadow-lg">
                <EfficiencyGauge value={totals.efficiency || 0} size={100} />
                <span className="text-sm font-medium text-foreground mt-1">
                  Overall Efficiency
                </span>
              </div>
              <div className="flex flex-col items-center rounded-xl bg-card p-4 shadow-lg">
                <EfficiencyGauge value={totals.rft || 0} size={100} />
                <span className="text-sm font-medium text-foreground mt-1">
                  Overall RFT%
                </span>
              </div>
              <div className="flex flex-col gap-2">
                <ExcelUpload onUpload={onUploadAll} />
                <WipUpload onUpload={onUploadWip} />
                <OrderUpload onUpload={onUploadOrders} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Totals Summary Bar */}
      <div className="container mx-auto px-4 -mt-6 relative z-10 mb-6">
        <div className="rounded-xl border border-border bg-card p-4 shadow-lg">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="text-xl font-bold text-foreground">
                  {totals.efficiency || 0}%
                </div>
                <div className="text-xs text-muted-foreground">Efficiency</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
                <CheckCircle className="h-5 w-5 text-accent" />
              </div>
              <div>
                <div className="text-xl font-bold text-foreground">
                  {totals.rft || 0}%
                </div>
                <div className="text-xs text-muted-foreground">RFT</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
                <Target className="h-5 w-5 text-success" />
              </div>
              <div>
                <div className="text-xl font-bold text-foreground">
                  {(totals.production || 0).toLocaleString()}/
                  {(totals.target || 0).toLocaleString()}
                </div>
                <div className="text-xs text-muted-foreground">
                  Production/Target
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10">
                <Package className="h-5 w-5 text-warning" />
              </div>
              <div>
                <div className="text-xl font-bold text-foreground">
                  {totals.wip || 0}
                </div>
                <div className="text-xs text-muted-foreground">WIP</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Clock className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="text-xl font-bold text-foreground">
                  {totals.sam || 0}
                </div>
                <div className="text-xs text-muted-foreground">SAM</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <main className="container mx-auto px-4 pb-12">

        {/* ✅ Factory cards — shown when no factory selected */}
        {!selectedFactory && (
          <>
            <h2 className="text-xl font-bold text-foreground mb-4">
              Sub Factories
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
              {SUB_FACTORIES.map((sf, i) => (
                <SubFactoryCard
                  key={sf}
                  name={sf}
                  metrics={subFactoryMetrics[sf] ?? null}
                  lineCount={lineCountByFactory[sf] ?? 0}
                  onClick={() => setSelectedFactory(sf)}
                  index={i}
                />
              ))}
            </div>
          </>
        )}

        {/* ✅ Line cards — shown after clicking a factory */}
        {selectedFactory && (
          <>
            <div className="flex items-center gap-3 mb-4">
              <button
                onClick={() => setSelectedFactory(null)}
                className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Factories
              </button>
              <span className="text-muted-foreground">/</span>
              <h2 className="text-xl font-bold text-foreground">
                {selectedFactory}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
              {visibleLines.map((line, i) => (
                <LineCard
                  key={line.id}
                  line={line}
                  onClick={() => navigate(`/line/${line.id}`)}
                  index={i}
                />
              ))}
            </div>
          </>
        )}

        {/* Order Progress */}
        {orders.length > 0 && (
          <div className="mt-8">
            <h2 className="text-xl font-bold text-foreground mb-4">
              Order Progress
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {orders.map((order, i) => (
                <OrderProgressCard
                  key={`${order.ocNo}-${order.styleNo}-${i}`}
                  order={order}
                />
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
