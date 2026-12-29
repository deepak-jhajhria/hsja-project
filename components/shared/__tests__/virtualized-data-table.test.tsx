import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { VirtualizedDataTable } from "../virtualized-data-table";
import type { ColumnDef } from "@tanstack/react-table";

type RecordRow = { id: string; name: string };
const columns: ColumnDef<RecordRow>[] = [
  { accessorKey: "id", header: "ID" },
  { accessorKey: "name", header: "Name" },
];

describe("shared VirtualizedDataTable", () => {
  it("provides a keyboard-focusable scroll region and renders visible records", () => {
    render(
      <VirtualizedDataTable
        columns={columns}
        data={[{ id: "1", name: "Asha" }, { id: "2", name: "Ravi" }]}
        getRowId={(row) => row.id}
        height={320}
      />,
    );
    const region = screen.getByRole("region", { name: "Virtualized data table" });
    expect(region).toHaveAttribute("tabindex", "0");
    expect(region.className).toContain("overflow-auto");
    expect(screen.getByText("Asha")).toBeInTheDocument();
  });

  it("renders a viewport-sized window instead of mounting every large-dataset row", () => {
    const data = Array.from({ length: 200 }, (_, index) => ({
      id: String(index + 1),
      name: `Record ${index + 1}`,
    }));

    render(<VirtualizedDataTable columns={columns} data={data} height={320} overscan={4} />);

    expect(screen.getByText("Record 1")).toBeInTheDocument();
    expect(screen.queryByText("Record 200")).not.toBeInTheDocument();
    expect(screen.getByText(/Showing 200 records/)).toBeInTheDocument();
  });

  it("supports filtering without changing the original data", async () => {
    const { userEvent } = await import("@testing-library/user-event");
    const user = userEvent.setup();
    render(
      <VirtualizedDataTable
        columns={columns}
        data={[{ id: "1", name: "Asha" }, { id: "2", name: "Ravi" }]}
      />,
    );
    await user.type(screen.getByRole("textbox", { name: "Search records..." }), "Ravi");
    expect(screen.getByText("Ravi")).toBeInTheDocument();
    expect(screen.queryByText("Asha")).not.toBeInTheDocument();
  });
});
