import { useRef } from "react";
import { Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import * as XLSX from "xlsx";
import { toast } from "sonner";

interface LineMetrics {
  wip: number;
  efficiency: number;
  rft: number;
  sam: number;
  production: number;
  target: number;
}

interface WipUploadProps {
  onUpload: (
    metricsByLine: Record<string, LineMetrics>,
    totalMetrics: LineMetrics | null,
    metricsBySubFactory: Record<string, LineMetrics>
  ) => void;
}

const norm = (k: string) => k.replace(/[\s\r\n]+/g, " ").trim().toLowerCase();

const buildMap = (row: Record<string, unknown>): Record<string, unknown> => {
  const map: Record<string, unknown> = {};
  Object.keys(row).forEach((k) => { map[norm(k)] = row[k]; });
  return map;
};

const get = (map: Record<string, unknown>, ...keys: string[]): unknown => {
  for (const k of keys) {
    const v = map[norm(k)];
    if (v !== undefined && v !== null && v !== "") return v;
  }
  return undefined;
};

const toNum = (v: unknown): number => {
  if (v === null || v === undefined || v === "") return 0;
  const n = Number(v);
  return isNaN(n) ? 0 : n;
};

const parsePercent = (val: unknown): number => {
  if (!val) return 0;
  if (typeof val === "number") {
    // Excel stores % as 0.744 or already as 74.4
    return val <= 1 ? Math.round(val * 1000) / 10 : Math.round(val * 10) / 10;
  }
  if (typeof val === "string") return Number(val.replace(/[^\d.]/g, ""));
  return 0;
};

const WipUpload = ({ onUpload }: WipUploadProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const wb = XLSX.read(evt.target?.result, { type: "array" });

        const sheetName =
          wb.SheetNames.find(
            (s) =>
              s.toUpperCase().includes("DAILY RECONCILATION") ||
              s.toUpperCase().includes("DAILY RECONCILIATION")
          ) || wb.SheetNames[0];

        const sheet = wb.Sheets[sheetName];

        // range: 4 = skip first 4 rows, row 5 becomes headers
        const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
          sheet,
          { range: 4 }
        );

        console.log("WipUpload: raw row count", rawRows.length);
        console.log(
          "WipUpload: normalized keys",
          rawRows.length > 0 ? Object.keys(rawRows[0]).map(norm) : []
        );
        console.log("WipUpload: all rows", rawRows);

        const metricsByLine: Record<string, LineMetrics>       = {};
        const metricsBySubFactory: Record<string, LineMetrics> = {};
        let totalMetrics: LineMetrics | null = null;

        rawRows.forEach((raw) => {
          const row = buildMap(raw);

          // ✅ Check both "Line Group" and "Line" columns
          const rawId = String(
            get(row, "line group", "line") ?? ""
          ).replace(/\s+/g, " ").trim();

          if (!rawId) return;

          const efficiency = parsePercent(get(row, "efficiency"));
          const rft        = parsePercent(
            get(row, "right first time", "right first\ntime", "rft")
          );
          const wip        = toNum(get(row, "wip"));
          const sam        = toNum(
            get(row, "weighted sam", "weighted \nsam", "weighted  \nsam", "sam")
          );
          const production = toNum(
            get(row, "total prod", "total production", "total \nproduction", "total  \nproduction", "total prod.")
          );
          const target     = toNum(get(row, "target"));

          const data: LineMetrics = {
            wip, efficiency, rft, sam, production, target,
          };

          console.log(`WipUpload: row "${rawId}" →`, data);

          // ✅ Total row
          if (rawId.toLowerCase() === "total") {
            totalMetrics = data;
            return;
          }

          // ✅ Factory rows — FACTORY-1, FACTORY-2, FACTORY-3
          if (rawId.toUpperCase().startsWith("FACTORY")) {
            metricsBySubFactory[rawId] = data;
            return;
          }

          // ✅ Individual line rows — S1, S2 ... S10
          metricsByLine[rawId] = data;
        });

        console.log("WipUpload: metricsBySubFactory →", metricsBySubFactory);
        console.log("WipUpload: metricsByLine →", metricsByLine);
        console.log("WipUpload: totalMetrics →", totalMetrics);

        if (
          !totalMetrics &&
          Object.keys(metricsBySubFactory).length === 0 &&
          Object.keys(metricsByLine).length === 0
        ) {
          toast.error("No data found. Check sheet name or column headers.");
          return;
        }

        onUpload(metricsByLine, totalMetrics, metricsBySubFactory);

        const t = totalMetrics as LineMetrics | null;
        const factoryCount = Object.keys(metricsBySubFactory).length;
        toast.success(
          t
            ? `Loaded ${factoryCount} factories — Overall Efficiency: ${t.efficiency}% | RFT: ${t.rft}%`
            : `Loaded ${factoryCount} factories`
        );
      } catch (err) {
        console.error("WipUpload: parse error", err);
        toast.error("Failed to parse file. Check the format.");
      }

      if (inputRef.current) inputRef.current.value = "";
    };

    reader.readAsArrayBuffer(file);
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={handleFile}
      />
      <Button
        variant="outline"
        onClick={() => inputRef.current?.click()}
        className="gap-2"
      >
        <Package className="h-4 w-4" />
        WIP
      </Button>
    </>
  );
};

export default WipUpload;
