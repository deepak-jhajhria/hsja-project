import { describe, expect, it } from "vitest";
import ExcelJS from "exceljs";
import { createExcelWorkbook, parseCsvFile, toCsv } from "@/lib/data-export";

describe("shared data export helpers", () => {
  it("serializes CSV values with headers and escaping", () => {
    const csv = toCsv([{ name: "Asha", note: "Fee paid, verified" }]);
    expect(csv).toContain("name,note");
    expect(csv).toContain('"Fee paid, verified"');
  });

  it("neutralizes spreadsheet formulas without changing numeric values", () => {
    const csv = toCsv([{ name: "=HYPERLINK(\"https://example.com\")", note: "  @SUM(A1:A2)", amount: -125 }]);
    expect(csv).toContain("'=HYPERLINK");
    expect(csv).toContain("'  @SUM");
    expect(csv).toContain("-125");
  });

  it("rejects malformed CSV rows instead of silently importing partial records", async () => {
    const file = new File(["name,amount\nAsha,1250,unexpected"], "broken.csv", { type: "text/csv" });
    await expect(parseCsvFile<{ name: string; amount: string }>(file)).rejects.toThrow("CSV contains malformed rows");
  });

  it("parses CSV files into typed row objects", async () => {
    const file = new File(["name,amount\nAsha,1250"], "payments.csv", { type: "text/csv" });
    await expect(parseCsvFile<{ name: string; amount: string }>(file)).resolves.toEqual([
      { name: "Asha", amount: "1250" },
    ]);
  });

  it("creates a spreadsheet blob with a stable MIME type", async () => {
    const blob = await createExcelWorkbook(
      [{ name: "Asha", amount: 1250 }],
      [{ header: "Name", key: "name" }, { header: "Amount", key: "amount" }],
      "Payments",
    );
    expect(blob.type).toBe("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    expect(blob.size).toBeGreaterThan(0);
  });

  it("sanitizes workbook sheet names and formula-like cell values", async () => {
    const blob = await createExcelWorkbook(
      [{ name: "=2+2", details: { formula: "1+1" } }],
      [{ header: "Name", key: "name" }, { header: "Details", key: "details" }],
      "Monthly/Report",
    );
    const workbook = new ExcelJS.Workbook();
    const workbookBytes = Buffer.from(await blob.arrayBuffer());
    // ExcelJS typings target the non-generic Buffer while Node 22 exposes Buffer<ArrayBuffer>.
    await workbook.xlsx.load(workbookBytes as unknown as Buffer);
    const worksheet = workbook.worksheets[0];
    expect(worksheet.name).toBe("Monthly Report");
    expect(worksheet.getCell("A2").value).toBe("'=2+2");
    expect(worksheet.getCell("B2").value).toBe('{"formula":"1+1"}');
  });
});
