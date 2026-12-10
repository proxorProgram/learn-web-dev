import { MONTHS_NOMINATIVE } from "../data/date.js";

export default function CalendarHeader({ month, year, canGoBack, onMonthChange }) {
  return (
    <div className="month-nav">
      <h2 className="card-title" id="month-title" aria-live="polite">
        {MONTHS_NOMINATIVE[month]} {year}
      </h2>
      <div className="month-controls">
        <button className="choice choice--outline month-arrow" type="button"
          aria-label="Предыдущий месяц" disabled={!canGoBack} onClick={() => onMonthChange(-1)}>
          ‹
        </button>
        <button className="choice choice--outline month-arrow" type="button"
          aria-label="Следующий месяц" onClick={() => onMonthChange(1)}>
          ›
        </button>
      </div>
    </div>
  );
}
