import { buildCalendarGrid, compareDates, formatDate, isDateSelectable } from "../data/date.js";

const weekdays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

export default function CalendarGrid({ year, month, day, today, onDayClick }) {
  const cells = buildCalendarGrid(year, month).flat();
  return (
    <>
      <div className="calendar-weekdays" aria-hidden="true">
        {weekdays.map((name) => <span key={name}>{name}</span>)}
      </div>
      <div className="calendar-grid" role="group" aria-labelledby="month-title">
        {cells.map((number, index) => {
          if (number === null) return <span key={index} aria-hidden="true" />;
          const date = new Date(year, month, number);
          const active = day === number;
          return (
            <button
              key={index}
              className={`choice calendar-day ${active ? "choice--primary" : "choice--outline"}`}
              type="button"
              disabled={!isDateSelectable(number, month, year, today)}
              aria-current={compareDates(date, today) === 0 ? "date" : undefined}
              aria-pressed={active}
              aria-label={formatDate(date)}
              onClick={() => onDayClick(number)}
            >
              {number}
            </button>
          );
        })}
      </div>
    </>
  );
}
