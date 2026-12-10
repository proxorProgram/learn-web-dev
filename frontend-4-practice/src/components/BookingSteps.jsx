const steps = ["Мастер", "Услуга", "Дата и время", "Контакты", "Готово"];

export default function BookingSteps() {
  return (
    <nav className="step-nav" aria-label="Шаги записи">
      <ol className="step-list">
        {steps.map((step, index) => (
          <li
            key={step}
            className={index === 2 ? "step step--current" : index < 2 ? "step step--done" : "step"}
            aria-current={index === 2 ? "step" : undefined}
          >
            {index + 1}. {step}
          </li>
        ))}
      </ol>
    </nav>
  );
}
