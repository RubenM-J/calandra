// src/utils/appointmentUtils.ts
import { AppointmentData } from "../types/agenda";
import { parseAppointmentDate } from "./dataUtils";

/**
 * Calculates the slot index for a given time string
 */
export function getSlotIndexFromTimeString(
  timeStr: string,
  timeSlots: { hour: number; minute: number }[]
): number {
  const [h, m] = timeStr.split(":").map(Number);
  return getSlotIndexFromMinutes(h * 60 + m, timeSlots);
}

/**
 * Calculates the slot index for a given total minutes
 */
export function getSlotIndexFromMinutes(
  totalMinutes: number,
  timeSlots: { hour: number; minute: number }[]
): number {
  const idx = timeSlots.findIndex(
    (s) => s.hour * 60 + s.minute >= totalMinutes
  );
  return idx === -1 ? timeSlots.length - 1 : idx;
}

/**
 * Checks whether two appointments overlap in time.
 * If you have per‐staff or per‐room resource IDs on your AppointmentData,
 * uncomment and adapt the resource check so that two appts on different
 * resources never “overlap.”
 */
export function appointmentsOverlap(
  a: AppointmentData,
  b: AppointmentData
): boolean {
  // ---- OPTIONAL RESOURCE CHECK ----
  // if (a.staffId && b.staffId && a.staffId !== b.staffId) {
  //   return false;
  // }

  const aStart = parseAppointmentDate(a.startDate).valueOf();
  const aEnd = aStart + a.duration * 15 * 60_000;
  const bStart = parseAppointmentDate(b.startDate).valueOf();
  const bEnd = bStart + b.duration * 15 * 60_000;

  // “Touching” end‐to‐start does NOT count as overlap
  return aStart < bEnd && aEnd > bStart;
}

/**
 * Given an appointment plus its column info, compute your final CSS.
 */
export function calculateAppointmentDisplay(
  appointment: AppointmentData,
  timeSlots: { hour: number; minute: number }[],
  incrementMinutes: number,
  slotHeight: number,
  column: number = 0,
  totalColumns: number = 1
) {
  const startDt = parseAppointmentDate(appointment.startDate);
  const startMin = startDt.hour() * 60 + startDt.minute();
  const endMin = startMin + appointment.duration * 15;
  const gridStartMin = timeSlots[0].hour * 60 + (timeSlots[0].minute || 0);

  const top = ((startMin - gridStartMin) / incrementMinutes) * slotHeight;
  const height = ((endMin - startMin) / incrementMinutes) * slotHeight;

  return {
    top: `${top}px`,
    height: `${height}px`,
    left: `calc(${(column * 100) / totalColumns}% + 2px)`,
    width: `calc(${100 / totalColumns}% - 4px)`,
    startSlotIndex: getSlotIndexFromMinutes(startMin, timeSlots),
    endSlotIndex: getSlotIndexFromMinutes(endMin, timeSlots),
  };
}

/**
 * Clusters overlapping appointments, then within each cluster
 * assigns the *minimum* # of columns needed to display only
 * *true* concurrency (so A↔B, B↔C but A✕C still only ever yields 2 cols).
 *
 * Returns exactly the shape your grid‐renderer expects:
 *   { appointment, startSlotIndex, endSlotIndex, column, totalColumns }
 */
export function processAppointmentsForDisplay(
  appointments: AppointmentData[],
  timeSlots: { hour: number; minute: number }[]
): {
  appointment: AppointmentData;
  startSlotIndex: number;
  endSlotIndex: number;
  column: number;
  totalColumns: number;
}[] {
  // 1) sort by start time
  const sorted = [...appointments].sort(
    (a, b) =>
      parseAppointmentDate(a.startDate).valueOf() -
      parseAppointmentDate(b.startDate).valueOf()
  );

  // 2) build clusters of any‐overlap
  const clusters: AppointmentData[][] = [];
  sorted.forEach((appt) => {
    let hit = -1;
    clusters.forEach((cl, idx) => {
      if (cl.some((other) => appointmentsOverlap(appt, other))) {
        if (hit === -1) {
          cl.push(appt);
          hit = idx;
        } else {
          // merge two clusters
          clusters[hit] = clusters[hit].concat(cl);
          clusters.splice(idx, 1);
        }
      }
    });
    if (hit === -1) clusters.push([appt]);
  });

  // helper to clamp into grid bounds
  const gridStartMin = timeSlots[0].hour * 60 + (timeSlots[0].minute || 0);
  const gridEndMin =
    timeSlots[timeSlots.length - 1].hour * 60 +
    (timeSlots[timeSlots.length - 1].minute || 0);

  const output: {
    appointment: AppointmentData;
    startSlotIndex: number;
    endSlotIndex: number;
    column: number;
    totalColumns: number;
  }[] = [];

  // 3) for each cluster, assign columns
  clusters.forEach((cluster) => {
    cluster.sort(
      (a, b) =>
        parseAppointmentDate(a.startDate).valueOf() -
        parseAppointmentDate(b.startDate).valueOf()
    );

    // track each “column” and when it frees up
    const columnPool: { column: number; endTime: number }[] = [];
    // collect raw assignments first
    type Assign = {
      appt: AppointmentData;
      col: number;
      startMin: number;
      endMin: number;
    };
    const assigns: Assign[] = [];

    cluster.forEach((appt) => {
      const startDT = parseAppointmentDate(appt.startDate);
      const rawStart = startDT.hour() * 60 + startDT.minute();
      const rawEnd = rawStart + appt.duration * 15;

      // clamp into grid
      const startMin = Math.max(rawStart, gridStartMin);
      const endMin = Math.min(rawEnd, gridEndMin);

      // free columns whose endTime ≤ now
      const now = startDT.valueOf();
      columnPool.forEach((c) => {
        if (c.endTime <= now) c.endTime = -1;
      });

      // pick an existing free column or make a new one
      let chosen: number;
      const free = columnPool.find((c) => c.endTime < 0);
      if (free) {
        chosen = free.column;
        free.endTime = now + appt.duration * 15 * 60_000;
      } else {
        chosen = columnPool.length;
        columnPool.push({
          column: chosen,
          endTime: now + appt.duration * 15 * 60_000,
        });
      }

      assigns.push({ appt, col: chosen, startMin, endMin });
    });

    const totalCols = columnPool.length;

    // now emit final entries
    assigns.forEach(({ appt, col, startMin, endMin }) => {
      const startSlotIndex = getSlotIndexFromMinutes(startMin, timeSlots);
      const endSlotIndex = getSlotIndexFromMinutes(endMin, timeSlots);
      output.push({
        appointment: appt,
        startSlotIndex,
        endSlotIndex,
        column: col,
        totalColumns: totalCols,
      });
    });
  });

  return output;
}
