"use client";

import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import type {
  DateSelectArg,
  EventClickArg,
  EventDropArg,
  EventInput,
} from "@fullcalendar/core";
import type { EventResizeDoneArg } from "@fullcalendar/interaction";
import styles from "./calendar-view.module.css";

export function CalendarView({
  events,
  onEventClick,
  onDateSelect,
  onEventDrop,
  onEventResize,
  editable = false,
  initialView = "dayGridMonth",
}: {
  events: EventInput[];
  onEventClick?: (event: EventClickArg) => void;
  onDateSelect?: (selection: DateSelectArg) => void;
  onEventDrop?: (event: EventDropArg) => void;
  onEventResize?: (event: EventResizeDoneArg) => void;
  editable?: boolean;
  initialView?: "dayGridMonth" | "timeGridWeek" | "timeGridDay";
}) {
  return (
    <div className={"hsja-calendar min-w-0 overflow-x-auto rounded-xl border bg-card p-2 sm:p-4 " + styles.calendar}>
      <div className={styles.calendarInner}>
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView={initialView}
          headerToolbar={{
            left: "prev,next",
            center: "title",
            right: "today dayGridMonth,timeGridWeek,timeGridDay",
          }}
          buttonText={{ today: "Today", month: "Month", week: "Week", day: "Day" }}
          events={events}
          eventClick={onEventClick}
          selectable={Boolean(onDateSelect)}
          select={onDateSelect}
          editable={editable}
          eventStartEditable={editable}
          eventDurationEditable={editable}
          eventDrop={onEventDrop}
          eventResize={onEventResize}
          selectMirror
          expandRows
          height="auto"
          dayMaxEvents
          nowIndicator
          stickyHeaderDates
          handleWindowResize
        />
      </div>
    </div>
  );
}
