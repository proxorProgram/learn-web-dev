from collections.abc import Iterator
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict
from sqlalchemy import select
from sqlalchemy.orm import Session

from categories import router as categories_router
from database import Master, initialize_database, make_engine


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
    app.include_router(categories_router)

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

    return app


app = create_app()
