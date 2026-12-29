import { describe, expect, it } from "vitest";
import { createExcelWorkbook, parseCsvFile, toCsv } from "@/lib/data-export";

describe("shared data export helpers", () => {
  it("serializes CSV values with headers and escaping", () => {
    const csv = toCsv([{ name: "Asha", note: "Fee paid, verified" }]);
    expect(csv).toContain("name,note");
    expect(csv).toContain('"Fee paid, verified"');
  });

  it("parses CSV files into typed row objects", async () => {
    const file = new File(["name,amount\\nAsha,1250"], "payments.csv", { type: "text/csv" });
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
});
