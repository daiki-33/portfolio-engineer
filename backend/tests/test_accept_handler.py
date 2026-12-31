import json
from types import SimpleNamespace

from portfolio_api.contact.accept_handler import handler


def test_returns_503_until_implemented() -> None:
    response = handler({}, SimpleNamespace(aws_request_id="req-1"))

    assert response["statusCode"] == 503
    assert json.loads(response["body"]) == {
        "error": {"code": "SERVICE_UNAVAILABLE", "requestId": "req-1"}
    }
