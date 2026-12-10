from dataclasses import dataclass
import re


OPEN_MINUTES = 8 * 60
CLOSE_MINUTES = 20 * 60


@dataclass(frozen=True)
class Master:
    master_id: int
    name: str


@dataclass(frozen=True)
class Service:
    service_id: int
    name: str


@dataclass(frozen=True)
class Appointment:
    id: int
    client_name: str
    master_id: int
    service_id: int
    time: str


masters = {1: Master(1, "Дмитрий"), 2: Master(2, "Алексей")}
services = {1: Service(1, "Мужская стрижка"), 2: Service(2, "Стрижка бороды")}
appointments: list[Appointment] = []


def get_master(master_id: int) -> Master | None:
    return masters.get(master_id) if type(master_id) is int else None


def get_service(service_id: int) -> Service | None:
    return services.get(service_id) if type(service_id) is int else None


def is_working_time(time: str) -> bool:
    if not isinstance(time, str) or re.fullmatch(r"[0-9]{2}:[0-9]{2}", time) is None:
        return False

    hour, minute = map(int, time.split(":"))
    return hour < 24 and minute < 60 and OPEN_MINUTES <= hour * 60 + minute <= CLOSE_MINUTES


def create_appointment(
    client_name: str,
    master_id: int,
    service_id: int,
    time: str,
) -> Appointment | None:
    if not isinstance(client_name, str) or not client_name.strip() or not is_working_time(time):
        return None

    master = get_master(master_id)
    service = get_service(service_id)
    if master is None or service is None:
        return None

    appointment = Appointment(
        id=len(appointments) + 1,
        client_name=client_name.strip(),
        master_id=master.master_id,
        service_id=service.service_id,
        time=time,
    )
    appointments.append(appointment)
    return appointment


if __name__ == "__main__":
    create_appointment("Иванова А.А.", 1, 1, "10:00")
    create_appointment("Петрова А.А.", 1, 1, "11:00")

    print("Список записей:")
    for appointment in appointments:
        print(appointment.client_name, appointment.time)

    print("Пустое имя:", create_appointment("", 1, 1, "12:00"))
    print("Вне часов работы:", create_appointment("Сидорова А.А.", 1, 1, "00:00"))
    print("Всего записей:", len(appointments))
