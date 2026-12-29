"use client";

import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import type { DateSelectArg, EventClickArg, EventInput } from "@fullcalendar/core";

export function CalendarView({
  events,
  onEventClick,
  onDateSelect,
  initialView = "dayGridMonth",
}: {
  events: EventInput[];
  onEventClick?: (event: EventClickArg) => void;
  onDateSelect?: (selection: DateSelectArg) => void;
  initialView?: "dayGridMonth" | "timeGridWeek" | "timeGridDay";
}) {
  return (
    <div className="hsja-calendar rounded-lg border bg-card p-3 sm:p-4">
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView={initialView}
        headerToolbar={{ left: "prev,next today", center: "title", right: "dayGridMonth,timeGridWeek,timeGridDay" }}
        events={events}
        eventClick={onEventClick}
        selectable={Boolean(onDateSelect)}
        select={onDateSelect}
        height="auto"
        dayMaxEvents
        nowIndicator
        handleWindowResize
      />
    </div>
  );
}
