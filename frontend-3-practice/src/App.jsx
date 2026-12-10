import { useState } from "react";
import SiteHeader from "./components/SiteHeader.jsx";
import SiteFooter from "./components/SiteFooter.jsx";
import BookingSteps from "./components/BookingSteps.jsx";
import CalendarHeader from "./components/CalendarHeader.jsx";
import CalendarGrid from "./components/CalendarGrid.jsx";
import TimeSlots from "./components/TimeSlots.jsx";
import BookingBottomBar from "./components/BookingBottomBar.jsx";
import { compareDates, isDateSelectable } from "./data/date.js";
import { getSlots } from "./data/slots.js";

export default function App() {
  const [today] = useState(() => new Date());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [selectedDay, setSelectedDay] = useState(today.getDate());
  const [selectedTime, setSelectedTime] = useState(null);
  const [slots, setSlots] = useState(() => getSlots(today));
  const [confirmed, setConfirmed] = useState(false);

  const firstAllowedMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const monthStart = new Date(currentYear, currentMonth, 1);
  const chosenDate = selectedDay === null ? null : new Date(currentYear, currentMonth, selectedDay);

  function handleDayClick(day) {
    if (!isDateSelectable(day, currentMonth, currentYear, today) || day === selectedDay) return;
    setSelectedDay(day);
    setSelectedTime(null);
    setSlots(getSlots(new Date(currentYear, currentMonth, day)));
    setConfirmed(false);
  }

  function handleTimeClick(time) {
    if (!slots.some((slot) => slot.time === time && !slot.busy)) return;
    setSelectedTime(time);
    setConfirmed(false);
  }

  function handleMonthChange(direction) {
    const next = new Date(currentYear, currentMonth + direction, 1);
    if (compareDates(next, firstAllowedMonth) < 0) return;
    setCurrentYear(next.getFullYear());
    setCurrentMonth(next.getMonth());
    setSelectedDay(null);
    setSelectedTime(null);
    setSlots([]);
    setConfirmed(false);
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
        <section className="booking-card date-card" id="choose-date" aria-labelledby="month-title">
          <CalendarHeader
            month={currentMonth}
            year={currentYear}
            canGoBack={compareDates(monthStart, firstAllowedMonth) > 0}
            onMonthChange={handleMonthChange}
          />
          <CalendarGrid
            month={currentMonth}
            year={currentYear}
            day={selectedDay}
            today={today}
            onDayClick={handleDayClick}
          />
        </section>
        <TimeSlots slots={slots} selectedTime={selectedTime} onTimeClick={handleTimeClick} />
        <BookingBottomBar
          date={chosenDate}
          time={selectedTime}
          confirmed={confirmed}
          onContinue={() => setConfirmed(true)}
        />
      </main>
      <SiteFooter />
    </>
  );
}
