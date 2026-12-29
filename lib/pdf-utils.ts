import { PDFDocument } from "pdf-lib";

export async function getPdfPageCount(bytes: Uint8Array): Promise<number> {
  const document = await PDFDocument.load(bytes, { ignoreEncryption: false });
  return document.getPageCount();
}

export async function mergePdfDocuments(documents: Uint8Array[]): Promise<Uint8Array> {
  if (documents.length === 0) throw new Error("Select at least one PDF to merge.");
  const merged = await PDFDocument.create();
  for (const bytes of documents) {
    const source = await PDFDocument.load(bytes, { ignoreEncryption: false });
    const pages = await merged.copyPages(source, source.getPageIndices());
    pages.forEach((page) => merged.addPage(page));
  }
  return merged.save();
}
