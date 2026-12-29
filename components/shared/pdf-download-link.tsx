"use client";

import type { ReactElement } from "react";
import { PDFDownloadLink, type DocumentProps } from "@react-pdf/renderer";

export function PdfDownloadLink({
  document,
  fileName,
  label = "Download PDF",
}: {
  document: ReactElement<DocumentProps>;
  fileName: string;
  label?: string;
}) {
  return (
    <PDFDownloadLink
      document={document}
      fileName={fileName}
      className="inline-flex min-h-9 items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      {({ loading, error }) => {
        if (error) return "Unable to prepare PDF";
        return loading ? "Preparing PDF…" : label;
      }}
    </PDFDownloadLink>
  );
}
