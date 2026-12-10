export default function TimeSlots({ slots, selectedTime, onTimeClick }) {
  return (
    <section className="booking-card time-card" aria-labelledby="time-title">
      <h2 className="card-title" id="time-title">Время записи</h2>
      <p className="page-description">
        {slots.length ? "Выберите свободное время" : "Сначала выберите дату"}
      </p>
      <div className="choice-list slot-list" role="group" aria-label="Время записи">
        {slots.map(({ time, busy }) => {
          const active = time === selectedTime;
          const style = busy ? "choice--busy" : active ? "choice--primary" : "choice--outline";
          return (
            <button
              key={time}
              type="button"
              className={`choice ${style}`}
              disabled={busy}
              aria-label={busy ? `${time}, занято` : undefined}
              aria-pressed={active}
              onClick={() => onTimeClick(time)}
            >
              {time}
            </button>
          );
        })}
      </div>
    </section>
  );
}
