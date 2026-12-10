import { useEffect, useState } from "react";
import SiteHeader from "./components/SiteHeader.jsx";
import SiteFooter from "./components/SiteFooter.jsx";
import BookingSteps from "./components/BookingSteps.jsx";
import CalendarHeader from "./components/CalendarHeader.jsx";
import CalendarGrid from "./components/CalendarGrid.jsx";
import TimeSlots from "./components/TimeSlots.jsx";
import BookingBottomBar from "./components/BookingBottomBar.jsx";
import { compareDates, isDateSelectable } from "./data/date.js";
import { fetchToday, fetchSlots } from "./api.js";

function dateKey({ day, month, year }) {
  return `${year}-${month}-${day}`;
}

export default function App() {
  const [calendar, setCalendar] = useState({ status: "loading" });
  const [todayAttempt, setTodayAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchToday(controller.signal).then(({ day, month, year }) => {
      if (controller.signal.aborted) return;
      if (![day, month, year].every(Number.isInteger) || day < 1 || month < 0 ||
          month > 11 || day > new Date(year, month + 1, 0).getDate()) {
        throw new Error("Некорректная дата с сервера");
      }
      setCalendar({ status: "success", date: { day, month, year } });
    }).catch(() => {
      if (!controller.signal.aborted) setCalendar({ status: "error" });
    });
    return () => controller.abort();
  }, [todayAttempt]);

  function retryToday() {
    setCalendar({ status: "loading" });
    setTodayAttempt((attempt) => attempt + 1);
  }

  return (
    <>
      <SiteHeader />
      <main className="container booking">
        <BookingSteps />
        <header className="booking-intro">
          <h1 className="page-title">Когда вам удобно?</h1>
          <p className="page-description">Выберите день, затем нажмите на свободное время.</p>
        </header>
        {calendar.status === "loading" && (
          <section className="booking-card"><p className="page-description" role="status">Загрузка...</p></section>
        )}
        {calendar.status === "error" && (
          <section className="booking-card">
            <p className="page-description" role="alert">Не удалось загрузить календарь. Попробуйте ещё раз.</p>
            <button type="button" className="choice choice--outline back-link" onClick={retryToday}>
              Повторить загрузку календаря
            </button>
          </section>
        )}
        {calendar.status === "success" && <BookingCalendar serverDate={calendar.date} />}
      </main>
      <SiteFooter />
    </>
  );
}

function BookingCalendar({ serverDate }) {
  const [view, setView] = useState(() => ({
    month: serverDate.month, year: serverDate.year, selected: serverDate,
  }));
  const [request, setRequest] = useState({ status: "loading" });
  const [slotAttempt, setSlotAttempt] = useState(0);
  const [selectedTime, setSelectedTime] = useState(null);
  const [confirmed, setConfirmed] = useState(false);

  const { month, year, selected } = view;
  const key = selected ? dateKey(selected) : null;
  const visibleRequest = request.key === key && request.attempt === slotAttempt
    ? request : { status: "loading" };

  useEffect(() => {
    if (!selected) return;
    const controller = new AbortController();
    fetchSlots(selected, controller.signal).then(({ date, slots }) => {
      if (controller.signal.aborted) return;
      if (!date || dateKey(date) !== key || !Array.isArray(slots)) {
        throw new Error("Ответ не соответствует запрошенной дате");
      }
      setRequest({ status: "success", key, attempt: slotAttempt, slots });
    }).catch(() => {
      if (!controller.signal.aborted) {
        setRequest({ status: "error", key, attempt: slotAttempt });
      }
    });
    return () => controller.abort();
  }, [selected, key, slotAttempt]);

  const today = new Date(serverDate.year, serverDate.month, serverDate.day);
  const firstAllowedMonth = new Date(serverDate.year, serverDate.month, 1);
  const canGoBack = compareDates(new Date(year, month, 1), firstAllowedMonth) > 0;
  const chosenDate = selected ? new Date(year, month, selected.day) : null;

  function clearSelection() {
    setSelectedTime(null);
    setConfirmed(false);
    setRequest({ status: "loading" });
  }

  function handleDayClick(day) {
    if (day === selected?.day || !isDateSelectable(day, month, year, today)) return;
    clearSelection();
    setView({ month, year, selected: { day, month, year } });
  }

  function handleTimeClick(time) {
    if (!visibleRequest.slots?.some((slot) => slot.time === time && slot.available)) return;
    setSelectedTime(time);
    setConfirmed(false);
  }

  function handleMonthChange(direction) {
    const next = new Date(year, month + direction, 1);
    if (compareDates(next, firstAllowedMonth) < 0) return;
    clearSelection();
    setView({ month: next.getMonth(), year: next.getFullYear(), selected: null });
  }

  return (
    <>
      <section className="booking-card date-card" id="choose-date" aria-labelledby="month-title">
        <CalendarHeader month={month} year={year} canGoBack={canGoBack} onMonthChange={handleMonthChange} />
        <CalendarGrid month={month} year={year} day={selected?.day}
          today={today} onDayClick={handleDayClick} />
      </section>
      <TimeSlots request={visibleRequest} hasDate={selected !== null} selectedTime={selectedTime}
        onTimeClick={handleTimeClick} onRetry={() => setSlotAttempt((attempt) => attempt + 1)} />
      <BookingBottomBar date={chosenDate} time={selectedTime} confirmed={confirmed}
        onContinue={() => setConfirmed(true)} />
    </>
  );
}
