import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StaffForm } from "../staff-form";

const { refreshMock } = vi.hoisted(() => ({ refreshMock: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: refreshMock }) }));
afterEach(() => vi.unstubAllGlobals());

describe("StaffForm", () => {
  it("explains and disables creation when no active centre is available", async () => {
    const user = userEvent.setup();
    render(<StaffForm branches={[]} />);
    await user.click(screen.getByRole("button", { name: "Add staff" }));

    expect(screen.getByRole("dialog", { name: "Add new staff" })).toBeInTheDocument();
    const submitButton = screen.getByRole("dialog", { name: "Add new staff" }).querySelector<HTMLButtonElement>('button[type="submit"]');
    expect(submitButton).not.toBeNull();
    expect(submitButton).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("Create a centre before adding staff.");
  });

  it("exposes labelled centre and role selectors when prerequisites exist", async () => {
    const user = userEvent.setup();
    render(<StaffForm branches={[{ id: "branch-1", name: "HSJA Hisar", code: "HSR-01" }]} />);
    await user.click(screen.getByRole("button", { name: "Add staff" }));

    expect(screen.getByRole("combobox", { name: "Training centre" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Role" })).toBeInTheDocument();
    const submitButton = screen.getByRole("dialog", { name: "Add new staff" }).querySelector<HTMLButtonElement>('button[type="submit"]');
    expect(submitButton).not.toBeNull();
    expect(submitButton).toBeEnabled();
  });
});
