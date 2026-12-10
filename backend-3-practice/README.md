# Backend. Задание 3

Мастера хранятся в таблице `masters` в SQLite. При первом запуске приложение создаёт файл `salon.sqlite3` рядом с `main.py` и добавляет двух мастеров из примера. Запросы к таблице выполняет SQLAlchemy.

## Запуск

В папке `backend-3-practice` выполните:

```bash
python -m pip install -r requirements.txt
python -m uvicorn main:app
```

API и формы запросов доступны по адресу `http://127.0.0.1:8000/docs`.

- `GET /masters` — все мастера.
- `GET /masters?specialization=Парикмахер` — мастера выбранной специализации.
- `GET /masters/1` — мастер с ID 1.
- `GET /masters/999` — ответ 404, если такого мастера нет.

Запросы к категориям из предыдущего задания остались доступны.

## Тесты

```bash
python -m pip install -r requirements-dev.txt
python -m unittest -v
```

Тесты используют отдельный временный файл базы. Нужен Python 3.10 или новее.
