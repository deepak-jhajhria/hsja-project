"use client";

import type { ReactNode } from "react";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

function SortableRow({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={isDragging ? "relative z-10 list-none opacity-70" : "list-none"}
    >
      <div className="flex items-center gap-2">
        <button type="button" aria-label={"Reorder " + label} className="min-h-11 min-w-11 cursor-grab touch-none rounded-lg text-muted-foreground hover:bg-muted active:cursor-grabbing" {...attributes} {...listeners}>⠿</button>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </li>
  );
}

export function SortableList<T>({
  items,
  getId,
  getLabel,
  label = "Reorderable list",
  onChange,
  renderItem,
}: {
  items: T[];
  getId: (item: T) => string;
  getLabel?: (item: T, index: number) => string;
  label?: string;
  onChange: (items: T[]) => void;
  renderItem: (item: T, index: number) => ReactNode;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((item) => getId(item) === active.id);
    const newIndex = items.findIndex((item) => getId(item) === over.id);
    if (oldIndex >= 0 && newIndex >= 0) onChange(arrayMove(items, oldIndex, newIndex));
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={items.map(getId)} strategy={verticalListSortingStrategy}>
        <ul aria-label={label} className="m-0 list-none space-y-2 p-0">
          {items.map((item, index) => (
            <SortableRow key={getId(item)} id={getId(item)} label={getLabel?.(item, index) ?? "item " + (index + 1)}>
              {renderItem(item, index)}
            </SortableRow>
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
