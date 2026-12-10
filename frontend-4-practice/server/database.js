const weekdays = [
  { time: "11:00", available: true },
  { time: "13:30", available: false },
  { time: "15:00", available: true },
  { time: "17:00", available: true },
];

const weekends = [
  { time: "11:00", available: false },
  { time: "13:30", available: false },
  { time: "15:00", available: true },
  { time: "17:00", available: false },
];

export function getToday() {
  const format = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Moscow",
    day: "numeric",
    month: "numeric",
    year: "numeric",
  });
  const parts = Object.fromEntries(format.formatToParts(new Date())
    .filter(({ type }) => type !== "literal")
    .map(({ type, value }) => [type, Number(value)]));
  return { day: parts.day, month: parts.month - 1, year: parts.year };
}

export function getSlots({ day, month, year }) {
  const weekday = new Date(Date.UTC(year, month, day)).getUTCDay();
  return weekday === 0 || weekday === 6 ? weekends : weekdays;
}
