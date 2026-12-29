import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BranchForm } from "../branch-form";

afterEach(() => vi.unstubAllGlobals());

describe("BranchForm", () => {
  it("shows a viewport-constrained dialog and surfaces API validation errors", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      success: false, message: "Centre code already exists",
    }), { status: 409, headers: { "Content-Type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);
    render(<BranchForm />);

    await user.click(screen.getByRole("button", { name: "Add training centre" }));
    const dialog = screen.getByRole("dialog", { name: "Create new training centre" });
    expect(dialog).toHaveClass("max-h-[calc(100dvh-2rem)]");
    await user.type(screen.getByLabelText("Centre name *"), "HSJA Test Centre");
    await user.type(screen.getByLabelText("Centre code *"), "HSJA-TEST-01");
    fireEvent.submit(dialog.querySelector("form")!);

    expect(await screen.findByRole("alert")).toHaveTextContent("Centre code already exists");
    expect(fetchMock).toHaveBeenCalledWith("/api/branches", expect.objectContaining({
      method: "POST", body: expect.stringContaining('"name":"HSJA Test Centre"'),
    }));
  });
});
