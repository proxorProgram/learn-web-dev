from pathlib import Path

from sqlalchemy import CheckConstraint, Float, ForeignKey, String, URL, create_engine, event, select
from sqlalchemy.engine import Engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


from catalog import catalog


class Base(DeclarativeBase):
    pass


class Master(Base):
    __tablename__ = "masters"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    specialization: Mapped[str] = mapped_column(String(100), nullable=False, index=True)


class Category(Base):
    __tablename__ = "categories"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)


class Service(Base):
    __tablename__ = "services"
    __table_args__ = (
        CheckConstraint("length(trim(title)) BETWEEN 1 AND 100", name="valid_title"),
        CheckConstraint("length(trim(desc)) BETWEEN 1 AND 100", name="valid_desc"),
        CheckConstraint("duration BETWEEN 30 AND 180", name="valid_duration"),
        CheckConstraint("price > 0", name="positive_price"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    category_id: Mapped[int] = mapped_column(ForeignKey("categories.id"), index=True)
    title: Mapped[str] = mapped_column(String(100), nullable=False)
    desc: Mapped[str] = mapped_column(String(100), nullable=False)
    duration: Mapped[int]
    price: Mapped[float] = mapped_column(Float)


def make_engine(path: Path) -> Engine:
    url = URL.create("sqlite", database=str(path))
    engine = create_engine(url, connect_args={"check_same_thread": False})

    @event.listens_for(engine, "connect")
    def enable_foreign_keys(connection, _):
        cursor = connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    return engine


def initialize_database(engine: Engine) -> None:
    Base.metadata.create_all(engine)
    with Session(engine) as session:
        if session.scalar(select(Master.id).limit(1)) is None:
            session.add_all([
                Master(id=1, name="Анна", specialization="Парикмахер"),
                Master(id=2, name="Мария", specialization="Визажист"),
            ])
        if session.scalar(select(Category.id).limit(1)) is None:
            session.add_all(
                Category(id=category_id, name=name)
                for category_id, (name, _) in catalog.items()
            )
            session.flush()
            session.add_all(
                Service(category_id=category_id, title=title, desc=title, duration=30, price=1000.0)
                for category_id, (_, titles) in catalog.items()
                for title in titles
            )
        session.commit()
