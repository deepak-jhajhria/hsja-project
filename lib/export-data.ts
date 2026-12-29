import Papa from "papaparse";

type ExportRow = Record<string, string | number | boolean | Date | null | undefined>;

function excelColumnName(index: number) {
  let value = index + 1;
  let name = "";
  while (value > 0) {
    const remainder = (value - 1) % 26;
    name = String.fromCharCode(65 + remainder) + name;
    value = Math.floor((value - 1) / 26);
  }
  return name;
}

function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadCsv(rows: ExportRow[], fileName = "hsja-export.csv") {
  const csv = Papa.unparse(rows);
  downloadBlob(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }), fileName);
}

export async function downloadExcel(
  rows: ExportRow[],
  fileName = "hsja-export.xlsx",
  sheetName = "Report",
) {
  const ExcelJS = await import("exceljs");
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(sheetName.slice(0, 31));

  if (rows.length) {
    const keys = [...new Set(rows.flatMap((row) => Object.keys(row)))];
    sheet.columns = keys.map((key) => ({
      header: key,
      key,
      width: Math.min(Math.max(key.length + 4, 14), 36),
    }));
    sheet.addRows(rows);
    sheet.getRow(1).font = { bold: true };
    sheet.views = [{ state: "frozen", ySplit: 1 }];
    sheet.autoFilter = { from: "A1", to: `${excelColumnName(keys.length - 1)}1` };
  }

  const buffer = await workbook.xlsx.writeBuffer();
  downloadBlob(
    new Blob([buffer as BlobPart], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
    fileName,
  );
}
