from collections.abc import Iterator
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException
from fastapi.responses import PlainTextResponse
from pydantic import BaseModel, ConfigDict
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from database import Category, Master, Service, initialize_database, make_engine
from schemas import CategoryResponse, ServiceCreate, ServiceResponse


class MasterResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    specialization: str


def create_app(db_path: Path | None = None) -> FastAPI:
    path = db_path if db_path is not None else Path(__file__).with_name("salon.sqlite3")
    engine = make_engine(path)

    @asynccontextmanager
    async def lifespan(_: FastAPI):
        try:
            initialize_database(engine)
            yield
        finally:
            engine.dispose()

    app = FastAPI(title="СЕВЕР — API салона", lifespan=lifespan)

    def get_session() -> Iterator[Session]:
        with Session(engine) as session:
            yield session

    @app.get("/masters", response_model=list[MasterResponse])
    def list_masters(
        specialization: str | None = None,
        session: Session = Depends(get_session),
    ) -> list[MasterResponse]:
        statement = select(Master).order_by(Master.id)
        if specialization is not None:
            statement = statement.where(Master.specialization == specialization)
        return [MasterResponse.model_validate(master) for master in session.scalars(statement)]

    @app.get("/masters/{master_id}", response_model=MasterResponse)
    def master_by_id(master_id: int, session: Session = Depends(get_session)) -> MasterResponse:
        master = session.get(Master, master_id)
        if master is None:
            raise HTTPException(status_code=404, detail="Master not found")
        return MasterResponse.model_validate(master)

    def category_summaries():
        return (
            select(Category.id, Category.name, func.count(Service.id).label("servicesCount"))
            .outerjoin(Service, Service.category_id == Category.id)
            .group_by(Category.id, Category.name)
        )

    @app.get("/categories", response_model=list[CategoryResponse])
    def list_categories(session: Session = Depends(get_session)):
        rows = session.execute(category_summaries().order_by(Category.id)).mappings()
        return [CategoryResponse(**row) for row in rows]

    @app.get("/categories/{category_id}", response_model=CategoryResponse)
    def category_details(category_id: int, session: Session = Depends(get_session)):
        query = category_summaries().where(Category.id == category_id)
        row = session.execute(query).mappings().one_or_none()
        if row is None:
            return PlainTextResponse("Category not found", status_code=404)
        return CategoryResponse(**row)

    @app.post("/services", response_model=ServiceResponse, status_code=201)
    def create_service(payload: ServiceCreate, session: Session = Depends(get_session)) -> ServiceResponse:
        if session.get(Category, payload.categoryId) is None:
            raise HTTPException(status_code=404, detail="Category not found")

        service = Service(
            category_id=payload.categoryId,
            title=payload.title,
            desc=payload.desc,
            duration=payload.duration,
            price=payload.price,
        )
        session.add(service)
        session.commit()
        session.refresh(service)
        return ServiceResponse(
            id=service.id,
            categoryId=service.category_id,
            title=service.title,
            desc=service.desc,
            duration=service.duration,
            price=service.price,
        )

    return app


app = create_app()
