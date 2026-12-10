export const MONTHS_NOMINATIVE = [
  "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
  "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь",
];
const MONTHS_GENITIVE = [
  "января", "февраля", "марта", "апреля", "мая", "июня",
  "июля", "августа", "сентября", "октября", "ноября", "декабря",
];
const DAYS_OF_WEEK = [
  "Воскресенье", "Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота",
];
export function buildCalendarGrid(year, month) {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  const cells = Array(offset).fill(null);
  for (let day = 1; day <= count; day++) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

export function compareDates(first, second) {
  return Math.sign(
    Date.UTC(first.getFullYear(), first.getMonth(), first.getDate()) -
    Date.UTC(second.getFullYear(), second.getMonth(), second.getDate())
  );
}

export function isDateSelectable(day, month, year, reference) {
  if (!Number.isInteger(day) || day < 1 || day > new Date(year, month + 1, 0).getDate()) {
    return false;
  }
  return compareDates(new Date(year, month, day), reference) >= 0;
}

export function formatDate(date) {
  return `${DAYS_OF_WEEK[date.getDay()]}, ${date.getDate()} ` +
    `${MONTHS_GENITIVE[date.getMonth()]} ${date.getFullYear()}`;
}
