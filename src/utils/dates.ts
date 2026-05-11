import { format, parseISO } from "date-fns";

export function formatDisplayDate(dateString: string): string {
  if (!dateString) {
    return "";
  }

  try {
    return format(parseISO(dateString), "MMM d, yyyy");
  } catch {
    return dateString;
  }
}

export function getTodayISODate(): string {
  return format(new Date(), "yyyy-MM-dd");
}
