from typing import Any

from .models import ErrorDetail, ErrorResponse


def handler(event: dict[str, Any], context: Any) -> dict[str, Any]:
    """受付処理の実装(Phase 2)までは、受け付けずに503を返す。"""
    body = ErrorResponse(
        error=ErrorDetail(code="SERVICE_UNAVAILABLE", requestId=context.aws_request_id)
    )
    return {
        "statusCode": 503,
        "headers": {"Content-Type": "application/json", "Cache-Control": "no-store"},
        "body": body.model_dump_json(),
    }
