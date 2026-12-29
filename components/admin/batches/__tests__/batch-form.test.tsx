import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { BatchForm } from "../batch-form";

const { refreshMock } = vi.hoisted(() => ({ refreshMock: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: refreshMock }) }));
afterEach(() => vi.unstubAllGlobals());

describe("BatchForm", () => {
  it("rejects an end date before the start date without sending a request", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<BatchForm
      courses={[{ id: "course-1", name: "Computer Basics", code: "CB-01" }]}
      branches={[{ id: "branch-1", name: "HSJA Hisar", code: "HSR-01" }]}
    />);

    fireEvent.change(screen.getByLabelText("Start date *"), { target: { value: "2027-02-10" } });
    fireEvent.change(screen.getByLabelText("End date"), { target: { value: "2027-02-09" } });
    fireEvent.submit(screen.getByLabelText("Start date *").closest("form")!);

    expect(screen.getByRole("alert")).toHaveTextContent("End date cannot be before start date.");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("keeps creation disabled until required source records are available", () => {
    render(<BatchForm courses={[]} branches={[]} />);
    expect(screen.getByRole("button", { name: "Create batch" })).toBeDisabled();
    expect(screen.getAllByRole("status")).toHaveLength(2);
  });
});
