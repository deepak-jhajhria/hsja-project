import type { ReactNode } from "react";
import type { DragEndEvent } from "@dnd-kit/core";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SortableList } from "../sortable-list";

vi.mock("@dnd-kit/core", async () => {
  const React = await import("react");
  return {
    DndContext: (props: { children: ReactNode; onDragEnd: (event: DragEndEvent) => void }) =>
      React.createElement("div", null, props.children, React.createElement("button", {
        type: "button",
        onClick: () => props.onDragEnd({
          active: { id: "first" },
          over: { id: "second" },
        } as DragEndEvent),
      }, "Simulate reorder")),
    KeyboardSensor: function KeyboardSensor() {},
    PointerSensor: function PointerSensor() {},
    closestCenter: () => null,
    useSensor: () => ({}),
    useSensors: (...sensors: unknown[]) => sensors,
  };
});

vi.mock("@dnd-kit/sortable", async () => {
  const React = await import("react");
  return {
    SortableContext: (props: { children: ReactNode }) => React.createElement("div", null, props.children),
    arrayMove: <T,>(items: T[], from: number, to: number) => {
      const next = [...items];
      const [moved] = next.splice(from, 1);
      if (moved !== undefined) next.splice(to, 0, moved);
      return next;
    },
    sortableKeyboardCoordinates: () => null,
    useSortable: () => ({
      attributes: {},
      listeners: {},
      setNodeRef: () => undefined,
      transform: null,
      transition: undefined,
      isDragging: false,
    }),
    verticalListSortingStrategy: {},
  };
});

type Item = { id: string; name: string };
const items: Item[] = [
  { id: "first", name: "Asha" },
  { id: "second", name: "Ravi" },
];

describe("shared SortableList", () => {
  it("renders semantic list items with descriptive keyboard drag handles", () => {
    render(
      <SortableList
        items={items}
        getId={(item) => item.id}
        getLabel={(item) => item.name}
        onChange={vi.fn()}
        renderItem={(item) => <span>{item.name}</span>}
      />,
    );

    expect(screen.getByRole("list", { name: "Reorderable list" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Reorder Asha" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reorder Ravi" })).toBeInTheDocument();
  });

  it("returns the new item order after a completed drag", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <SortableList
        items={items}
        getId={(item) => item.id}
        getLabel={(item) => item.name}
        onChange={onChange}
        renderItem={(item) => <span>{item.name}</span>}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Simulate reorder" }));
    expect(onChange).toHaveBeenCalledWith([items[1], items[0]]);
  });
});
