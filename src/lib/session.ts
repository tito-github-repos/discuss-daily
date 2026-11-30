// Safe to import from both server and client code.

// The monthly online Q&A session: first Sunday of every month, 10:00 to 10:45 am (India time)
export const QNA_TIME_TEXT = "10:00 am to 10:45 am IST";

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000; // India has no daylight saving
const QNA_START_HOUR = 10;
const QNA_DURATION_MS = 45 * 60 * 1000;

/**
 * The next session that has not finished yet: the first Sunday of this month,
 * or of the next month once this month's session is over.
 */
export function nextQnaSession(now = new Date()): { start: Date; end: Date } {
  // Shift by the India offset so the UTC fields below read as India time
  const shifted = new Date(now.getTime() + IST_OFFSET_MS);
  let year = shifted.getUTCFullYear();
  let month = shifted.getUTCMonth();

  for (;;) {
    const firstOfMonth = new Date(Date.UTC(year, month, 1));
    const day = 1 + ((7 - firstOfMonth.getUTCDay()) % 7); // Sunday is 0
    const start = new Date(Date.UTC(year, month, day, QNA_START_HOUR, 0) - IST_OFFSET_MS);
    const end = new Date(start.getTime() + QNA_DURATION_MS);

    if (end.getTime() > now.getTime()) return { start, end };

    month += 1;
    if (month > 11) {
      month = 0;
      year += 1;
    }
  }
}