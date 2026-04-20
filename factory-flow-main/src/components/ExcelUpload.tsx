import { useRef } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Workstation, SECTIONS, Section } from "@/types/factory";
import * as XLSX from "xlsx";
import { toast } from "sonner";

interface ExcelUploadProps {
  onUpload: (
    data: Record<string, Workstation[]>,
    productionByLine: Record<string, number>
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

const toPct = (v: unknown): number => {
  if (v === null || v === undefined || v === "") return 0;
  if (typeof v === "number") {
    return v <= 1 ? Math.round(v * 1000) / 10 : Math.round(v * 10) / 10;
  }
  const n = Number(String(v).replace(/[^\d.]/g, ""));
  return isNaN(n) ? 0 : n;
};

const toSection = (v: unknown): Section => {
  const s = String(v ?? "").toUpperCase().trim();
  const found = SECTIONS.find((sec) => s.includes(sec));
  return found ?? "ASSEMBLY";
};

// ✅ Random RFT between 95 and 100
const randomRft = (): number =>
  Math.round((95 + Math.random() * 5) * 10) / 10;

const ExcelUpload = ({ onUpload }: ExcelUploadProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const wb = XLSX.read(evt.target?.result, { type: "array" });

        const sheetName =
          wb.SheetNames.find((s) => s.toUpperCase().includes("DETAIL")) ||
          wb.SheetNames[0];

        const sheet = wb.Sheets[sheetName];

        const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
          sheet,
          { range: 4 }
        );

        console.log(
          "ExcelUpload: row count →", rawRows.length,
          "| normalized keys →",
          rawRows.length > 0 ? Object.keys(rawRows[0]).map(norm) : []
        );

        type WsWithMeta = Workstation & {
          _idx: number;
          _wsNum: number | null;
          _rawWip: number;
        };

        const byLine: Record<string, WsWithMeta[]> = {};
        const productionByLine: Record<string, number> = {};

        rawRows.forEach((raw, idx) => {
          const row = buildMap(raw);

          const lineId = String(get(row, "line") ?? "").trim();
          if (!lineId) return;

          const stdProduction = toNum(
            get(row, "std. production", "std.  production")
          );

          const operation = String(get(row, "operation") ?? "").trim();
          if (operation.toLowerCase() === "final exam") {
            productionByLine[lineId] =
              (productionByLine[lineId] ?? 0) + stdProduction;
          }

          const wsRaw = get(row, "workstation");
          const wsNumber =
            wsRaw !== undefined
              ? (() => { const n = Number(wsRaw); return isNaN(n) ? null : n; })()
              : null;

          const ocNo = String(
            get(row, "oc no", "oc", "po ref.", "po ref") ?? ""
          ).trim();

          const color = String(get(row, "color", "colour") ?? "").trim();
          const rawWip = toNum(get(row, "wip"));
          const hourlyTarget = toNum(
            get(row, "hourly target", "hourly  target")
          );

          const ws: WsWithMeta = {
            id: idx + 1,
            wsNumber,
            wsCount: 1,        // will be set after grouping
            operatorName: String(get(row, "operator name", "operator") ?? "—"),
            operationName: String(get(row, "operation name", "operation") ?? "—"),
            operatorGrade: String(get(row, "operator grade", "op grade") ?? "C"),
            operationGrade: String(
              get(row, "operation grade", "oprtn grade") ?? "C"
            ),
            efficiency: Math.round(
              toPct(get(row, "std.  efficiency", "std. efficiency", "efficiency"))
            ),
            // ✅ RFT random between 95–100
            rft: randomRft(),
            sam: toNum(get(row, "sam")),
            target: toNum(get(row, "target")),
            production: stdProduction,
            wip: rawWip,
            hourlyTarget,
            ocNo,
            color,
            section: toSection(get(row, "section")),
            _idx: idx,
            _wsNum: wsNumber,
            _rawWip: rawWip,
          };

          if (!byLine[lineId]) byLine[lineId] = [];
          byLine[lineId].push(ws);
        });

        // ✅ Count operators sharing each wsNumber per line
        const result: Record<string, Workstation[]> = {};

        Object.keys(byLine).forEach((lineId) => {
          const lineWs = byLine[lineId];

          // Count how many share each wsNumber
          const wsNumCount: Record<number, number> = {};
          lineWs.forEach((ws) => {
            if (ws._wsNum !== null) {
              wsNumCount[ws._wsNum] = (wsNumCount[ws._wsNum] ?? 0) + 1;
            }
          });

          console.log(`Line ${lineId}: wsNum counts →`, wsNumCount);

          result[lineId] = lineWs
            .sort((a, b) => {
              const aHas = a._wsNum !== null;
              const bHas = b._wsNum !== null;
              if (aHas && bHas)
                return (a._wsNum as number) - (b._wsNum as number);
              if (aHas) return -1;
              if (bHas) return 1;
              return a._idx - b._idx;
            })
            .map(({ _idx, _wsNum, _rawWip, ...rest }) => {
              const sharedCount =
                _wsNum !== null ? (wsNumCount[_wsNum] ?? 1) : 1;
              const dividedWip = Math.round(_rawWip / sharedCount);

              return {
                ...rest,
                wip: dividedWip,
                // ✅ Store how many operators share this WS number
                wsCount: sharedCount,
              } as Workstation;
            });
        });

        console.log(
          "ExcelUpload: parsed lines →", Object.keys(result),
          "| production →", productionByLine
        );

        onUpload(result, productionByLine);

        const summary = Object.entries(result)
          .map(([k, v]) => `${k}: ${v.length}`)
          .join(", ");
        toast.success(`Imported operator details — ${summary}`);
      } catch (err) {
        console.error("ExcelUpload: parse error", err);
        toast.error("Failed to parse Excel file. Check the format.");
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
        <Upload className="h-4 w-4" />
        Operator
      </Button>
    </>
  );
};

export default ExcelUpload;
