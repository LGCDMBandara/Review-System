// All dates are shown and filtered in Sri Lanka time, whatever the device is set to.
export const TIME_ZONE = "Asia/Colombo";

const dayKeyFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const timeFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
});

/** YYYY-MM-DD, the same shape as an <input type="date"> value. */
export const dayKey = (date: Date): string => dayKeyFormat.format(date);
export const formatDate = (date: Date): string => dateFormat.format(date);
export const formatTime = (date: Date): string => timeFormat.format(date);
