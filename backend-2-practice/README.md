# Backend. Задание 2

API категорий услуг. В ответе каждой категории есть `id`, `name` и `servicesCount`. Количество считается по списку услуг в категории.

## Запуск

В папке `backend-2-practice` выполните:

```bash
python -m pip install -r requirements.txt
python -m uvicorn main:app
```

- `GET http://127.0.0.1:8000/categories` — все категории.
- `GET http://127.0.0.1:8000/categories/1` — одна категория.
- `GET http://127.0.0.1:8000/categories/999` — код 404, текст `Category not found`.

Интерактивная документация: `http://127.0.0.1:8000/docs`. Нужен Python 3.10 или новее.

## Тесты

```bash
python -m pip install -r requirements-dev.txt
python -m unittest -v
```
