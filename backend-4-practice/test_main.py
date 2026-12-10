import sqlite3
import unittest
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory

from fastapi.testclient import TestClient

from main import create_app


EXAMPLE = {
    "categoryId": 3,
    "title": "Наращивание ресниц",
    "desc": "Огромные ресницы уже через 30 минут",
    "duration": 30,
    "price": 1500.00,
}


class ServicesTests(unittest.TestCase):
    def setUp(self):
        temporary = TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.path = Path(temporary.name) / "test.sqlite3"
        context = TestClient(create_app(self.path))
        self.client = context.__enter__()
        self.addCleanup(context.__exit__, None, None, None)

    def category_count(self):
        return self.client.get("/categories/3").json()["servicesCount"]

    def test_create_and_persist(self):
        count_before = self.category_count()
        response = self.client.post("/services", json=EXAMPLE)
        self.assertEqual(response.status_code, 201)
        result = response.json()
        self.assertEqual({key: result[key] for key in EXAMPLE}, EXAMPLE)
        with closing(sqlite3.connect(self.path)) as conn:
            row = conn.execute("SELECT category_id, title, duration, price FROM services WHERE id = ?",
                               (result["id"],)).fetchone()
        self.assertEqual(row, (3, EXAMPLE["title"], 30, 1500.0))
        self.assertEqual(self.category_count(), count_before + 1)

    def test_invalid_requests_do_not_insert_rows(self):
        count_before = self.category_count()
        for change in (
            {"price": "бесплатно"}, {"desc": "", "duration": 0, "price": -1500.0},
            {"title": "   "}, {"title": "а" * 101}, {"desc": "а" * 101},
            {"duration": 29}, {"duration": 181}, {"price": 0},
        ):
            with self.subTest(change=change):
                response = self.client.post("/services", json={**EXAMPLE, **change})
                self.assertEqual(response.status_code, 422)
        self.assertEqual(self.category_count(), count_before)

    def test_unknown_category(self):
        with closing(sqlite3.connect(self.path)) as conn:
            before = conn.execute("SELECT COUNT(*) FROM services").fetchone()[0]
        self.assertEqual(self.client.post("/services", json={**EXAMPLE, "categoryId": 999}).status_code, 404)
        with closing(sqlite3.connect(self.path)) as conn:
            after = conn.execute("SELECT COUNT(*) FROM services").fetchone()[0]
        self.assertEqual(before, after)

    def test_upper_duration_limit(self):
        self.assertEqual(self.client.post("/services", json={**EXAMPLE, "duration": 180}).status_code, 201)

    def test_existing_endpoints(self):
        self.assertEqual(self.client.get("/masters/1").json()["name"], "Анна")
        self.assertEqual(len(self.client.get("/categories").json()), 4)
        self.assertEqual(self.client.get("/categories/999").status_code, 404)


if __name__ == "__main__":
    unittest.main()
