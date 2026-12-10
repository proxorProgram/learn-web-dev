export default function TimeSlots({ request, hasDate, selectedTime, onTimeClick, onRetry }) {
  const { status, slots = [] } = request;
  return (
    <section className="booking-card time-card" aria-labelledby="time-title">
      <h2 className="card-title" id="time-title">Время записи</h2>
      {!hasDate && <p className="page-description">Сначала выберите дату</p>}
      {hasDate && status === "loading" && (
        <p className="page-description" role="status">Загрузка слотов...</p>
      )}
      {hasDate && status === "error" && (
        <>
          <p className="page-description" role="alert">Не удалось загрузить время для выбранного дня.</p>
          <button type="button" className="choice choice--outline back-link" onClick={onRetry}>
            Повторить загрузку слотов
          </button>
        </>
      )}
      {hasDate && status === "success" && (
        <>
          <p className="page-description">
            {slots.length ? "Выберите свободное время" : "На этот день слотов нет"}
          </p>
          <div className="choice-list slot-list" role="group" aria-label="Время записи">
            {slots.map(({ time, available }) => {
              const active = time === selectedTime;
              const style = !available ? "choice--busy" : active ? "choice--primary" : "choice--outline";
              return (
                <button key={time} type="button" className={`choice ${style}`}
                  disabled={!available} aria-label={!available ? `${time}, занято` : undefined}
                  aria-pressed={active} onClick={() => onTimeClick(time)}>
                  {time}
                </button>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
