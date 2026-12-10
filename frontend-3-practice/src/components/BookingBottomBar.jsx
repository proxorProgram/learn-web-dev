import { formatDate } from "../data/date.js";

export default function BookingBottomBar({ date, time, confirmed, onContinue }) {
  const summary = date
    ? `${formatDate(date)} • ${time ?? "Время не выбрано"}`
    : "Выберите дату и время";

  return (
    <section className="booking-card bottom-bar" aria-label="Ваш выбор">
      <div>
        <p className="date-summary" aria-live="polite">{summary}</p>
        <p className="booking-status" role="status">
          {confirmed ? "Дата и время выбраны. Это учебная страница, запись не отправлена." : ""}
        </p>
      </div>
      <div className="booking-actions">
        <a className="choice choice--outline back-link" href="#choose-date">Назад</a>
        <button className="choice choice--primary" type="button"
          disabled={!date || !time} onClick={onContinue}>
          Далее
        </button>
      </div>
    </section>
  );
}
