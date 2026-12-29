import ExcelJS from "exceljs";
import Papa from "papaparse";

export type ExportColumn = {
  header: string;
  key: string;
  width?: number;
};

const spreadsheetFormulaPrefix = /^[\u0000-\u0020]*[=+\-@]/;

export function safeSpreadsheetText(value: string): string {
  return spreadsheetFormulaPrefix.test(value) ? "'" + value : value;
}

export function safeSpreadsheetValue(value: unknown): unknown {
  if (typeof value === "string") return safeSpreadsheetText(value);
  if (value === null || value === undefined || typeof value === "number" || typeof value === "boolean" || value instanceof Date) {
    return value;
  }
  if (typeof value === "object") return JSON.stringify(value) ?? "";
  return String(value);
}

export function toCsv<T extends Record<string, unknown>>(rows: T[]): string {
  const safeRows = rows.map((row) =>
    Object.fromEntries(
      Object.entries(row).map(([key, value]) => [
        safeSpreadsheetText(key),
        safeSpreadsheetValue(value),
      ]),
    ),
  );
  return Papa.unparse(safeRows, { header: true, skipEmptyLines: true });
}

export function parseCsvFile<T extends object>(file: File): Promise<T[]> {
  return new Promise((resolve, reject) => {
    Papa.parse<T>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        if (result.errors.length > 0) {
          reject(new Error("CSV contains malformed rows: " + result.errors.map((error) => error.message).join("; ")));
          return;
        }
        resolve(result.data);
      },
      error: reject,
    });
  });
}

export function sanitizeWorksheetName(sheetName: string): string {
  return sheetName
    .replace(/[\\/*?:\[\]]/g, " ")
    .replace(/^'+|'+$/g, "")
    .trim()
    .slice(0, 31) || "Report";
}

export async function createExcelWorkbook<T extends Record<string, unknown>>(
  rows: T[],
  columns: ExportColumn[],
  sheetName = "Report",
): Promise<Blob> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "HSJA Platform";
  workbook.created = new Date();
  const normalizedSheetName = sanitizeWorksheetName(sheetName);
  const worksheet = workbook.addWorksheet(normalizedSheetName);
  worksheet.columns = columns.map((column) => ({
    header: safeSpreadsheetText(column.header),
    key: column.key,
    width: column.width ?? Math.max(14, Math.min(column.header.length + 4, 32)),
  }));
  const safeRows = rows.map((row) =>
    Object.fromEntries(columns.map((column) => [
      column.key,
      safeSpreadsheetValue(row[column.key]),
    ])),
  );
  worksheet.addRows(safeRows);
  worksheet.getRow(1).font = { bold: true };
  worksheet.views = [{ state: "frozen", ySplit: 1 }];
  const buffer = await workbook.xlsx.writeBuffer();
  return new Blob([buffer as BlobPart], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}

export function downloadBlob(blob: Blob, fileName: string): void {
  if (typeof document === "undefined" || typeof URL === "undefined") return;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.style.display = "none";
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}
