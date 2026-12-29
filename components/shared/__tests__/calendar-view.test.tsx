import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { DateSelectArg, EventClickArg, EventDropArg, EventInput } from "@fullcalendar/core";
import type { EventResizeDoneArg } from "@fullcalendar/interaction";
import { CalendarView } from "../calendar-view";

vi.mock("@fullcalendar/react", async () => {
  const React = await import("react");
  return {
    default: function MockFullCalendar(props: {
      initialView: string;
      events: EventInput[];
      selectable: boolean;
      editable: boolean;
      select?: (value: DateSelectArg) => void;
      eventClick?: (value: EventClickArg) => void;
      eventDrop?: (value: EventDropArg) => void;
      eventResize?: (value: EventResizeDoneArg) => void;
    }) {
      return React.createElement("div", {
        "data-testid": "fullcalendar",
        "data-initial-view": props.initialView,
        "data-event-count": String(props.events.length),
        "data-selectable": String(props.selectable),
        "data-editable": String(props.editable),
      }, [
        React.createElement("button", {
          key: "select",
          type: "button",
          onClick: () => props.select?.({ startStr: "2026-12-30" } as DateSelectArg),
        }, "Select date"),
        React.createElement("button", {
          key: "click",
          type: "button",
          onClick: () => props.eventClick?.({ event: { id: "event-1" } } as EventClickArg),
        }, "Open event"),
        React.createElement("button", {
          key: "drop",
          type: "button",
          onClick: () => props.eventDrop?.({ event: { id: "event-1" } } as EventDropArg),
        }, "Move event"),
        React.createElement("button", {
          key: "resize",
          type: "button",
          onClick: () => props.eventResize?.({ event: { id: "event-1" } } as EventResizeDoneArg),
        }, "Resize event"),
      ]);
    },
  };
});

vi.mock("@fullcalendar/daygrid", () => ({ default: "day-grid-plugin" }));
vi.mock("@fullcalendar/timegrid", () => ({ default: "time-grid-plugin" }));
vi.mock("@fullcalendar/interaction", () => ({ default: "interaction-plugin" }));

describe("shared CalendarView", () => {
  it("uses a month view by default and keeps event editing disabled", () => {
    render(<CalendarView events={[{ id: "event-1", title: "Orientation" }]} />);

    const calendar = screen.getByTestId("fullcalendar");
    expect(calendar).toHaveAttribute("data-initial-view", "dayGridMonth");
    expect(calendar).toHaveAttribute("data-event-count", "1");
    expect(calendar).toHaveAttribute("data-selectable", "false");
    expect(calendar).toHaveAttribute("data-editable", "false");
  });

  it("enables date selection only when a selection callback is provided", () => {
    const onDateSelect = vi.fn();
    render(<CalendarView events={[]} onDateSelect={onDateSelect} />);

    expect(screen.getByTestId("fullcalendar")).toHaveAttribute("data-selectable", "true");
  });

  it("forwards event, date selection, move and resize callbacks", async () => {
    const user = userEvent.setup();
    const onDateSelect = vi.fn();
    const onEventClick = vi.fn();
    const onEventDrop = vi.fn();
    const onEventResize = vi.fn();
    render(
      <CalendarView
        events={[]}
        editable
        initialView="timeGridWeek"
        onDateSelect={onDateSelect}
        onEventClick={onEventClick}
        onEventDrop={onEventDrop}
        onEventResize={onEventResize}
      />,
    );

    expect(screen.getByTestId("fullcalendar")).toHaveAttribute("data-initial-view", "timeGridWeek");
    expect(screen.getByTestId("fullcalendar")).toHaveAttribute("data-editable", "true");
    await user.click(screen.getByRole("button", { name: "Select date" }));
    await user.click(screen.getByRole("button", { name: "Open event" }));
    await user.click(screen.getByRole("button", { name: "Move event" }));
    await user.click(screen.getByRole("button", { name: "Resize event" }));

    expect(onDateSelect).toHaveBeenCalledWith(expect.objectContaining({ startStr: "2026-12-30" }));
    expect(onEventClick).toHaveBeenCalledTimes(1);
    expect(onEventDrop).toHaveBeenCalledTimes(1);
    expect(onEventResize).toHaveBeenCalledTimes(1);
  });
});
