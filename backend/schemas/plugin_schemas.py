from __future__ import annotations

from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field


class AuthType(StrEnum):
    API_KEY = "api-key"
    OAUTH2 = "oauth2"
    NONE = "none"


class ParameterType(StrEnum):
    STRING = "string"
    NUMBER = "number"
    BOOLEAN = "boolean"
    DATE = "date"


class RateLimitConfig(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    requests_per_minute: int = Field(gt=0, alias="requestsPerMinute")
    requests_per_hour: int | None = Field(default=None, gt=0, alias="requestsPerHour")


class ParameterDef(BaseModel):
    name: str = Field(min_length=1)
    type: ParameterType
    required: bool
    description: str | None = None


class EndpointDef(BaseModel):
    id: str = Field(min_length=1)
    name: str = Field(min_length=1)
    description: str
    parameters: list[ParameterDef]


class DataPluginManifest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    plugin_id: str = Field(min_length=1, pattern=r"^[a-z0-9-]+$", alias="pluginId")
    version: str = Field(pattern=r"^\d+\.\d+\.\d+$")
    name: str = Field(min_length=1)
    description: str = Field(min_length=1)
    auth_type: AuthType = Field(alias="authType")
    endpoints: list[EndpointDef] = Field(min_length=1)
    rate_limits: RateLimitConfig | None = Field(default=None, alias="rateLimits")
