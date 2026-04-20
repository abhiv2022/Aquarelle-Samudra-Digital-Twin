import { useRef } from "react";
import { ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OrderProgress } from "@/types/factory";
import * as XLSX from "xlsx";
import { toast } from "sonner";

interface OrderUploadProps {
  onUpload: (orders: OrderProgress[]) => void;
}

const OrderUpload = ({ onUpload }: OrderUploadProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const wb = XLSX.read(evt.target?.result, { type: "array" });

        // ✅ Target the exact sheet name
        const sheetName =
          wb.SheetNames.find((s) =>
            s.toUpperCase().includes("DAILY STYLE PRODUCTION REPORT")
          ) || wb.SheetNames[0];

        const sheet = wb.Sheets[sheetName];

        // ✅ range: 4 = row 5 becomes headers (Line, PO Ref., Style, etc.)
        const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
          sheet,
          { range: 4 }
        );

        // ✅ Normalize all header keys — collapse newlines/spaces
        const rows = rawRows.map((row) => {
          const normalized: Record<string, unknown> = {};
          for (const [key, val] of Object.entries(row)) {
            normalized[key.replace(/[\s\r\n]+/g, " ").trim()] = val;
          }
          return normalized;
        });

        console.log("OrderUpload: row count", rows.length);
        console.log(
          "OrderUpload: normalized keys",
          rows.length > 0 ? Object.keys(rows[0]) : []
        );

        // ✅ Group rows by OC No (PO Ref.) + Style
        const map = new Map<string, OrderProgress>();

        rows.forEach((row) => {
          const lineId = String(row["Line"] ?? "").trim();
          const ocNo = String(row["PO Ref."] ?? row["PO Ref"] ?? "").trim();
          const styleNo = String(row["Style"] ?? "").trim();
          const cumOutput = Number(row["Cum. Output"] ?? row["Cum.Output"] ?? 0);
          const orderQty = Number(row["Order Qty"] ?? row["Order qty"] ?? 0);
          const wip = Number(row["WIP"] ?? row["wip"] ?? 0);

          if (!ocNo && !styleNo) return;

          const key = `${ocNo}|||${styleNo}`;
          const existing = map.get(key);

          if (existing) {
            existing.totalProduction += cumOutput;
            existing.wip += wip;
            if (lineId && !existing.lines.includes(lineId)) {
              existing.lines.push(lineId);
            }
          } else {
            map.set(key, {
              ocNo,
              styleNo,
              lines: lineId ? [lineId] : [],
              totalProduction: cumOutput,
              orderQty,
              wip,
            });
          }
        });

        const orders = Array.from(map.values());
        console.log("OrderUpload: parsed orders", orders);

        if (orders.length === 0) {
          toast.error("No orders found. Check sheet name or column headers.");
          return;
        }

        onUpload(orders);
        toast.success(`Imported ${orders.length} order(s)`);
      } catch (err) {
        console.error("OrderUpload: parse error", err);
        toast.error("Failed to parse order file. Check the format.");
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
        <ClipboardList className="h-4 w-4" />
        Orders
      </Button>
    </>
  );
};

export default OrderUpload;
