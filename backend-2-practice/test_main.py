import unittest

from fastapi.testclient import TestClient

from main import app


class CategoryTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)
        self.addCleanup(self.client.close)

    def test_list_categories(self):
        response = self.client.get("/categories")
        self.assertEqual(response.status_code, 200)
        items = response.json()
        self.assertEqual([x["id"] for x in items], [1, 2, 3, 4])
        self.assertEqual([x["servicesCount"] for x in items], [5, 5, 4, 4])
        for item in items:
            self.assertEqual(set(item), {"id", "name", "servicesCount"})

    def test_category_by_id(self):
        response = self.client.get("/categories/1")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {
            "id": 1, "name": "Стрижки и укладки", "servicesCount": 5,
        })

    def test_unknown_category(self):
        response = self.client.get("/categories/999")
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.text, "Category not found")
        self.assertTrue(response.headers["content-type"].startswith("text/plain"))


if __name__ == "__main__":
    unittest.main()
