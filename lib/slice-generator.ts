import { addDays, addWeeks, endOfMonth, endOfWeek, format } from "date-fns";
import { tr } from "date-fns/locale";

export interface SliceDraft {
  label: string;
  order: number;
  type: "weekly_cumulative" | "monthly_total";
  start: Date;
  end: Date;
}

export function formatSliceLabel(start: Date, end: Date) {
  const startLabel = format(start, "d", { locale: tr });
  const endLabel = format(end, "d MMMM yyyy", { locale: tr });
  return `${startLabel}-${endLabel}`;
}

export function generateSlices(year: number, month: number): SliceDraft[] {
  const start = new Date(Date.UTC(year, month - 1, 1));
  const lastDayOfMonth = endOfMonth(start);
  const slices: SliceDraft[] = [];
  let order = 1;
  let sliceEnd = endOfWeek(start, { weekStartsOn: 1 });
  if (sliceEnd > lastDayOfMonth) {
    sliceEnd = lastDayOfMonth;
  }

  while (sliceEnd < lastDayOfMonth) {
    slices.push({
      label: formatSliceLabel(start, sliceEnd),
      order,
      type: "weekly_cumulative",
      start,
      end: sliceEnd
    });
    order += 1;
    sliceEnd = addWeeks(sliceEnd, 1);
    if (sliceEnd > lastDayOfMonth) {
      sliceEnd = lastDayOfMonth;
    }
  }

  slices.push({
    label: "Tüm Ay",
    order,
    type: "monthly_total",
    start,
    end: lastDayOfMonth
  });

  return slices;
}

export function shiftDate(date: Date, days: number) {
  return addDays(date, days);
}
