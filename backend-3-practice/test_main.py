import sqlite3
import unittest
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory

from fastapi.testclient import TestClient

from main import create_app


class MastersTests(unittest.TestCase):
    def setUp(self):
        temporary = TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.path = Path(temporary.name) / "test.sqlite3"
        context = TestClient(create_app(self.path))
        self.client = context.__enter__()
        self.addCleanup(context.__exit__, None, None, None)

    def test_list_masters(self):
        response = self.client.get("/masters")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), [
            {"id": 1, "name": "Анна", "specialization": "Парикмахер"},
            {"id": 2, "name": "Мария", "specialization": "Визажист"},
        ])

    def test_filter_masters(self):
        response = self.client.get("/masters", params={"specialization": "Парикмахер"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual([master["name"] for master in response.json()], ["Анна"])
        response = self.client.get("/masters", params={"specialization": "Не существует"})
        self.assertEqual(response.json(), [])

    def test_get_one_master(self):
        response = self.client.get("/masters/1")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"id": 1, "name": "Анна", "specialization": "Парикмахер"})

    def test_unknown_master(self):
        self.assertEqual(self.client.get("/masters/999").status_code, 404)

    def test_reads_real_database(self):
        with closing(sqlite3.connect(self.path)) as conn:
            conn.execute("INSERT INTO masters (name, specialization) VALUES (?, ?)", ("Ольга", "Парикмахер"))
            conn.commit()

        response = self.client.get("/masters", params={"specialization": "Парикмахер"})
        self.assertEqual([master["name"] for master in response.json()], ["Анна", "Ольга"])

    def test_categories_still_available(self):
        self.assertEqual(self.client.get("/categories/1").json()["servicesCount"], 5)


if __name__ == "__main__":
    unittest.main()
