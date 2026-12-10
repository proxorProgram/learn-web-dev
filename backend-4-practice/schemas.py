from typing import Annotated

from pydantic import BaseModel, Field, StringConstraints


ServiceText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]


class ServiceCreate(BaseModel):
    categoryId: int = Field(strict=True, gt=0)
    title: ServiceText
    desc: ServiceText
    duration: int = Field(strict=True, ge=30, le=180)
    price: float = Field(strict=True, gt=0, allow_inf_nan=False)


class ServiceResponse(ServiceCreate):
    id: int


class CategoryResponse(BaseModel):
    id: int
    name: str
    servicesCount: int
