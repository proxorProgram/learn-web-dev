"use strict";

const MONTHS_NOMINATIVE = [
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
const SLOT_TIMES = ["11:00", "13:30", "15:00", "17:00"];

const today = new Date();
const state = {
  currentMonth: today.getMonth(),
  currentYear: today.getFullYear(),
  selectedDay: null,
  selectedTime: null,
  slots: [],
};
const ui = {};

function buildCalendarGrid(year, month) {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  const cells = Array(offset).fill(null);
  for (let day = 1; day <= count; day++) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

function compareDates(first, second) {
  return Math.sign(
    Date.UTC(first.getFullYear(), first.getMonth(), first.getDate()) -
    Date.UTC(second.getFullYear(), second.getMonth(), second.getDate())
  );
}

function isDateSelectable(day, month, year, reference) {
  if (!Number.isInteger(day) || day < 1 || day > new Date(year, month + 1, 0).getDate()) {
    return false;
  }
  return compareDates(new Date(year, month, day), reference) >= 0;
}

function getSlots(date) {
  const day = date.getDate();
  const month = date.getMonth();
  // Демоданные: каждый день хотя бы одно время свободно.
  // 12 декабря сохраняем доступный интервал из исходного макета.
  return SLOT_TIMES.map((time, index) => ({
    time,
    busy: day === 12 && month === 11 ? time !== "15:00" : (day + index) % 3 === 0,
  }));
}

function selectedDate() {
  return new Date(state.currentYear, state.currentMonth, state.selectedDay);
}

function formatDate(date) {
  return `${DAYS_OF_WEEK[date.getDay()]}, ${date.getDate()} ` +
    `${MONTHS_GENITIVE[date.getMonth()]} ${date.getFullYear()}`;
}

function renderCalendar() {
  const { currentYear: year, currentMonth: month, selectedDay } = state;
  ui.monthTitle.textContent = `${MONTHS_NOMINATIVE[month]} ${year}`;
  ui.prevMonth.disabled = compareDates(
    new Date(year, month, 1), new Date(today.getFullYear(), today.getMonth(), 1)
  ) <= 0;

  ui.calendar.innerHTML = buildCalendarGrid(year, month).flat().map((day) => {
    if (day === null) return '<span aria-hidden="true"></span>';
    const date = new Date(year, month, day);
    const enabled = isDateSelectable(day, month, year, today);
    const active = day === selectedDay;
    const current = compareDates(date, today) === 0 ? ' aria-current="date"' : "";
    return `<button type="button" class="choice calendar-day ${active ? "choice--primary" : "choice--outline"}"
      data-day="${day}" aria-pressed="${active}" aria-label="${formatDate(date)}"${current}${enabled ? "" : " disabled"}>${day}</button>`;
  }).join("");

  ui.calendar.querySelectorAll("button:not(:disabled)").forEach((button) => {
    button.addEventListener("click", onDayClick);
  });
}

function renderTimeSlots() {
  ui.slotHint.textContent = state.selectedDay === null
    ? "Сначала выберите дату"
    : "Выберите свободное время";

  ui.timeSlots.innerHTML = state.slots.map(({ time, busy }) => {
    const active = time === state.selectedTime;
    const style = busy ? "choice--busy" : active ? "choice--primary" : "choice--outline";
    return `<button type="button" class="choice ${style}" data-time="${time}"
      aria-pressed="${active}"${busy ? ` aria-label="${time}, занято" disabled` : ""}>${time}</button>`;
  }).join("");

  ui.timeSlots.querySelectorAll("button:not(:disabled)").forEach((button) => {
    button.addEventListener("click", onTimeSlotClick);
  });
}

function updateBottomBar() {
  const { selectedDay, selectedTime } = state;
  ui.summary.textContent = selectedDay === null
    ? "Выберите дату и время"
    : `${formatDate(selectedDate())}${selectedTime ? " • " + selectedTime : " • Время не выбрано"}`;
  ui.continueButton.disabled = selectedDay === null || selectedTime === null;
  ui.status.textContent = "";
}

function onDayClick(event) {
  const day = Number(event.currentTarget.dataset.day);
  if (!isDateSelectable(day, state.currentMonth, state.currentYear, today)) return;
  if (state.selectedDay !== day) state.selectedTime = null;
  state.selectedDay = day;
  state.slots = getSlots(selectedDate());
  renderCalendar();
  renderTimeSlots();
  updateBottomBar();
  ui.calendar.querySelector(`[data-day="${day}"]`).focus({ preventScroll: true });
}

function onTimeSlotClick(event) {
  const time = event.currentTarget.dataset.time;
  if (!state.slots.some((slot) => slot.time === time && !slot.busy)) return;
  state.selectedTime = time;
  renderTimeSlots();
  updateBottomBar();
  ui.timeSlots.querySelector(`[data-time="${time}"]`).focus({ preventScroll: true });
}

function changeMonth(offset) {
  const next = new Date(state.currentYear, state.currentMonth + offset, 1);
  const current = new Date(today.getFullYear(), today.getMonth(), 1);
  if (compareDates(next, current) < 0) return;
  state.currentMonth = next.getMonth();
  state.currentYear = next.getFullYear();
  state.selectedDay = null;
  state.selectedTime = null;
  state.slots = [];
  renderCalendar();
  renderTimeSlots();
  updateBottomBar();
  if (offset < 0 && ui.prevMonth.disabled) ui.nextMonth.focus();
}

function setupMonthNavigation() {
  ui.prevMonth.addEventListener("click", () => changeMonth(-1));
  ui.nextMonth.addEventListener("click", () => changeMonth(1));
}

function init() {
  ui.monthTitle = document.querySelector("#month-title");
  ui.calendar = document.querySelector("#calendar");
  ui.prevMonth = document.querySelector("#prev-month");
  ui.nextMonth = document.querySelector("#next-month");
  ui.slotHint = document.querySelector("#slot-hint");
  ui.timeSlots = document.querySelector("#time-slots");
  ui.summary = document.querySelector("#booking-summary");
  ui.status = document.querySelector("#booking-status");
  ui.continueButton = document.querySelector("#continue-button");
  setupMonthNavigation();
  ui.continueButton.addEventListener("click", () => {
    if (state.selectedDay === null || state.selectedTime === null) return;
    ui.status.textContent = "Дата и время выбраны. Это учебная страница, запись не отправлена.";
  });
  renderCalendar();
  renderTimeSlots();
  updateBottomBar();
}

document.addEventListener("DOMContentLoaded", init);
