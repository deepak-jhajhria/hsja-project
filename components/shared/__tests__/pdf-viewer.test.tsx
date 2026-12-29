import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { PdfViewer } from "../pdf-viewer";

describe("shared PdfViewer", () => {
  it("shows a clear empty state before a PDF is selected", () => {
    render(<PdfViewer file={null} />);

    expect(screen.getByText("Select a PDF file to preview it.")).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "PDF preview" })).not.toBeInTheDocument();
  });
});
