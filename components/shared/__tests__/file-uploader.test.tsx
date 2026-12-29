import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { FileUploader } from "../file-uploader";

describe("shared FileUploader", () => {
  it("exposes an accessible drop target and file input", () => {
    render(
      <FileUploader
        onFiles={vi.fn()}
        label="Upload student documents"
        description="PDF files only."
        accept={{ "application/pdf": [".pdf"] }}
      />,
    );

    expect(screen.getByRole("button", { name: "Upload student documents" })).toHaveAttribute(
      "aria-describedby",
      expect.stringContaining("file-uploader-help"),
    );
    const input = document.querySelector<HTMLInputElement>('input[type="file"]');
    expect(input).not.toBeNull();
    expect(input?.getAttribute("accept")).toContain("application/pdf");
    expect(input).not.toHaveAttribute("multiple");
    expect(screen.getByText("PDF files only.")).toBeInTheDocument();
  });

  it("forwards accepted files and supports multiple selection", async () => {
    const onFiles = vi.fn();
    const { container } = render(<FileUploader onFiles={onFiles} multiple maxFiles={3} />);
    const input = container.querySelector<HTMLInputElement>('input[type="file"]');
    expect(input).not.toBeNull();
    expect(input).toHaveAttribute("multiple");

    const file = new File(["student record"], "record.pdf", { type: "application/pdf" });
    fireEvent.change(input!, { target: { files: [file] } });

    await waitFor(() => expect(onFiles).toHaveBeenCalledWith([file]));
  });

  it("announces rejected files when they exceed the size limit", async () => {
    const onFiles = vi.fn();
    const { container } = render(<FileUploader onFiles={onFiles} maxSize={4} />);
    const input = container.querySelector<HTMLInputElement>('input[type="file"]');
    const file = new File(["larger than four bytes"], "large.txt", { type: "text/plain" });
    fireEvent.change(input!, { target: { files: [file] } });

    expect(await screen.findByRole("alert")).toHaveTextContent("large.txt");
    expect(screen.getByRole("alert")).toHaveTextContent("File is larger than");
    expect(onFiles).not.toHaveBeenCalled();
  });

  it("disables selection when the uploader is disabled", () => {
    const { container } = render(<FileUploader onFiles={vi.fn()} disabled />);
    expect(container.querySelector('input[type="file"]')).toBeDisabled();
  });
});
