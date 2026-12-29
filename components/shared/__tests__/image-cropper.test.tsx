import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ImageCropper } from "../image-cropper";

vi.mock("react-easy-crop", async () => {
  const React = await import("react");
  return {
    default: function MockCropper({
      onCropComplete,
    }: {
      onCropComplete: (area: { x: number; y: number; width: number; height: number }, pixels: { x: number; y: number; width: number; height: number }) => void;
    }) {
      const area = { x: 10, y: 20, width: 300, height: 200 };
      return React.createElement("button", {
        type: "button",
        onClick: () => onCropComplete(area, area),
      }, "Complete crop");
    },
  };
});

describe("shared ImageCropper", () => {
  it("provides a labelled crop area and accessible zoom control", () => {
    render(<ImageCropper image="data:image/png;base64,AA==" onCropComplete={vi.fn()} label="Crop profile image" />);

    expect(screen.getByRole("region", { name: "Crop profile image" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Image crop area" })).toBeInTheDocument();
    const zoom = screen.getByRole("slider", { name: "Zoom level" });
    expect(zoom).toHaveAttribute("aria-valuetext", "1.0 times");
    expect(screen.getByText("1.0×")).toBeInTheDocument();
  });

  it("returns the selected pixel crop only after the user confirms it", async () => {
    const user = userEvent.setup();
    const onCropComplete = vi.fn();
    render(<ImageCropper image="data:image/png;base64,AA==" onCropComplete={onCropComplete} aspect={0} />);

    const confirm = screen.getByRole("button", { name: "Use cropped image" });
    expect(confirm).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Complete crop" }));
    expect(confirm).toBeEnabled();
    await user.click(confirm);

    expect(onCropComplete).toHaveBeenCalledWith({ x: 10, y: 20, width: 300, height: 200 });
  });
});
