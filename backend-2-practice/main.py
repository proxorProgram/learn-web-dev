from fastapi import FastAPI
from fastapi.responses import PlainTextResponse
from pydantic import BaseModel

app = FastAPI(title="СЕВЕР — категории услуг")


class Category(BaseModel):
    id: int
    name: str
    servicesCount: int


catalog = {
    1: (
        "Стрижки и укладки",
        ["Мужская стрижка", "Женская стрижка", "Детская стрижка", "Укладка", "Стрижка чёлки"],
    ),
    2: (
        "Маникюр и педикюр",
        ["Маникюр", "Педикюр", "Покрытие", "Снятие покрытия", "Уход за руками"],
    ),
    3: (
        "Брови и ресницы",
        ["Коррекция бровей", "Окрашивание бровей", "Окрашивание ресниц", "Ламинирование ресниц"],
    ),
    4: (
        "Спа-процедуры",
        ["Массаж", "Обертывание", "Пилинг", "Спа-уход"],
    ),
}


def get_category(category_id: int) -> Category | None:
    data = catalog.get(category_id)
    if data is None:
        return None

    name, services = data
    return Category(id=category_id, name=name, servicesCount=len(services))


@app.get("/categories", response_model=list[Category])
def list_categories() -> list[Category]:
    return [
        Category(id=category_id, name=name, servicesCount=len(services))
        for category_id, (name, services) in catalog.items()
    ]


@app.get(
    "/categories/{category_id}",
    response_model=Category,
    responses={
        404: {"description": "Category not found", "content": {"text/plain": {"schema": {"type": "string"}}}},
    },
)
def category_details(category_id: int) -> Category | PlainTextResponse:
    category = get_category(category_id)
    if category is None:
        return PlainTextResponse("Category not found", status_code=404)
    return category
