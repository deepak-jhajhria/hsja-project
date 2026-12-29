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

    await user.type(screen.getByRole("textbox", { name: "Search records..." }), "Asha");
    expect(screen.getByText("Asha")).toBeInTheDocument();
    expect(screen.queryByText("Ravi")).not.toBeInTheDocument();
  });

  it("supports configurable page sizes and accessible page navigation", async () => {
    const { userEvent } = await import("@testing-library/user-event");
    const user = userEvent.setup();
    render(
      <DataTable
        columns={columns}
        data={[
          { id: "ST-01", name: "Asha" },
          { id: "ST-02", name: "Ravi" },
        ]}
        pageSize={1}
      />,
    );

    expect(screen.getByText("Showing 1-1 of 2 records")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("Ravi")).toBeInTheDocument();
    expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();
    await user.selectOptions(screen.getByRole("combobox", { name: "Rows per page" }), "25");
    expect(screen.getByText("Showing 1-2 of 2 records")).toBeInTheDocument();
    expect(screen.getByText("Asha")).toBeInTheDocument();
  });

  it("renders the supplied mobile card layout alongside the accessible desktop table", () => {
    render(
      <DataTable
        columns={columns}
        data={[{ id: "ST-01", name: "Asha" }]}
        mobileCard={(student) => <p>Mobile student: {student.name}</p>}
      />,
    );

    expect(screen.getByText("Mobile student: Asha")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Scrollable data table" })).toBeInTheDocument();
  });

  it("returns to the first page when a new search is entered", async () => {
    const { userEvent } = await import("@testing-library/user-event");
    const user = userEvent.setup();
    render(
      <DataTable
        columns={columns}
        data={[
          { id: "ST-01", name: "Asha" },
          { id: "ST-02", name: "Ravi" },
          { id: "ST-03", name: "Meera" },
        ]}
        pageSize={1}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("Page 2 of 3")).toBeInTheDocument();
    await user.type(screen.getByRole("textbox", { name: "Search records..." }), "Meera");
    expect(screen.getByText("Page 1 of 1")).toBeInTheDocument();
    expect(screen.getByText("Meera")).toBeInTheDocument();
  });

});