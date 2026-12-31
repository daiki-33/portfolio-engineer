from typing import Literal

from pydantic import BaseModel, ConfigDict


class ErrorDetail(BaseModel):
    model_config = ConfigDict(extra="forbid")

    # コードはPhase 2でOpenAPIの全種類に広げる。
    code: Literal["SERVICE_UNAVAILABLE"]
    requestId: str


class ErrorResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    error: ErrorDetail
