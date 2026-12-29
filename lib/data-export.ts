import ExcelJS from "exceljs";
import Papa from "papaparse";

export type ExportColumn = {
  header: string;
  key: string;
  width?: number;
};

export function toCsv<T extends Record<string, unknown>>(rows: T[]): string {
  return Papa.unparse(rows as object[], { header: true, skipEmptyLines: true });
}

export function parseCsvFile<T extends object>(file: File): Promise<T[]> {
  return new Promise((resolve, reject) => {
    Papa.parse<T>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => resolve(result.data),
      error: reject,
    });
  });
}

export async function createExcelWorkbook<T extends Record<string, unknown>>(
  rows: T[],
  columns: ExportColumn[],
  sheetName = "Report",
): Promise<Blob> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "HSJA Platform";
  workbook.created = new Date();
  const worksheet = workbook.addWorksheet(sheetName.slice(0, 31) || "Report");
  worksheet.columns = columns.map((column) => ({
    header: column.header,
    key: column.key,
    width: column.width ?? Math.max(14, Math.min(column.header.length + 4, 32)),
  }));
  worksheet.addRows(rows);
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
  URL.revokeObjectURL(url);
}
