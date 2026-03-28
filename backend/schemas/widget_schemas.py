from __future__ import annotations

from datetime import datetime
from enum import StrEnum
from typing import Annotated, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Discriminator, Field, Tag


class Layout(BaseModel):
    x: int = Field(ge=0)
    y: int = Field(ge=0)
    w: int = Field(ge=1, le=12)
    h: int = Field(ge=1, le=12)


class DataSource(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    plugin_id: str = Field(min_length=1, alias="pluginId")
    endpoint: str = Field(min_length=1)
    last_fetched: datetime = Field(alias="lastFetched")
    refresh_interval: int | None = Field(default=None, gt=0, alias="refreshInterval")


# --- Payloads ---


class CategoricalChartDataset(BaseModel):
    label: str
    values: list[float]


class CategoricalChartPayload(BaseModel):
    labels: list[str] = Field(min_length=1)
    datasets: list[CategoricalChartDataset] = Field(min_length=1)


class KPICardPayload(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    label: str = Field(min_length=1)
    value: float | str
    change: float | None = None
    change_direction: Literal["up", "down"] | None = Field(
        default=None, alias="changeDirection"
    )


class ColumnType(StrEnum):
    STRING = "string"
    NUMBER = "number"
    DATE = "date"
    BOOLEAN = "boolean"


class Column(BaseModel):
    key: str = Field(min_length=1)
    label: str = Field(min_length=1)
    type: ColumnType = ColumnType.STRING
    sortable: bool = True


class DataTablePayload(BaseModel):
    columns: list[Column] = Field(min_length=1)
    rows: list[dict]


# --- Widget Instances ---

_WIDGET_CONFIG = ConfigDict(populate_by_name=True)


class WidgetBaseModel(BaseModel):
    model_config = _WIDGET_CONFIG

    instance_id: UUID = Field(alias="instanceId")
    title: str = Field(min_length=1, max_length=200)
    data_source: DataSource = Field(alias="dataSource")
    layout: Layout
    ui_state: dict | None = Field(default=None, alias="uiState")


class BarChartInstance(WidgetBaseModel):
    widget_type: Literal["bar-chart"] = Field(alias="widgetType")
    payload: CategoricalChartPayload


class LineChartInstance(WidgetBaseModel):
    widget_type: Literal["line-chart"] = Field(alias="widgetType")
    payload: CategoricalChartPayload


class KPICardInstance(WidgetBaseModel):
    widget_type: Literal["kpi-card"] = Field(alias="widgetType")
    payload: KPICardPayload


class DataTableInstance(WidgetBaseModel):
    widget_type: Literal["data-table"] = Field(alias="widgetType")
    payload: DataTablePayload


def _get_widget_type(v: dict) -> str:
    wt = v.get("widgetType", "")
    return str(wt)


WidgetInstance = Annotated[
    Annotated[BarChartInstance, Tag("bar-chart")]
    | Annotated[LineChartInstance, Tag("line-chart")]
    | Annotated[KPICardInstance, Tag("kpi-card")]
    | Annotated[DataTableInstance, Tag("data-table")],
    Discriminator(_get_widget_type),
]

WIDGET_TYPE_TO_MODEL: dict[str, type[BaseModel]] = {
    "bar-chart": BarChartInstance,
    "line-chart": LineChartInstance,
    "kpi-card": KPICardInstance,
    "data-table": DataTableInstance,
}
