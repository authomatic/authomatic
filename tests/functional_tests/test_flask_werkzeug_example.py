import json
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock

import pytest
from flask import Flask, render_template

from authomatic.core import Response


@pytest.mark.parametrize(
    ("payload", "shows_feed"),
    [
        ({"id": "123"}, False),
        ({"feed": {"data": [{"message": "An example status"}]}}, True),
    ],
)
def test_facebook_login_renders_with_or_without_feed(payload, shows_feed):
    templates = (
        Path(__file__).resolve().parents[2]
        / "examples" / "flask" / "werkzeug_adapter" / "templates"
    )
    app = Flask(__name__, template_folder=str(templates))
    http_response = Mock(status=200)
    http_response.read.return_value = json.dumps(payload).encode("utf-8")
    provider = SimpleNamespace(
        name="fb", access=Mock(return_value=Response(http_response))
    )
    user = SimpleNamespace(id="123", name="Example User", credentials=object())
    result = SimpleNamespace(error=None, user=user, provider=provider)

    with app.test_request_context():
        page = render_template("login.html", result=result)

    assert "Hi Example User" in page
    assert ("Your 5 most recent statuses:" in page) is shows_feed
    assert ("An example status" in page) is shows_feed
