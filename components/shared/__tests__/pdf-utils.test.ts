import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { getPdfPageCount, mergePdfDocuments } from "@/lib/pdf-utils";

describe("shared PDF helpers", () => {
  it("counts pages and merges valid PDF documents", async () => {
    const first = await PDFDocument.create();
    first.addPage();
    const second = await PDFDocument.create();
    second.addPage();
    second.addPage();
    const firstBytes = await first.save();
    const secondBytes = await second.save();

    expect(await getPdfPageCount(firstBytes)).toBe(1);
    const merged = await mergePdfDocuments([firstBytes, secondBytes]);
    expect(await getPdfPageCount(merged)).toBe(3);
  });

  it("rejects an empty merge request", async () => {
    await expect(mergePdfDocuments([])).rejects.toThrow("Select at least one PDF");
  });
});
