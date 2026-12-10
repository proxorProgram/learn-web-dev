import unittest

from appointment import Appointment, appointments, create_appointment


class AppointmentTests(unittest.TestCase):
    def setUp(self):
        appointments.clear()

    def test_create_two_appointments(self):
        first = create_appointment("Иванова А.А.", 1, 1, "10:00")
        second = create_appointment("Петрова А.А.", 1, 1, "11:00")
        self.assertEqual(first, Appointment(1, "Иванова А.А.", 1, 1, "10:00"))
        self.assertEqual(second, Appointment(2, "Петрова А.А.", 1, 1, "11:00"))
        self.assertIs(appointments[0], first)
        self.assertIs(appointments[1], second)

    def test_missing_fields_or_unknown_ids(self):
        for args in (
            ("", 1, 1, "12:00"),
            ("   ", 1, 1, "12:00"),
            (None, 1, 1, "12:00"),
            ("Клиент", None, 1, "12:00"),
            ("Клиент", 1, None, "12:00"),
            ("Клиент", 1, 1, ""),
            ("Клиент", 99, 1, "12:00"),
            ("Клиент", 1, 99, "12:00"),
        ):
            with self.subTest(args=args):
                self.assertIsNone(create_appointment(*args))
        self.assertEqual(appointments, [])

    def test_outside_working_hours(self):
        for time in ("00:00", "07:59", "20:01", "23:59"):
            with self.subTest(time=time):
                self.assertIsNone(create_appointment("Клиент", 1, 1, time))
        self.assertEqual(appointments, [])

    def test_working_hour_boundaries(self):
        for time in ("08:00", "19:59", "20:00"):
            with self.subTest(time=time):
                self.assertIsInstance(create_appointment("Клиент", 1, 1, time), Appointment)
        self.assertEqual(len(appointments), 3)

    def test_invalid_time_does_not_change_existing_records(self):
        first = create_appointment("Клиент", 1, 1, "10:00")
        for time in ("10:60", "24:00", "8:00", "abc", None):
            with self.subTest(time=time):
                self.assertIsNone(create_appointment("Другой клиент", 1, 1, time))
        self.assertEqual(appointments, [first])


if __name__ == "__main__":
    unittest.main()
