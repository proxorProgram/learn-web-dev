const SLOT_TIMES = ["11:00", "13:30", "15:00", "17:00"];

export function getSlots(date) {
  const day = date.getDate();
  const month = date.getMonth();
  // Демоданные: каждый день хотя бы одно время свободно.
  // 12 декабря сохраняем доступный интервал из исходного макета.
  return SLOT_TIMES.map((time, index) => ({
    time,
    busy: day === 12 && month === 11 ? time !== "15:00" : (day + index) % 3 === 0,
  }));
}
