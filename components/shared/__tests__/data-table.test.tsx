import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { DataTable } from "../data-table";
import type { ColumnDef } from "@tanstack/react-table";

type Student = { id: string; name: string };
const columns: ColumnDef<Student>[] = [
  { accessorKey: "id", header: "ID" },
  { accessorKey: "name", header: "Student name" },
];

describe("shared DataTable", () => {
  it("provides a keyboard-focusable horizontal scroll region for wide tables", () => {
    render(
      <DataTable
        columns={columns}
        data={[{ id: "ST-01", name: "Asha" }]}
        getRowId={(row) => row.id}
      />,
    );

    const region = screen.getByRole("region", { name: "Scrollable data table" });
    expect(region).toHaveAttribute("tabindex", "0");
    expect(region.className).toContain("overflow-x-auto");
    expect(screen.getByText("Asha")).toBeInTheDocument();
  });

  it("filters rows through the accessible search input", async () => {
    const { userEvent } = await import("@testing-library/user-event");
    const user = userEvent.setup();
    render(
      <DataTable
        columns={columns}
        data={[
          { id: "ST-01", name: "Asha" },
          { id: "ST-02", name: "Ravi" },
        ]}
      />,
    );

    await user.type(screen.getByRole("textbox", { name: "Search table" }), "Asha");
    expect(screen.getByText("Asha")).toBeInTheDocument();
    expect(screen.queryByText("Ravi")).not.toBeInTheDocument();
  });
});
